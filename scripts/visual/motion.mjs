import { mkdtemp, rename, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';

const projectCards = '#projects > div > div';
const skillTiles = '#about > div:first-of-type > div';
const decodeUrl = 'http://motion-qa.test/';
const clockStep = 40;
const clockSize = 24;

function installTelemetry({ origin, projectCards, skillTiles, clockStep, clockSize }) {
    window.motionEvents = [];
    for (const phase of ['start', 'end', 'cancel']) {
        document.addEventListener(`animation${phase}`, (event) => {
            if (!['section-reveal', 'hero-drift', 'contour-drift'].includes(event.animationName)) return;
            const element = event.target;
            const targets = [
                [projectCards, 'Project card'],
                [skillTiles, 'Skill tile'],
                ['#projects > h2, #about > h2, #experience > div:first-child, #contact > div', 'Section']
            ];
            let target = element.closest('#experience') ? element.querySelector('h3')?.textContent || 'Experience'
                : element.dataset.hero ? `Hero ${element.dataset.hero}` : 'Hero shape';
            for (const [selector, label] of targets) {
                if (!element.matches(selector)) continue;
                const index = Array.from(document.querySelectorAll(selector)).indexOf(element);
                target = label === 'Section' ? ['Projects heading', 'Skills heading', 'Resume', 'Contact'][index]
                    : `${label} ${index + 1}`;
                break;
            }
            const style = getComputedStyle(element);
            const rect = element.getBoundingClientRect();
            const header = document.querySelector('header')?.getBoundingClientRect().bottom ?? 0;
            const visible = Math.max(0, Math.min(rect.bottom, innerHeight) - Math.max(rect.top, header));
            // Animation events can arrive together after a busy frame. Keep both
            // the compositor timeline and the observed delivery time for review.
            const animation = element.getAnimations().find(a => a.animationName === event.animationName);
            const start = animation?.startTime;
            window.motionEvents.push({
                timelineMs: phase === 'start' && Number.isFinite(start)
                    ? Math.round(performance.timeOrigin + start + animation.effect.getTiming().delay - origin) : null,
                name: `${target} ${phase}`, target, phase,
                atMs: Math.round(performance.timeOrigin + performance.now() - origin),
                elapsedMs: Math.round(event.elapsedTime * 1000),
                durationMs: Math.round(parseFloat(style.animationDuration) * 1000),
                delayMs: Math.round(parseFloat(style.animationDelay) * 1000),
                visiblePercent: rect.height ? Math.round(100 * visible / rect.height) : 0,
                opacity: Number(style.opacity), scrollY: Math.round(scrollY)
            });
        }, true);
    }

    // The encoder can drop or repeat frames. Burn a tiny clock into the QA video
    // so the extracted stills can be aligned to measured animation events.
    const clock = document.createElement('canvas');
    clock.width = clock.height = clockSize;
    clock.setAttribute('aria-hidden', 'true');
    clock.style.cssText = 'position:fixed;bottom:0;right:0;z-index:2147483647;pointer-events:none;display:block';
    const context = clock.getContext('2d');
    const cell = clockSize / 4;
    let previous = -1;
    function draw(now) {
        if (!clock.isConnected && document.body) document.body.append(clock);
        const value = Math.floor((performance.timeOrigin + now - origin) / clockStep);
        if (value !== previous) {
            previous = value;
            for (let bit = 0; bit < 16; bit += 1) {
                const white = bit === 1 || (bit >= 2 && Boolean(value & (1 << (bit - 2))));
                context.fillStyle = white ? '#fff' : '#000';
                context.fillRect((bit % 4) * cell, Math.floor(bit / 4) * cell, cell, cell);
            }
        }
        requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
}

async function travel(page, top, duration) {
    await page.evaluate(({ top, duration }) => new Promise((resolve) => {
        const start = scrollY;
        const max = document.documentElement.scrollHeight - innerHeight;
        const distance = Math.max(0, Math.min(top, max)) - start;
        let began;
        function frame(now) {
            began ??= now;
            const progress = Math.min((now - began) / duration, 1);
            const ease = (1 - Math.cos(Math.PI * progress)) / 2;
            scrollTo({ top: start + distance * ease, behavior: 'instant' });
            if (progress < 1) requestAnimationFrame(frame);
            else resolve();
        }
        requestAnimationFrame(frame);
    }), { top, duration });
}

async function documentTop(locator) {
    return locator.evaluate((element) => element.getBoundingClientRect().top + scrollY);
}

async function sampleStyles(locator) {
    return locator.evaluateAll((elements) => elements.map((element) => {
        const style = getComputedStyle(element);
        return { filter: style.filter, transform: style.transform, scale: style.scale, opacity: Number(style.opacity) };
    }));
}

const settled = (styles) => styles.length > 0 && styles.every((style) => style.opacity === 1);
const clipFrames = (events) => {
    const starts = events.filter((event) => event.phase === 'start');
    const ends = events.filter((event) => event.phase === 'end');
    if (!starts.length || !ends.length) return [];
    const first = starts[0].atMs;
    const last = starts.at(-1).atMs;
    return [
        { label: 'First entrance', atMs: first + 25 },
        { label: last - first > 70 ? 'During stagger' : 'Revealing', atMs: first + Math.max(185, (last - first) / 2) },
        { label: 'Near completion', atMs: Math.max(last + 180, ends.at(-1).atMs - 170) },
        { label: 'Settled', atMs: ends.at(-1).atMs + 100 }
    ];
};

async function decodeRecording(browser, path, dir, chapters, clips) {
    const context = await browser.newContext();
    try {
        await context.route(`${decodeUrl}**`, (route) => route.request().url().endsWith('capture.webm')
            ? route.fulfill({ path, contentType: 'video/webm' })
            : route.fulfill({ contentType: 'text/html', body: '<!doctype html><title>Motion QA decoder</title>' }));
        const page = await context.newPage();
        await page.goto(decodeUrl);
        const result = await page.evaluate(async ({ chapters, clips, clockSize, clockStep }) => {
            function event(element, name) {
                return new Promise((resolve, reject) => {
                    const timer = setTimeout(() => finish(new Error(`Timed out waiting for video ${name}`)), 8000);
                    function finish(error) {
                        clearTimeout(timer);
                        element.removeEventListener(name, success);
                        element.removeEventListener('error', failure);
                        if (error) reject(error);
                        else resolve();
                    }
                    const success = () => finish();
                    const failure = () => finish(new Error(element.error?.message ?? `Video ${name} failed`));
                    element.addEventListener(name, success, { once: true });
                    element.addEventListener('error', failure, { once: true });
                });
            }

            const video = document.createElement('video');
            const loaded = event(video, 'loadeddata');
            const response = await fetch('capture.webm');
            video.src = URL.createObjectURL(await response.blob());
            await loaded;
            if (!Number.isFinite(video.duration)) {
                const seeking = event(video, 'seeked');
                video.currentTime = 3600;
                await seeking;
            }
            if (!Number.isFinite(video.duration)) throw new Error('The recording has no usable duration');

            const clock = document.createElement('canvas');
            clock.width = clock.height = clockSize;
            const reader = clock.getContext('2d', { willReadFrequently: true });
            const end = Math.max(0, video.duration - 0.04);
            async function seek(time) {
                if (Math.abs(video.currentTime - time) < 0.002) return;
                const seeking = event(video, 'seeked');
                video.currentTime = time;
                await seeking;
            }

            async function read(time) {
                await seek(time);
                reader.drawImage(video, video.videoWidth - clockSize, video.videoHeight - clockSize,
                    clockSize, clockSize, 0, 0, clockSize, clockSize);
                const { data } = reader.getImageData(0, 0, clockSize, clockSize);
                const cell = clockSize / 4;
                const brightness = (bit) => data[4 * ((Math.floor(bit / 4) * cell + cell / 2) * clockSize
                    + (bit % 4) * cell + cell / 2)];
                if (brightness(0) > 60 || brightness(1) < 195) return null;
                let value = 0;
                for (let bit = 2; bit < 16; bit += 1) {
                    if (brightness(bit) > 128) value += 2 ** (bit - 2);
                }
                return value * clockStep + clockStep / 2;
            }

            // The last frame may already be blank when the page closes.
            let sampleTime, endClock;
            for (const offset of [0, 0.25, 0.5, 1, 2]) {
                sampleTime = Math.max(0, end - offset);
                endClock = await read(sampleTime);
                if (endClock > 0) break;
            }
            const calibrated = Number.isFinite(endClock) && endClock > 0;
            const scale = calibrated ? sampleTime / endClock : 0.001;
            async function locate(atMs) {
                if (!calibrated) return Math.max(0, Math.min(end, atMs * scale));
                let low = 0;
                let high = end;
                let best = 0;
                let error = Infinity;
                let time = Math.max(0, Math.min(end, atMs * scale));
                for (let attempt = 0; attempt < 10; attempt += 1) {
                    const observed = await read(time);
                    if (observed !== null && Math.abs(atMs - observed) < error) {
                        best = time;
                        error = Math.abs(atMs - observed);
                    }
                    if (error <= clockStep || high - low < 0.035) break;
                    if (observed === null || observed < atMs) low = time;
                    else high = time;
                    const projected = time + (atMs - observed) * scale;
                    time = observed !== null && projected > low + 0.025 && projected < high - 0.025
                        ? projected : (low + high) / 2;
                }
                return best;
            }

            const marks = [];
            for (const chapter of chapters) {
                const time = chapter.atMs === 0 ? 0 : await locate(chapter.atMs);
                marks.push({ ...chapter, atMs: Math.round(time * 1000), wallAtMs: chapter.atMs });
            }

            const strips = [];
            for (const clip of clips) {
                if (!clip.frames.length) continue;
                const canvas = document.createElement('canvas');
                const frameWidth = Math.min(video.videoWidth, video.videoWidth > 600 ? 396 : 210);
                const frameHeight = Math.round(frameWidth * video.videoHeight / video.videoWidth);
                const gap = 6;
                canvas.width = frameWidth * clip.frames.length + gap * (clip.frames.length - 1);
                canvas.height = frameHeight + 34;
                const painter = canvas.getContext('2d');
                painter.fillStyle = '#101522';
                painter.fillRect(0, 0, canvas.width, canvas.height);
                painter.fillStyle = '#fff';
                painter.font = '13px system-ui';
                const frames = [];
                for (const [index, frame] of clip.frames.entries()) {
                    const time = await locate(frame.atMs);
                    await seek(time);
                    const x = index * (frameWidth + gap);
                    painter.drawImage(video, x, 0, frameWidth, frameHeight);
                    painter.fillText(`${frame.label} · ${time.toFixed(2)}s`, x + 8, frameHeight + 22);
                    frames.push({ label: frame.label, timeMs: Math.round(time * 1000) });
                }
                strips.push({ ...clip, frames, image: canvas.toDataURL('image/jpeg', 0.92).split(',')[1] });
            }
            URL.revokeObjectURL(video.src);
            return { chapters: marks, strips, calibrated, durationMs: Math.round(video.duration * 1000) };
        }, { chapters, clips, clockSize, clockStep });
        for (const { file, image } of result.strips) await writeFile(join(dir, file), Buffer.from(image, 'base64'));
        return { ...result, strips: result.strips.map(({ image, ...strip }) => strip) };
    } finally {
        await context.close();
    }
}

export async function recordMotion({ browser, url, dir, width, height, theme }) {
    const data = { video: null, strips: [], events: [], checks: [], chapters: [] };
    const check = (name, pass, detail) => data.checks.push({ name, pass, detail });
    const scratch = await mkdtemp(join(dir, '.capture-'));
    const mobile = width < 768;
    let context;
    let page;
    let recording;
    let projectClip = [];
    let skillsClip = [];
    let heroClip = [];
    const origin = performance.timeOrigin + performance.now();
    const now = () => Math.round(performance.timeOrigin + performance.now() - origin);
    const chapter = (name, atMs = now()) => data.chapters.push({ name, atMs });
    const eventLog = () => page.evaluate(() => window.motionEvents ?? []);
    try {
        context = await browser.newContext({
            viewport: { width, height }, deviceScaleFactor: 1, isMobile: mobile, hasTouch: mobile,
            colorScheme: theme, reducedMotion: 'no-preference', recordVideo: { dir: scratch, size: { width, height } }
        });
        await context.addInitScript(installTelemetry, { origin, projectCards, skillTiles, clockStep, clockSize });
        page = await context.newPage();
        page.setDefaultTimeout(4000);
        recording = page.video();
        const errors = [];
        page.on('pageerror', (error) => errors.push(error.message));

        chapter('Initial hero entrance', 0);
        await page.goto(url, { waitUntil: 'domcontentloaded' });
        await wait(1250);
        const initial = await eventLog();
        const hero = initial.filter((event) => event.target.startsWith('Hero ') && event.target !== 'Hero shape');
        heroClip = clipFrames(hero);
        const texts = ['title', 'role', 'bio', 'actions'].map((part) => hero.find((event) =>
            event.target === `Hero ${part}` && event.phase === 'start'));
        const title = texts[0];
        const portrait = hero.find((event) => event.target === 'Hero portrait' && event.phase === 'start');
        const heroGaps = texts.slice(1).map((event, index) => event?.timelineMs - texts[index]?.timelineMs);
        const heroEnds = hero.filter((event) => event.phase === 'end');
        check('Hero duration and text stagger',
            texts.every((event) => event?.durationMs === 720) && heroGaps.every((gap) => Math.abs(gap - 120) <= 85)
            && portrait?.durationMs === 900 && Math.abs(portrait.timelineMs - title.timelineMs - 150) <= 85
            && heroEnds.length === 5 && await page.locator('[data-hero]').evaluateAll((nodes) =>
                nodes.every((node) => Number(getComputedStyle(node).opacity) === 1)),
            `Timeline gaps ${heroGaps.join(', ')} ms, portrait starts ${portrait?.timelineMs - title?.timelineMs} ms after title. ${heroEnds.length}/5 entrances settled.`);

        chapter('Avatar movement');
        const portraitState = () => page.evaluate(() => {
            const photo = document.querySelector('.hero-portrait').getBoundingClientRect();
            return {
                rotation: getComputedStyle(document.querySelector('.hero-blob')).transform,
                position: [photo.x, photo.y, photo.width, photo.height].join(','),
                overflow: document.documentElement.scrollWidth - innerWidth
            };
        });
        const startPose = await portraitState();
        await wait(6000);
        const endPose = await portraitState();
        check('Blue silhouette moves around a stationary portrait',
            startPose.rotation !== endPose.rotation && startPose.position === endPose.position && endPose.overflow === 0,
            'Portrait bounds before and after six seconds: ' + startPose.position + ' → ' + endPose.position);

        const projects = page.locator(projectCards);
        const skills = page.locator(skillTiles);
        const projectIndex = mobile ? 1 : 2;
        const projectTop = await documentTop(projects.nth(projectIndex));
        const skillTop = await documentTop(skills.first());
        const skillAbove = skillTop - height - 76;
        const skillCenter = skillTop - height * 0.42;

        chapter('Slow downward scroll');
        await travel(page, projectTop - height * 0.4, 2400);
        await wait(1000);
        const projectLog = (await eventLog()).filter((event) => event.atMs >= data.chapters.at(-1).atMs);
        const projectTargets = [`Project card ${projectIndex + 1}`, `Project card ${projectIndex + 2}`];
        const row = projectLog.filter((event) => projectTargets.slice(0, mobile ? 1 : 2).includes(event.target));
        projectClip = clipFrames(row.length ? row : projectLog.filter((event) => event.target.startsWith('Project card')));
        const projectStarts = row.filter((event) => event.phase === 'start');
        const projectGap = projectStarts.at(1)?.atMs - projectStarts[0]?.atMs;
        check('Project card entrance', projectStarts.length === (mobile ? 1 : 2)
            && projectStarts.every((event) => event.durationMs === 750 && event.visiblePercent > 0)
            && settled(await sampleStyles(projects.nth(projectIndex)))
            && (mobile ? projectStarts[0]?.delayMs === 0 : Math.abs(projectGap - 140) <= 105),
        mobile ? `${projectStarts.length} single-column entrance, with zero inter-column delay.`
            : `${projectStarts.length} cards entered, with ${projectGap} ms between starts.`);

        await travel(page, skillCenter, 1700);
        await wait(1350);
        const firstSkillLog = (await eventLog()).filter((event) => event.target.startsWith('Skill tile'));
        const skillStarts = firstSkillLog.filter((event) => event.phase === 'start');
        const span = mobile ? 3 : 6;
        const firstRow = skillStarts.filter((event) => Number(event.target.split(' ').at(-1)) <= span);
        const skillGaps = firstRow.slice(1).map((event, index) => event.atMs - firstRow[index].atMs);
        check('Skill tile stagger and completion', firstRow.length === span
            && firstRow.every((event) => event.durationMs === 650 && event.visiblePercent > 0)
            && skillGaps.every((gap) => Math.abs(gap - 120) <= 85) && settled(await sampleStyles(skills)),
            `${firstRow.length}/${span} first-row starts. Measured gaps ${skillGaps.join(', ')} ms.`);
        await travel(page, Number.MAX_SAFE_INTEGER, 1550);
        await wait(800);

        chapter('Return to top before normal scroll');
        await travel(page, 0, 1250);
        await wait(250);
        chapter('Normal downward scroll');
        await travel(page, Number.MAX_SAFE_INTEGER, mobile ? 2300 : 1600);
        await wait(800);
        chapter('Scroll back up');
        await travel(page, 0, 1750);
        await wait(500);

        chapter('Repeated skill re-entries');
        const replay = [];
        await travel(page, skillAbove, 550);
        await wait(100);
        for (let round = 0; round < 3; round += 1) {
            const from = now();
            await travel(page, skillCenter, 420);
            await wait(1260);
            const log = (await eventLog()).filter((event) => event.atMs >= from && event.target.startsWith('Skill tile'));
            replay.push(log.filter((event) => event.phase === 'start').length);
            if (round === 0) skillsClip = clipFrames(log);
            if (round === 2) break;
            await travel(page, skillAbove, 470);
            await wait(180);
        }
        const tileCount = await skills.count();
        check('Skill replay on full exits', replay.every((count) => count === tileCount)
            && settled(await sampleStyles(skills)), `${replay.join(', ')} fresh starts across three re-entries, ${tileCount} tiles per view.`);

        chapter('Rapid direction changes');
        const edge = skillTop - height + 76;
        await travel(page, edge, 260);
        const firstBeforeJitter = (await eventLog()).filter((event) => event.target === 'Skill tile 1' && event.phase === 'start').length;
        for (const y of [edge + 20, edge - 14, edge + 30, edge - 9]) await travel(page, y, 100);
        const firstAfterJitter = (await eventLog()).filter((event) => event.target === 'Skill tile 1' && event.phase === 'start').length;
        for (const y of [skillAbove, skillCenter, skillAbove, skillCenter]) await travel(page, y, 190);
        await wait(1320);
        check('Rapid turns preserve visible tiles and recover', firstBeforeJitter === firstAfterJitter
            && settled(await sampleStyles(skills)), `${firstAfterJitter - firstBeforeJitter} repeats near the visible edge; final tiles all opaque: ${settled(await sampleStyles(skills))}.`);

        chapter('Navigation anchors');
        const navigation = page.getByRole('navigation', { name: mobile ? 'Footer navigation' : 'Main navigation' });
        for (const anchor of ['projects', 'about', 'experience', 'contact', 'intro']) {
            if (mobile) await travel(page, Number.MAX_SAFE_INTEGER, 450);
            await navigation.locator(`a[href$="#${anchor}"]`).click();
            function measureAnchor({ id, waitForSettled }) {
                const title = document.querySelector(`#${id} :is(h1, h2)`);
                const rect = title.getBoundingClientRect();
                const header = document.querySelector('header').getBoundingClientRect().bottom;
                let opacity = Number(getComputedStyle(title).opacity);
                for (let ancestor = title.parentElement; ancestor && ancestor.id !== id; ancestor = ancestor.parentElement) {
                    opacity *= Number(getComputedStyle(ancestor).opacity);
                }
                const inView = rect.top >= header - 2 && rect.bottom <= innerHeight;
                return waitForSettled ? location.hash === `#${id}` && inView && opacity === 1
                    : { hash: location.hash, top: Math.round(rect.top), opacity, inView };
            }
            await page.waitForFunction(measureAnchor, { id: anchor, waitForSettled: true }, { timeout: 2600 }).catch(() => {});
            const landed = await page.evaluate(measureAnchor, { id: anchor });
            await wait(225);
            check(`Anchor #${anchor}`, landed.hash === `#${anchor}` && landed.inView && landed.opacity === 1,
                `${landed.hash || '(no hash)'}, heading top ${landed.top}px, opacity ${landed.opacity}.`);
        }
        const heroReplays = (await eventLog()).filter((event) => event.target === 'Hero title' && event.phase === 'start');
        check('Hero plays once per load', heroReplays.length === 1, `${heroReplays.length} title entrances after scrolling and anchor navigation.`);

        chapter('Project hover and portrait grayscale');
        const avatar = page.locator('.hero-portrait');
        const [portraitRest] = await sampleStyles(avatar);
        await avatar.hover();
        await wait(330);
        const [portraitHover] = await sampleStyles(avatar);
        await page.mouse.move(5, 70);
        await wait(330);
        const [portraitAfter] = await sampleStyles(avatar);
        const grayscale = [portraitRest.filter, portraitHover.filter, portraitAfter.filter];
        check('Portrait stays grayscale on hover', grayscale.every((filter) => filter === 'grayscale(1)'),
            `${grayscale.join(' → ')} before, during, and after pointer hover.`);
        await travel(page, (await documentTop(projects.first())) - height * 0.27, 610);
        await wait(850);
        const card = projects.first().getByRole('button', { name: /project details/ });
        const preview = card.locator('img');
        const [projectRest] = await sampleStyles(preview);
        await card.hover();
        await wait(390);
        const [projectHover] = await sampleStyles(preview);
        const scaled = projectRest.transform !== projectHover.transform || projectRest.scale !== projectHover.scale;
        await page.mouse.move(5, 70);
        await wait(350);
        const [projectAfter] = await sampleStyles(preview);
        check('Project preview hover polish', (mobile || scaled) && projectAfter.transform === projectRest.transform && projectAfter.scale === projectRest.scale,
            `${mobile ? 'Touch viewport, synthetic pointer' : 'Desktop pointer'} transforms ${[projectRest, projectHover, projectAfter].map((style) => style.transform).join(' → ')}.`);

        chapter('Theme switching');
        const expected = theme === 'dark';
        for (const [name, dark] of [[expected ? 'Light' : 'Dark', !expected], [expected ? 'Dark' : 'Light', expected], ['System', expected]]) {
            await page.getByRole('button', { name: 'Theme', exact: true }).click();
            await wait(190);
            await page.getByRole('button', { name, exact: true }).click();
            await wait(290);
            const active = await page.evaluate(() => ({ dark: document.documentElement.classList.contains('dark'), stored: localStorage.getItem('theme') }));
            check(`${name} theme selection`, active.dark === dark && active.stored === (name === 'System' ? null : name.toLowerCase()),
                `Page rendered ${active.dark ? 'dark' : 'light'} with ${active.stored ?? 'system'} preference.`);
        }

        chapter('Reduced motion');
        data.events.push(...await eventLog());
        await page.emulateMedia({ reducedMotion: 'reduce' });
        const reducedUrl = new URL(url);
        reducedUrl.searchParams.set('motion-qa', 'reduced');
        await page.goto(reducedUrl.href, { waitUntil: 'domcontentloaded' });
        await wait(430);
        const instant = await page.evaluate(() => new Promise((resolve) => {
            const section = document.querySelector('#about').getBoundingClientRect();
            const target = Math.min(section.top + scrollY - innerHeight * 0.23,
                document.documentElement.scrollHeight - innerHeight);
            scrollTo({ top: target, behavior: 'auto' });
            requestAnimationFrame(() => resolve(Math.abs(scrollY - target) < 2));
        }));
        await wait(620);
        const reducedNavigation = page.getByRole('navigation', { name: mobile ? 'Footer navigation' : 'Main navigation' });
        if (mobile) await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: 'auto' }));
        await reducedNavigation.locator('a[href$="#intro"]').click();
        await wait(330);
        const reduced = await page.evaluate(({ projectCards, skillTiles }) => ({
            preference: matchMedia('(prefers-reduced-motion: reduce)').matches,
            scroll: getComputedStyle(document.documentElement).scrollBehavior,
            rotation: getComputedStyle(document.querySelector('.hero-blob')).animationName,
            contour: getComputedStyle(document.querySelector('.hero-contour')).animationName,
            hidden: Array.from(document.querySelectorAll(`[data-hero], ${projectCards}, ${skillTiles}`))
                .filter((element) => getComputedStyle(element).opacity !== '1').length,
            active: document.getAnimations().filter((animation) => animation.effect?.getComputedTiming().duration > 0).length,
            anchors: location.hash === '#intro' && scrollY <= 6
        }), { projectCards, skillTiles });
        const reducedEvents = await eventLog();
        data.events.push(...reducedEvents);
        check('Reduced motion leaves content visible and disables motion', reduced.preference && reduced.scroll === 'auto'
            && instant && reduced.rotation === 'none' && reduced.contour === 'none' && reduced.hidden === 0 && reduced.active === 0 && reduced.anchors && reducedEvents.length === 0,
            `Scroll reached its endpoint by the first frame: ${instant}. Contour animation is ${reduced.contour}, ${reduced.hidden} hidden elements, ${reducedEvents.length} motion events, anchor reached: ${reduced.anchors}.`);
        check('No page errors during motion walkthrough', errors.length === 0, errors.join(' / ') || 'No browser page errors.');
    } catch (error) {
        check(data.chapters.at(-1)?.name ?? 'Start motion walkthrough', false, error.message);
        if (!data.events.length && page) data.events.push(...await eventLog().catch(() => []));
    } finally {
        try {
            await context?.close();
            if (recording) {
                const path = join(dir, 'motion.webm');
                await rename(await recording.path(), path);
                data.video = 'motion.webm';
                const decoded = await decodeRecording(browser, path, dir, data.chapters, [
                    { name: 'Hero entrance', file: 'hero-strip.jpg', frames: heroClip },
                    { name: 'Project card entrance', file: 'projects-strip.jpg', frames: projectClip },
                    { name: 'Skill tile entrance', file: 'skills-strip.jpg', frames: skillsClip }
                ]);
                data.strips = decoded.strips;
                data.chapters = decoded.chapters;
                data.durationMs = decoded.durationMs;
                check('Video and timestamped filmstrips', decoded.calibrated && data.strips.length === 3,
                    `${(decoded.durationMs / 1000).toFixed(2)}s recording with ${data.strips.length}/3 filmstrips. Frame clock aligned: ${decoded.calibrated}.`);
            }
        } catch (error) {
            check('Save and decode motion recording', false, error.message);
        } finally {
            await rm(scratch, { recursive: true, force: true });
        }
    }
    return data;
}
