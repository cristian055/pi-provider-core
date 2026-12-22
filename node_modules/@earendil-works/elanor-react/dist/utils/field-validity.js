/**
 * Renders a field's `valid` state as Base UI's field controls do: `data-valid`, `data-invalid`, or
 * neither before validation.
 */ const fieldValidityMapping = {
    valid: (valid)=>valid === null ? null : valid ? {
            'data-valid': ''
        } : {
            'data-invalid': ''
        }
};

export { fieldValidityMapping };
