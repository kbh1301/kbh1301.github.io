import { building } from '$app/env';
import type { Handle } from '@sveltejs/kit/hooks';

export const handle: Handle = ({ event, resolve }) => {
    if (!building || event.url.pathname !== '/') return resolve(event);

    // Let the browser discover the portrait and inline styles before the JS
    // preload burst. Keep every module hint so hydration can still run in parallel.
    return resolve(event, {
        transformPageChunk: ({ html }) => html.replace(/<head>[\s\S]*?<\/head>/, head => {
            const modules = /<link\b[^>]*\brel="modulepreload"[^>]*>/g;
            const links = head.match(modules);
            if (!links) return head;
            return head.replace(modules, '').replace('</head>', () => links.join('\n') + '</head>');
        })
    });
};
