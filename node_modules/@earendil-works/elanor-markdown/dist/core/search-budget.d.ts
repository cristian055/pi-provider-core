import type { Lexer } from 'marked';
export declare class SearchBudget {
    #private;
    /** Starts the budget of a paragraph `length` characters long. */
    start(length: number): void;
    /** Whether the paragraph has budget left. */
    canSearch(): boolean;
    /** Spends `characters` of the paragraph's budget. */
    spend(characters: number): void;
}
/** The search budget of the paragraph `lexer` reads: the bounded lexer's own. */
export declare function searchBudget(lexer: Lexer): SearchBudget;
