export interface ChatSource {
  label: string;
  title: string;
  sourceTitle: string;
  url: string;
}

export type ReplyKind = "answer" | "fixed" | "emergency" | "fallback";

export interface ChatReply {
  kind: ReplyKind;
  text: string;
  sources: ChatSource[];
}
