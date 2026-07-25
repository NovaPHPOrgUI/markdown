/**
 * Penna ↔ 站点主题：解析 light/dark，并订阅 $.emitter('theme')。
 * ThemeSwitcher 可能发 auto；Penna 只认 light|dark。
 */

/** @param {string} [mode] */
function resolvePennaAppearance(mode) {
    const m = mode || localStorage.getItem('theme') || 'auto';
    if (m === 'dark' || m === 'light') return m;
    return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

/**
 * @param {{ setLightDark: (mode: string) => void }} theme
 * @returns {() => void} unbind
 */
function bindPennaTheme(theme) {
    const onTheme = (mode) => theme.setLightDark(resolvePennaAppearance(mode));
    $.emitter.on('theme', onTheme);
    theme.setLightDark(resolvePennaAppearance());
    return () => $.emitter.off('theme', onTheme);
}