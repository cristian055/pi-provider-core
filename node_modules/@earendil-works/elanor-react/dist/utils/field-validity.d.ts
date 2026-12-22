/**
 * Renders a field's `valid` state as Base UI's field controls do: `data-valid`, `data-invalid`, or
 * neither before validation.
 */
export declare const fieldValidityMapping: {
    valid: (valid: boolean | null) => {
        'data-valid': string;
        'data-invalid'?: never;
    } | {
        'data-valid'?: never;
        'data-invalid': string;
    } | null;
};
