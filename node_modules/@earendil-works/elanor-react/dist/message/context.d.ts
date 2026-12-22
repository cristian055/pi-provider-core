export interface MessageContextValue {
    /** The id `Message.Sender` takes, so Root is labelled by it. */
    readonly senderId: string;
    readonly time: string | undefined;
}
export declare const MessageContext: import("react").Context<MessageContextValue | null>;
export declare function useMessageContext(part: string): MessageContextValue;
