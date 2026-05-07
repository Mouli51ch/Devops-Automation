import Link from "next/link";
import { Bot, User } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ChatMessage } from "@/lib/types";

interface ChatBubbleProps {
  message: ChatMessage;
}

export function ChatBubble({ message }: ChatBubbleProps) {
  const isUser = message.role === "user";
  const time = new Date(message.timestamp).toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className={cn("flex gap-3", isUser && "flex-row-reverse")}>
      <div
        className={cn(
          "w-8 h-8 rounded-full border flex items-center justify-center shrink-0",
          isUser
            ? "bg-primary/10 border-primary/30 text-primary"
            : "bg-accent/10 border-accent/30 text-accent",
        )}
      >
        {isUser ? <User size={14} /> : <Bot size={14} />}
      </div>
      <div className={cn("flex flex-col max-w-[85%] min-w-0", isUser && "items-end")}>
        <div className="flex items-center gap-2 mb-1 text-[11px]">
          <span className="font-semibold">{isUser ? "You" : "OpenClaw"}</span>
          <span className="text-muted-foreground">{time}</span>
        </div>
        <div
          className={cn(
            "rounded-2xl px-4 py-2.5 text-sm leading-relaxed break-words",
            isUser
              ? "bg-primary/15 text-foreground border border-primary/30 rounded-tr-sm"
              : "bg-card border border-border rounded-tl-sm",
          )}
        >
          <MessageContent content={message.content} />
        </div>
        {message.skillUsed && !isUser && (
          <div className="mt-1.5 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-accent/10 border border-accent/30 text-[10px] font-mono text-accent">
            <span className="w-1.5 h-1.5 rounded-full bg-accent" />
            {message.skillUsed}
          </div>
        )}
      </div>
    </div>
  );
}

// Lightweight renderer for **bold**, `inline code`, ```fenced code```, and markdown tables.
function MessageContent({ content }: { content: string }) {
  // Split on triple-backtick code blocks.
  const parts = content.split(/```([\s\S]*?)```/g);
  return (
    <div className="space-y-2.5">
      {parts.map((part, i) => {
        if (i % 2 === 1) {
          // Fenced code block
          return (
            <pre
              key={i}
              className="font-mono text-[11px] bg-background/60 border border-border rounded-md px-3 py-2 overflow-x-auto whitespace-pre-wrap break-words"
            >
              {part.replace(/^\n/, "").replace(/\n$/, "")}
            </pre>
          );
        }
        // Prose — split by double newline into paragraphs
        const paragraphs = part.split(/\n{2,}/).filter((p) => p.trim().length > 0);
        return (
          <div key={i} className="space-y-2">
            {paragraphs.map((p, j) => {
              if (isMarkdownTable(p)) {
                return <MarkdownTable key={j} source={p} />;
              }
              return <InlineText key={j} text={p} />;
            })}
          </div>
        );
      })}
    </div>
  );
}

function isMarkdownTable(text: string): boolean {
  const lines = text.trim().split("\n");
  if (lines.length < 2) return false;
  return lines[0].includes("|") && /^[\s|:\-]+$/.test(lines[1]);
}

function MarkdownTable({ source }: { source: string }) {
  const lines = source.trim().split("\n");
  const header = lines[0]
    .split("|")
    .map((c) => c.trim())
    .filter((c) => c.length > 0);
  const rows = lines.slice(2).map((line) =>
    line
      .split("|")
      .map((c) => c.trim())
      .filter((c, idx, arr) => !(idx === 0 && c === "") && !(idx === arr.length - 1 && c === "")),
  );
  return (
    <div className="rounded-lg border border-border overflow-hidden">
      <table className="w-full text-[11px]">
        <thead className="bg-secondary/40">
          <tr>
            {header.map((h, i) => (
              <th key={i} className="text-left px-2 py-1.5 font-semibold">
                <InlineText text={h} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-t border-border/50">
              {r.map((c, j) => (
                <td key={j} className="px-2 py-1.5">
                  <InlineText text={c} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function InlineText({ text }: { text: string }) {
  // Handle [link](url), **bold**, `inline code`, and newlines within a paragraph.
  const segments: React.ReactNode[] = [];
  let remaining = text;
  let key = 0;

  const pattern = /(\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*|`([^`]+)`)/;

  while (remaining.length > 0) {
    const match = remaining.match(pattern);
    if (!match || match.index === undefined) {
      segments.push(<span key={key++}>{renderNewlines(remaining)}</span>);
      break;
    }
    if (match.index > 0) {
      segments.push(<span key={key++}>{renderNewlines(remaining.slice(0, match.index))}</span>);
    }
    if (match[0].startsWith("[")) {
      const label = match[2];
      const href = match[3];
      segments.push(
        <Link
          key={key++}
          href={href}
          className="inline-flex items-center gap-1 font-mono text-accent hover:text-accent/80 underline underline-offset-2 decoration-accent/50"
        >
          {label}
        </Link>,
      );
    } else if (match[0].startsWith("**")) {
      segments.push(
        <strong key={key++} className="font-semibold text-foreground">
          {match[4]}
        </strong>,
      );
    } else {
      segments.push(
        <code
          key={key++}
          className="font-mono text-[11px] bg-background/60 border border-border/60 rounded px-1 py-[1px]"
        >
          {match[5]}
        </code>,
      );
    }
    remaining = remaining.slice(match.index + match[0].length);
  }

  return <p className="text-sm leading-relaxed">{segments}</p>;
}

function renderNewlines(text: string): React.ReactNode {
  const lines = text.split("\n");
  return lines.map((line, i) => (
    <span key={i}>
      {line}
      {i < lines.length - 1 && <br />}
    </span>
  ));
}
