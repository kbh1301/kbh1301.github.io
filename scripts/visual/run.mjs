import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, resolve, sep } from 'node:path';
import { chromium, webkit } from 'playwright';
import { capture } from './static.mjs';

const sizes = [[320,640], [375,812], [390,844], [430,932], [768,1024], [1024,768], [1440,900], [1920,1080]];
const representative = sizes.filter(([w]) => w === 390 || w === 1440);
const variants = list => list.flatMap(([width, height]) => ['light', 'dark'].map(theme => ({ width, height, theme })));
const baseline = process.argv.find(s => s.startsWith('--save='))?.slice(7);
if (baseline && !['original', 'first'].includes(baseline)) throw Error('Use --save=original or --save=first.');
const root = resolve('.qa-visual');
const config = join(root, 'browsers.json');
const binaries = existsSync(config) ? JSON.parse(await readFile(config, 'utf8')) : {};
const output = join(root, baseline || 'report');
const dir = join(output, baseline || 'revised');
const build = resolve(process.env.QA_BUILD || 'build');
if (!process.env.QA_BUILD) execFileSync('pnpm', ['build'], { stdio: 'inherit' });
if (!existsSync(join(build, 'index.html'))) throw Error('Missing production index.html');
await mkdir(dir, { recursive: true });

const types = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.png':'image/png',
    '.jpg':'image/jpeg', '.webp':'image/webp', '.svg':'image/svg+xml', '.pdf':'application/pdf',
    '.ttf':'font/ttf', '.json':'application/json', '.woff2':'font/woff2' };
const server = createServer(async (req, res) => {
    try {
        let path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
        // Historical Pages output referenced assets under the repository prefix.
        if (baseline) path = path.replace(/^\/kbh1301\.github\.io\//, '/');
        const file = join(build, path === '/' ? 'index.html' : path);
        if (!file.startsWith(build + sep)) throw Error();
        const content = await readFile(file);
        res.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream' });
        res.end(content);
    } catch { res.writeHead(404).end(); }
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const url = 'http://127.0.0.1:' + server.address().port + '/';
const report = { rows: [], recordings: [], baselines: {}, notes: [] };
async function pool(inputs, limit, task) {
    const jobs = inputs.entries();
    const results = [];
    await Promise.all(Array.from({ length: limit }, async () => {
        for (const [i, options] of jobs) results[i] = await task(options);
    }));
    return results;
}
function log(label, checks) {
    const failed = checks.filter(c => !c.pass);
    console.log(label, failed.length ? failed.map(c => c.name + ' ' + c.detail).join(' | ') : 'OK');
    if (failed.length && !baseline) process.exitCode = 1;
}

async function runStatic(browser, list) {
    const rows = await pool(variants(list), browser.browserType() === chromium ? 4 : 2, async options => {
        const row = await capture({ browser, dir, url, baseline, ...options });
        const original = report.baselines.original?.find(r => r.id === row.id);
        if (!baseline && row.palette) {
            const colors = original?.palette || { '--primary': options.theme === 'dark' ? '209 100% 55%' : '209 100% 50%',
                '--secondary': options.theme === 'dark' ? '209 85% 52%' : '209 100% 70%' };
            const differences = Object.keys(colors).filter(key => row.palette[key] !== colors[key]);
            row.checks.push({ name: original ? 'Original theme tokens' : 'Original blues', pass: !differences.length, detail: differences.join(', ') });
        }
        log(row.id, row.checks);
        return row;
    });
    report.rows.push(...rows);
}

const browsers = [];
try {
    if (!baseline) {
        for (const name of ['original', 'first']) {
            const path = join(root, name);
            if (!existsSync(join(path, 'rows.json'))) {
                report.notes.push('No ' + name + ' snapshot found. Save one with --save=' + name + '.');
                continue;
            }
            report.baselines[name] = JSON.parse(await readFile(join(path, 'rows.json'), 'utf8'));
            await cp(join(path, name), join(output, name), { recursive: true });
        }
    }
    const chrome = await chromium.launch({ executablePath: process.env.QA_CHROMIUM || binaries.chromium });
    browsers.push(chrome);
    await runStatic(chrome, sizes);
    let safari;
    try {
        safari = await webkit.launch({ executablePath: process.env.QA_WEBKIT || binaries.webkit });
    } catch (error) {
        const note = 'WebKit unavailable. ' + error.message.split('\n')[0];
        console.warn(note);
        report.notes.push(note);
    }
    if (safari) {
        browsers.push(safari);
        await runStatic(safari, representative);
    }
    if (baseline) {
        await writeFile(join(output, 'rows.json'), JSON.stringify(report.rows, null, 2));
    } else {
        const { recordMotion } = await import('./motion.mjs');
        report.recordings = await pool(variants(representative), 1, async options => {
            try {
                const folder = `motion-${options.width}-${options.theme}`;
                const motionDir = join(output, folder);
                await mkdir(motionDir, { recursive: true });
                const recording = await recordMotion({ browser: chrome, dir: motionDir, url, ...options });
                log('Motion ' + options.width + ' ' + options.theme, recording.checks);
                return { ...options, folder, ...recording };
            } catch (error) {
                const checks = [{ name: 'Motion capture', pass: false, detail: error.message }];
                log('Motion ' + options.width + ' ' + options.theme, checks);
                return { ...options, checks };
            }
        });
        await writeFile(join(output, 'results.json'), JSON.stringify(report, null, 2));
        const template = await readFile(new URL('./report.html', import.meta.url), 'utf8');
        await writeFile(join(output, 'index.html'), template.replace('/*RESULTS*/', () => JSON.stringify(report).replaceAll('<', '\\u003c')));
        console.log('Report written to', join(output, 'index.html'));
    }
} finally {
    server.close();
    await Promise.all(browsers.map(b => b.close()));
}
