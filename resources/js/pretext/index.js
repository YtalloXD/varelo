import { layout, prepare } from '@chenglou/pretext';

const PRETEXT_SELECTOR = '[data-pretext]';
const preparedCache = new Map();
let frameId = null;

function resolveLineHeight(computedStyle) {
    if (computedStyle.lineHeight === 'normal') {
        const fontSize = Number.parseFloat(computedStyle.fontSize) || 16;
        return fontSize * 1.2;
    }

    return Number.parseFloat(computedStyle.lineHeight) || 19.2;
}

function getPreparedText(text, font, whiteSpace) {
    const cacheKey = `${font}|${whiteSpace}|${text}`;
    const cached = preparedCache.get(cacheKey);

    if (cached) {
        return cached;
    }

    const prepared = prepare(text, font, { whiteSpace });
    preparedCache.set(cacheKey, prepared);
    return prepared;
}

function applyPretextOnElement(element) {
    const computedStyle = window.getComputedStyle(element);
    const maxWidth = Math.floor(element.getBoundingClientRect().width);

    if (!maxWidth) {
        return;
    }

    const text = (element.dataset.pretextText ?? element.textContent ?? '').trim();
    if (!text) {
        return;
    }

    const whiteSpace = element.dataset.pretextWhiteSpace === 'pre-wrap' ? 'pre-wrap' : 'normal';
    const lineHeight = resolveLineHeight(computedStyle);
    const prepared = getPreparedText(text, computedStyle.font, whiteSpace);
    const metrics = layout(prepared, maxWidth, lineHeight);

    element.dataset.pretextHeight = String(Math.round(metrics.height));
    element.dataset.pretextLines = String(metrics.lineCount);
    element.style.setProperty('--pretext-height', `${metrics.height}px`);
    element.style.setProperty('--pretext-lines', String(metrics.lineCount));

    if (element.hasAttribute('data-pretext-apply-height')) {
        element.style.height = `${metrics.height}px`;
    }
}

export function applyPretext(root = document) {
    const elements = root.querySelectorAll(PRETEXT_SELECTOR);
    elements.forEach((element) => applyPretextOnElement(element));
}

function queueApplyPretext() {
    if (frameId !== null) {
        return;
    }

    frameId = window.requestAnimationFrame(() => {
        frameId = null;
        applyPretext();
    });
}

export function initPretext() {
    const run = () => queueApplyPretext();

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', run, { once: true });
    } else {
        run();
    }

    window.addEventListener('resize', run);
    window.addEventListener('pageshow', run);

    // Optional hooks for partial navigation stacks commonly used with Laravel.
    document.addEventListener('livewire:navigated', run);
    document.addEventListener('turbo:load', run);
}

