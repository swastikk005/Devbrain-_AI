export interface Message {
    id: string;
    role: "user" | "assistant";
    content: string;
    timestamp: Date;
    references?: Array<{ file: string; lines: string }>;
}
