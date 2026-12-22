function classes(...values) {
    return values.filter((value)=>typeof value === 'string' && value.length > 0).join(' ');
}
function mergeClassName(componentClassName, className) {
    if (typeof className === 'function') {
        return (state)=>classes(componentClassName, className(state));
    }
    return classes(componentClassName, className) || undefined;
}
/** `className` for `state`, as Base UI resolves a stateful class name. */ function resolveClassName(className, state) {
    return typeof className === 'function' ? className(state) : className;
}

export { classes, mergeClassName, resolveClassName };
