import { lessonVisual } from "@/lib/lessonVisual";
import { memo } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import type { UIMessage } from "ai";
import { Check, Copy, GraduationCap, Loader2, Play, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createTimePortalEffect } from "@/utils/timeEffects";

const markdownComponents: Components = {
  pre: ({ node, children }) => {
    const code = node?.children[0];
    if (code?.type === 'element' && String(code.properties.className).includes('language-svg')) {
      const content = code.children[0];
      const source = content?.type === 'text' ? content.value : '';
      const image = lessonVisual(source);
      if (image) return <img src={image} className="w-full rounded-lg border border-border" alt="Professor’s lesson illustration" />;
      return <p className="text-muted-foreground text-sm">Preparing illustration…</p>;
    }
    return <pre>{children}</pre>;
  },
  a: ({ node: _node, href, children, ...props }) => (
    <a {...props} href={href} target="_blank" rel="noopener noreferrer"
      className="text-primary underline break-words"
      onClick={(event) => {
        if (href && /^https?:\/\//.test(href)) {
          event.preventDefault();
          createTimePortalEffect(href, "Lesson resource");
        }
      }}>{children}</a>
  ),
};

const MarkdownBlock = memo(({ text }: { text: string }) => (
  <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>{text}</ReactMarkdown>
));

type Props = {
  message: UIMessage;
  speaking: boolean;
  copied: boolean;
  voiceSupported: boolean;
  onSpeak: (id: string, text: string) => void;
  onCopy: (id: string, text: string) => void;
};

export const LessonMessage = memo(function LessonMessage({ message, speaking, copied, voiceSupported, onSpeak, onCopy }: Props) {
  const text = message.parts.map((part) => part.type === "text" ? part.text : "").join("\n\n").trim();
  if (message.role === "user") {
    return <div className="flex justify-end lesson-message">
      <div className="max-w-[88%] rounded-lg bg-primary text-primary-foreground px-4 py-3">
        <div className="whitespace-pre-wrap break-words text-[15px] leading-relaxed">{text}</div>
      </div>
    </div>;
  }
  return <article className="space-y-4 lesson-message min-w-0" aria-label="Professor response">
    <div className="flex items-center gap-2 text-xs text-muted-foreground">
      <GraduationCap className="h-4 w-4 text-primary" />
      <span className="font-semibold">Professor</span>
      {text && <Button type="button" size="sm" variant="outline" className="h-9 text-primary"
        disabled={!voiceSupported}
        aria-label={speaking ? "Stop voice" : "Play professor voice"}
        title={voiceSupported ? (speaking ? "Stop reading" : "Read aloud · free device voice") : "Device voice unavailable in this browser"}
        onClick={() => onSpeak(message.id, text)}>
        {speaking ? <><Square /> Stop</> : <><Play /> Listen</>}
      </Button>}
      {speaking && <span role="status">Reading aloud</span>}
    </div>
    {message.parts.map((part, index) => {
      if (part.type === "text") return <div key={index}
        className="lesson-response prose prose-sm sm:prose-base max-w-none prose-pre:overflow-x-auto prose-pre:text-xs [&_table]:block [&_table]:overflow-x-auto [&_table]:whitespace-nowrap">
        <MarkdownBlock text={part.text} />
      </div>;
      if (!part.type.startsWith("tool-generate_image") || !("state" in part)) return null;
      const output = "output" in part && part.output && typeof part.output === "object" ? part.output as Record<string, unknown> : null;
      if (output && typeof output.dataUrl === "string") return <figure key={index} className="overflow-hidden rounded-lg border border-border bg-card">
        <img src={output.dataUrl} alt={typeof output.prompt === "string" ? output.prompt : "Generated lesson image"}
          loading="lazy" decoding="async" className="w-full h-auto" />
        {typeof output.prompt === "string" && <figcaption className="px-3 py-2 text-xs text-muted-foreground line-clamp-3">{output.prompt}</figcaption>}
      </figure>;
      if (output?.error) return <p key={index} className="text-xs text-muted-foreground">The lesson image is unavailable. Your text lesson can continue.</p>;
      if (part.state === "input-available" || part.state === "input-streaming") return <div key={index} className="flex items-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" /> Creating lesson image…
      </div>;
      return null;
    })}
    {text && <Button type="button" variant="ghost" size="sm" className="text-muted-foreground"
      onClick={() => onCopy(message.id, text)} aria-label="Copy lesson text">
      {copied ? <Check /> : <Copy />} {copied ? "Copied" : "Copy"}
    </Button>}
  </article>;
});