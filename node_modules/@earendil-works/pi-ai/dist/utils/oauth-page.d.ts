/** The page's one inline stylesheet (light or dark as the system is), exactly as it appears between `<style>` and `</style>`: a server sending a
 * Content-Security-Policy allows it by this text's hash. */
export declare const OAUTH_PAGE_STYLE = "\n    :root {\n      --text: #18181b;\n      --text-dim: #52525b;\n      --page-bg: #fafafa;\n      --font-sans: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, \"Helvetica Neue\", Arial, \"Noto Sans\", sans-serif, \"Apple Color Emoji\", \"Segoe UI Emoji\", \"Segoe UI Symbol\", \"Noto Color Emoji\";\n      --font-mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, \"Liberation Mono\", \"Courier New\", monospace;\n    }\n    @media (prefers-color-scheme: dark) {\n      :root {\n        --text: #fafafa;\n        --text-dim: #a1a1aa;\n        --page-bg: #09090b;\n      }\n    }\n    * { box-sizing: border-box; }\n    html { color-scheme: light dark; }\n    body {\n      margin: 0;\n      min-height: 100vh;\n      display: flex;\n      align-items: center;\n      justify-content: center;\n      padding: 24px;\n      background: var(--page-bg);\n      color: var(--text);\n      font-family: var(--font-sans);\n      text-align: center;\n    }\n    main {\n      width: 100%;\n      max-width: 560px;\n      display: flex;\n      flex-direction: column;\n      align-items: center;\n      justify-content: center;\n    }\n    .logo {\n      width: 72px;\n      height: 72px;\n      display: block;\n      margin-bottom: 24px;\n    }\n    h1 {\n      margin: 0 0 10px;\n      font-size: 28px;\n      line-height: 1.15;\n      font-weight: 650;\n      color: var(--text);\n    }\n    p {\n      margin: 0;\n      line-height: 1.7;\n      color: var(--text-dim);\n      font-size: 15px;\n    }\n    .details {\n      margin-top: 16px;\n      font-family: var(--font-mono);\n      font-size: 13px;\n      color: var(--text-dim);\n      white-space: pre-wrap;\n      word-break: break-word;\n    }\n  ";
/** The texts of an OAuth landing page; all are escaped. */
export interface OAuthPageOptions {
    title: string;
    heading: string;
    message: string;
    /** Shown below the message in a monospace font. */
    details?: string;
}
/** Renders the OAuth landing page with Pi's logo and the given texts. */
export declare function oauthPageHtml(options: OAuthPageOptions): string;
export declare function oauthSuccessHtml(message: string): string;
export declare function oauthErrorHtml(message: string, details?: string): string;
//# sourceMappingURL=oauth-page.d.ts.map