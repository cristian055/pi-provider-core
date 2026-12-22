import { Form as BaseForm } from '@base-ui/react/form';
export type { FormActions, FormProps, FormSubmitEventDetails, FormSubmitEventReason, FormValidationMode, } from '@base-ui/react/form';
/** Validates its Fields together on submit and focuses the first invalid one. */
export declare const Form: <FormValues extends Record<string, any> = Record<string, any>>(props: BaseForm.Props<FormValues> & {
    ref?: import("react").Ref<HTMLFormElement> | undefined;
}) => import("react").JSX.Element;
