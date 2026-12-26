import { Fragment } from "react";
import { ExternalLink } from "lucide-react";
import type { ChatSource, ReplyKind } from "@/lib/chat/types";
import { cn } from "@/lib/utils";

export interface ChatEntry {
  id: string;
  role: "user" | "assistant";
  text: string;
  kind?: ReplyKind;
  sources?: ChatSource[];
}

const CITATION_SPLIT = /(\[S\d+\])/g;

/** Tanda sumber seperti [S1] ditampilkan sebagai lencana kecil. */
function TextWithCitations({ text }: { text: string }) {
  return (
    <>
      {text.split(CITATION_SPLIT).map((part, index) =>
        /^\[S\d+\]$/.test(part) ? (
          <sup
            key={index}
            className="ml-0.5 rounded bg-brand-soft px-1.5 py-0.5 text-[11px] font-semibold text-brand-strong"
          >
            {part.slice(1, -1)}
          </sup>
        ) : (
          <Fragment key={index}>{part}</Fragment>
        ),
      )}
    </>
  );
}

export function ChatMessage({ entry }: { entry: ChatEntry }) {
  const isUser = entry.role === "user";

  return (
    <li className={cn("flex animate-rise [animation-duration:500ms]", isUser ? "justify-end" : "justify-start")}>
      <div
        className={cn(
          "leading-relaxed",
          isUser && "max-w-[85%] rounded-2xl bg-brand-strong px-5 py-3 text-white",
          !isUser && entry.kind === "emergency" && "rounded-2xl bg-danger px-5 py-4 text-white",
          !isUser && entry.kind !== "emergency" && "text-ink",
        )}
      >
        <p className="whitespace-pre-line">
          <TextWithCitations text={entry.text} />
        </p>
        {entry.sources && entry.sources.length > 0 && (
          <ul className="mt-3 space-y-1.5 border-t border-line pt-3">
            {entry.sources.map((source) => (
              <li key={source.label} className="text-sm">
                <a
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-start gap-1.5 text-brand-strong hover:underline"
                >
                  <span className="font-semibold">{source.label}</span>
                  <span>
                    {source.title} · {source.sourceTitle}
                  </span>
                  <ExternalLink className="mt-0.5 size-3 shrink-0" />
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </li>
  );
}
