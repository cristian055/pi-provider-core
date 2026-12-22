let apple;
/** Apple devices use Cmd where others use Ctrl. Reads `navigator`, so call it in the browser. */ function isApple() {
    apple ??= /Mac|iPhone|iPad|iPod/.test(navigator.userAgent);
    return apple;
}

export { isApple };
