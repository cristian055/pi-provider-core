/** The reveal's timing, from the tokens on its Root. */
export interface Pace {
    /** `semantic.number.transcript.reveal.pace`: the least pace, in characters a second. */
    readonly least: number;
    /** `semantic.duration.transcript.reveal.catchUp`, in ms: what arrived shows within it. */
    readonly catchUp: number;
    /** `semantic.transition.fade.content`'s duration, in ms: how long a letter fades in. */
    readonly fade: number;
}
/** The reveal's timing from the tokens in `style`, the spec's values for any that's missing. */
export declare function paceOf(style: Pick<CSSStyleDeclaration, 'getPropertyValue'>): Pace;
/**
 * The pace after `elapsed` ms, in characters a second: at least `pace.least`, and fast enough to
 * show the `behind` characters that arrived but don't show yet in the `left` ms until their
 * catch-up ends, moved gently from `speed`, the pace before.
 */
export declare function nextSpeed(pace: Pace, speed: number, behind: number, left: number, elapsed: number): number;
