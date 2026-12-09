import type { Action } from 'svelte/action';
import { reducedMotionQuery } from './motion';
import './motion.css';

type RevealOptions = {
    delay?: number;
    mobileDelay?: number;
    duration?: number;
    offset?: number;
    scale?: number;
};

const threshold = 0.15;

function createObservers() {
    // Measure entry below the sticky header. Leave already-painted SSR content in place.
    const enter = new IntersectionObserver(entries => {
        for (const entry of entries) {
            const node = entry.target as HTMLElement;
            if (node.dataset.reveal === 'initial') {
                if (entry.intersectionRatio >= threshold) delete node.dataset.reveal;
                else node.dataset.reveal = 'pending';
            } else if (node.dataset.reveal === 'pending' && entry.intersectionRatio >= threshold) {
                node.dataset.reveal = 'entering';
            }
        }
    }, { rootMargin: '-65px 0px 0px', threshold });

    // The extra margin exceeds the largest animated translation. A small scroll
    // reversal at either edge must never hide a card that's still being read.
    const exit = new IntersectionObserver(entries => {
        for (const entry of entries) {
            if (!entry.isIntersecting && !entry.target.matches(':focus-within')) {
                (entry.target as HTMLElement).dataset.reveal = 'pending';
            }
        }
    }, { rootMargin: '48px 0px' });

    return { enter, exit };
}

let observers: ReturnType<typeof createObservers>;

export const reveal: Action<HTMLElement, RevealOptions | undefined> = (node, options = {}) => {
    if (!('IntersectionObserver' in window)) return;
    const preference = window.matchMedia(reducedMotionQuery);
    const { enter, exit } = observers ??= createObservers();
    const { delay = 0, mobileDelay = delay, duration = 650, offset = 30, scale = 1 } = options;

    node.style.setProperty('--reveal-delay', `${delay}ms`);
    node.style.setProperty('--reveal-mobile-delay', `${mobileDelay}ms`);
    node.style.setProperty('--reveal-duration', `${duration}ms`);
    node.style.setProperty('--reveal-offset', `${offset}px`);
    node.style.setProperty('--reveal-scale', String(scale));

    function show() {
        delete node.dataset.reveal;
    }

    function onAnimationEnd(event: AnimationEvent) {
        if (event.target === node && event.animationName === 'section-reveal') show();
    }

    function updateMotion() {
        if (preference.matches) {
            enter.unobserve(node);
            exit.unobserve(node);
            show();
        } else {
            node.dataset.reveal = 'initial';
            enter.observe(node);
            exit.observe(node);
        }
    }

    node.addEventListener('animationend', onAnimationEnd);
    node.addEventListener('focusin', show);
    preference.addEventListener('change', updateMotion);
    updateMotion();

    return {
        destroy() {
            enter.unobserve(node);
            exit.unobserve(node);
            node.removeEventListener('animationend', onAnimationEnd);
            node.removeEventListener('focusin', show);
            preference.removeEventListener('change', updateMotion);
        }
    };
};
