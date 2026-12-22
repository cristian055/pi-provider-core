import { searchBudgetBase, searchBudgetPerCharacter } from './limits.js';
export class SearchBudget {
    #left;
    /** Starts the budget of a paragraph `length` characters long. */
    start(length) {
        this.#left = searchBudgetPerCharacter * length + searchBudgetBase;
    }
    #started() {
        if (this.#left === undefined)
            throw new Error('No search budget: lex with the bounded lexer.');
        return this.#left;
    }
    /** Whether the paragraph has budget left. */
    canSearch() {
        return this.#started() > 0;
    }
    /** Spends `characters` of the paragraph's budget. */
    spend(characters) {
        this.#left = this.#started() - characters;
    }
}
/** The search budget of the paragraph `lexer` reads: the bounded lexer's own. */
export function searchBudget(lexer) {
    if (!('searchBudget' in lexer) || !(lexer.searchBudget instanceof SearchBudget)) {
        throw new Error('No search budget: lex with the bounded lexer.');
    }
    return lexer.searchBudget;
}
