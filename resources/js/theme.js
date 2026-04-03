const THEME_KEY = 'theme';
const LIGHT_THEME = 'light';
const DARK_THEME = 'dark';
const LIGHT_THEME_DATA_VALUE = 'lofi';

function normalizeTheme(theme) {
    return theme === DARK_THEME ? DARK_THEME : LIGHT_THEME;
}

function getStoredTheme() {
    const stored = window.localStorage.getItem(THEME_KEY);
    if (!stored) {
        return null;
    }

    return normalizeTheme(stored);
}

function getSystemTheme() {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? DARK_THEME : LIGHT_THEME;
}

function resolveInitialTheme() {
    return getStoredTheme() ?? getSystemTheme();
}

function updateToggleState() {
    const currentTheme = document.documentElement.dataset.theme === DARK_THEME ? DARK_THEME : LIGHT_THEME;
    const toggleButtons = document.querySelectorAll('[data-theme-toggle]');

    toggleButtons.forEach((button) => {
        button.setAttribute('aria-pressed', String(currentTheme === DARK_THEME));
        button.setAttribute(
            'aria-label',
            currentTheme === DARK_THEME ? 'Switch to light mode' : 'Switch to dark mode',
        );

        const icon = button.querySelector('[data-theme-toggle-icon]');
        if (icon) {
            icon.textContent = currentTheme === DARK_THEME ? 'Light' : 'Dark';
        }
    });
}

function applyTheme(theme, persist = true) {
    const finalTheme = normalizeTheme(theme);
    const root = document.documentElement;

    root.dataset.theme = finalTheme === DARK_THEME ? DARK_THEME : LIGHT_THEME_DATA_VALUE;
    root.classList.toggle('dark', finalTheme === DARK_THEME);
    root.style.colorScheme = finalTheme;

    if (persist) {
        window.localStorage.setItem(THEME_KEY, finalTheme);
    }

    updateToggleState();
}

function handleToggleClick() {
    const currentTheme = document.documentElement.dataset.theme === DARK_THEME ? DARK_THEME : LIGHT_THEME;
    applyTheme(currentTheme === DARK_THEME ? LIGHT_THEME : DARK_THEME, true);
}

export function initTheme() {
    applyTheme(resolveInitialTheme(), false);

    document.querySelectorAll('[data-theme-toggle]').forEach((button) => {
        button.addEventListener('click', handleToggleClick);
    });

    window.addEventListener('pageshow', () => {
        applyTheme(resolveInitialTheme(), false);
    });
}
