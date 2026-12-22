import type { BaseUIChangeEventDetails } from '@base-ui/react/types';
/**
 * Builds change event details as Base UI's components do, typed against the public type, so a shape
 * change fails the type check.
 */
export declare function createChangeEventDetails<Reason extends string, Custom extends object = Record<never, never>>(reason: Reason, event: BaseUIChangeEventDetails<Reason>['event'] | undefined, trigger?: Element, custom?: Custom): BaseUIChangeEventDetails<Reason, Custom>;
