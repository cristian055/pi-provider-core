// A bundler replaces `process.env.NODE_ENV`; without one, `process` may not exist.
/** Whether the app runs in development, as its bundler or Node says. */ function inDevelopment() {
    try {
        return process.env.NODE_ENV !== 'production';
    } catch  {
        // No bundler and no Node: a page loading the build as it is.
        return false;
    }
}

export { inDevelopment };
