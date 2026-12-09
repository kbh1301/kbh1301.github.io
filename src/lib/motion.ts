import type { TransitionConfig } from 'svelte/transition';

export const reducedMotionQuery = '(prefers-reduced-motion: reduce)';

export function respectMotionPreference<Params>(
    transition: ((node: Element, params?: Params) => TransitionConfig) | undefined
) {
    return transition && ((node: Element, params?: Params) =>
        window.matchMedia(reducedMotionQuery).matches
            ? { duration: 0 }
            : transition(node, params)
    );
}
