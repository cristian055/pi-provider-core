/** A CSS time in ms. Bundlers such as esbuild and Lightning CSS minify `150ms` to `.15s`. */ function durationMs(value) {
    const time = value.trim();
    return Number.parseFloat(time) * (time.endsWith('ms') ? 1 : 1000);
}
/** A CSS length in px, `em` against `style`'s font size. Other units and `calc()` give 0. */ function lengthPx(value, style) {
    const [, number, unit] = /^(-?\d*\.?\d+)(px|rem|em)$/.exec(value.trim()) ?? [];
    if (number === undefined) return 0;
    if (unit === 'px') return Number(number);
    const font = unit === 'rem' ? getComputedStyle(document.documentElement).fontSize : style.fontSize;
    return Number(number) * Number.parseFloat(font);
}

export { durationMs, lengthPx };
