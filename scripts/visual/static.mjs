import { join } from 'node:path';

// Measure content edges rather than padded section boxes. The original page
// has extra wrappers around its headings and resume.
function measure() {
    const rect = node => node.getBoundingClientRect();
    const get = selector => document.querySelector(selector);
    const shape = rect(get('#intro > :last-child svg path'));
    const projects = get('#projects');
    const about = get('#about');
    const experience = get('#experience');
    const resume = experience || about.lastElementChild;
    const gap = (a, b) => Math.round(a - b);
    const tokens = getComputedStyle(document.documentElement);
    const palette = Object.fromEntries([...tokens].filter(name =>
        /^--(primary|secondary|muted|accent|ring|background|foreground|border|card|popover|input|destructive)(-foreground)?$/.test(name)
    ).sort().map(name => [name, tokens.getPropertyValue(name).trim()]));
    return {
        gaps: {
            'Header to introduction': gap(Math.min(rect(get('h1')).top, shape.top), rect(get('header')).bottom),
            'Introduction to projects': gap(rect(projects.firstElementChild).top, Math.max(rect(get('#intro a:last-of-type')).bottom, shape.bottom)),
            'Projects to skills': gap(rect(about.firstElementChild).top, rect(projects.lastElementChild).bottom),
            'Skills to resume': gap(rect(resume.querySelector('h2, h3, h4, span')).top, rect(experience ? about : resume.previousElementSibling).bottom),
            'Resume to contact': gap(rect(get('#contact')).top, rect(experience || resume.querySelector('a')).bottom),
            'Contact to footer': gap(rect(get('footer')).top, rect(get('#contact')).bottom)
        },
        palette,
        overflow: document.documentElement.scrollWidth - innerWidth,
        cls: window.visualCLS,
        broken: [...document.images].filter(i => !i.naturalWidth).map(i => i.src),
        hidden: [...document.querySelectorAll('main *')].filter(el => getComputedStyle(el).opacity === '0' && el.clientHeight > 1).length
    };
}

export async function capture({ browser, url, dir, width, height, theme, baseline }) {
    const engine = browser.browserType().name();
    const id = [engine, width, theme].join('-');
    const mobile = width < 768;
    const page = await browser.newPage({
        viewport: { width, height }, colorScheme: theme, reducedMotion: 'reduce',
        isMobile: mobile, hasTouch: mobile
    });
    page.setDefaultTimeout(6000);
    const result = { id, engine, width, height, theme, shots: {}, checks: [] };
    const check = (name, pass, detail = '') => result.checks.push({ name, pass, detail });
    const errors = new Set();
    const requested = new Set();
    page.on('request', request => requested.add(request.url()));
    page.on('pageerror', e => errors.add(e.message));
    page.on('console', m => { if (m.type() === 'error') errors.add(m.text()); });
    page.on('response', r => { if (r.status() >= 400) errors.add(r.status() + ' ' + r.url()); });
    const shot = async (name, fullPage = false) => {
        const file = id + '-' + name + '.jpg';
        await page.screenshot({ path: join(dir, file), quality: 85, animations: 'disabled', fullPage });
        result.shots[name] = file;
    };
    try {
        await page.addInitScript(() => {
            if (!PerformanceObserver.supportedEntryTypes.includes('layout-shift')) return;
            window.visualCLS = 0;
            new PerformanceObserver(list => {
                for (const entry of list.getEntries()) if (!entry.hadRecentInput) window.visualCLS += entry.value;
            }).observe({ type: 'layout-shift', buffered: true });
        });
        await page.goto(url, { waitUntil: 'load', timeout: 20000 });
        if (baseline) {
            await page.waitForFunction(() => document.querySelectorAll('#about svg').length >= 6);
        } else {
            check('Skills and social icons rendered locally', await page.locator('#about svg').count() === 6
                && await page.locator('header a[title="GitHub"] svg, header a[title="LinkedIn"] svg').count() === 2);
            if (width === 390) {
                await page.waitForLoadState('networkidle');
                const initial = [...requested].map(url => new URL(url).pathname);
                check('Initial styles and font are inline',
                    !initial.some(path => /\.(css|woff2)$/.test(path)));
                check('Only the first mobile preview is requested before scrolling',
                    initial.filter(path => path.endsWith('.webp')).length === 1);
            }
        }
        // Bring deferred previews into range before the full-page screenshot.
        for (const preview of await page.locator('#projects picture img').all()) {
            await preview.scrollIntoViewIfNeeded();
            await page.waitForFunction(img => img.naturalWidth > 0, await preview.elementHandle());
        }
        await page.evaluate(async () => {
            window.scrollTo({ top: 0, behavior: 'instant' });
            await document.fonts.ready;
            await Promise.all([...document.images].map(img => {
                img.loading = 'eager';
                return img.decode().catch(() => {});
            }));
        });
        await page.waitForLoadState('networkidle');
        Object.assign(result, await page.evaluate(measure));
        check('No horizontal overflow', result.overflow <= 0, result.overflow + 'px');
        check('Images loaded', !result.broken.length, result.broken.join(', '));
        check('All content visible with reduced motion', result.hidden === 0, result.hidden + ' hidden elements');
        if (result.cls !== undefined) check('Layout shift ≤ 0.1', result.cls <= 0.1, result.cls.toFixed(5));
        check('Expected color scheme', await page.locator('html').evaluate(el => getComputedStyle(el).colorScheme) === theme);
        const experience = await page.locator('#experience').count();
        if (!baseline) {
            const colors = await page.locator('.motion-button:is(.bg-primary,.bg-secondary)').evaluateAll(nodes =>
                nodes.map(node => getComputedStyle(node).color));
            check('White labels on blue buttons', colors.length >= 3 && colors.every(color => color === 'rgb(255, 255, 255)'), colors.join(', '));
            check('Experience timeline and education', experience > 0 && await page.locator('#experience ol li').count() > 0
                && await page.locator('#experience > div:last-child h3').count() === 1);
        }
        await shot('Intro');
        await shot('Page', true);
        const trigger = page.locator('header [aria-label="Theme"]').first();
        await trigger.click();
        await page.getByText('System', { exact: true }).first().waitFor();
        await shot('Theme');
        await page.keyboard.press('Escape');
        await page.getByText('System', { exact: true }).first().waitFor({ state: 'hidden' });
        for (const [name, selector] of Object.entries({
            Projects: '#projects', Skills: '#about', Resume: experience ? '#experience' : '#about > :last-child', Contact: '#contact', Footer: 'footer'
        })) {
            const target = page.locator(selector);
            await target.evaluate(el => el.scrollIntoView({ behavior: 'instant', block: 'start' }));
            await page.waitForTimeout(120);
            if (selector.startsWith('#') && (name !== 'Resume' || experience)) {
                const top = await target.evaluate(el => el.getBoundingClientRect().top);
                check(name + ' anchor clear of header', top >= (await page.locator('header').boundingBox()).height - 1 && top < height, Math.round(top) + 'px');
            }
            await shot(name);
            if (name === 'Resume' && experience) {
                await page.locator('#experience > div:last-child').evaluate(el => el.scrollIntoView({ block: 'center' }));
                await shot('Education');
            }
        }
        const card = page.locator('#projects button').first();
        await card.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
        await page.mouse.move(0, 0);
        await card.focus();
        await page.keyboard.press('Tab');
        await page.keyboard.press('Shift+Tab');
        await card.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
        check('Project keyboard focus', await card.evaluate(el => {
            const css = getComputedStyle(el);
            return el.matches(':focus-visible') && (css.outlineStyle !== 'none' || css.boxShadow !== 'none');
        }));
        await shot('Focus');
        if (!mobile) {
            await card.evaluate(el => el.blur());
            await card.hover();
            await shot('Hover');
        }
        await card.click();
        const image = page.locator('.pswp-gallery a img').first();
        await image.waitFor();
        await image.evaluate(el => el.decode());
        await page.waitForTimeout(250);
        if (!baseline) {
            const originals = await page.locator('.pswp-gallery a').evaluateAll(links => links.map(a => a.href));
            check('Full-size screenshots deferred until expansion', originals.length > 0
                && originals.every(src => !requested.has(src)));
        }
        await shot('Dialog');
        await image.click();
        await page.locator('.pswp--open .pswp__img:not(.pswp__img--placeholder)').first().waitFor();
        await page.waitForTimeout(400);
        if (!baseline) {
            const original = await image.evaluate(el => el.closest('a').href);
            check('Gallery requests the full-size screenshot', requested.has(original));
        }
        await shot('Gallery');
        await page.keyboard.press('Escape');
        await page.locator('.pswp').waitFor({ state: 'hidden' });
        check('Escape preserves project dialog', await image.isVisible());
    } catch (error) {
        check('Capture completed', false, error.message.slice(0, 450));
    } finally {
        if (!baseline) {
            const remote = [...requested].filter(src => /^https?:/.test(src) && new URL(src).origin !== new URL(url).origin);
            check('No third-party requests', !remote.length, remote.join(', '));
        }
        check('No console or network errors', !errors.size, [...errors].join(' '));
        await page.close();
    }
    if (!baseline && result.gaps) {
        const minimum = width >= 1024 ? 130 : width >= 640 ? 90 : 70;
        for (const [name, gap] of Object.entries(result.gaps).slice(1)) {
            check(name + ' separation', gap >= minimum, gap + 'px');
        }
    }
    return result;
}
