import { lessonContext } from "../../supabase/functions/_shared/lessonContext";
import { lessonVisual } from "@/lib/lessonVisual";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import { supabase } from "@/integrations/supabase/client";
import PageMeta from "@/components/PageMeta";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
  GraduationCap,
  Plus,
  LogOut,
  Trash2,
  Send,
  Loader2,
  ArrowLeft,
  Menu,
  X,
  Volume2,
  VolumeX,
  Sparkles,
  ArrowDown,
  Copy,
  Check,
  Square,
  ExternalLink,
  Download,
  Printer,
  FileText,
  Mic,
  MicOff,
} from "lucide-react";
import { useVoiceInput } from "@/hooks/useVoiceInput";
import { useLessonVoice } from "@/hooks/useLessonVoice";
import { LessonMessage } from "@/components/LessonMessage";
import type { Session } from "@supabase/supabase-js";
import { createTimePortalEffect } from "@/utils/timeEffects";

type Thread = { id: string; title: string; updated_at: string };

const CHATGPT_VERSION_URL = "https://chatgpt.com/g/g-zF3j9G3Wd-college-degree-gpt";

const CREDIT_FALLBACK_COPY =
  "Sorry, community credits have run out for today. Please try the ChatGPT version of College Degree GPT while credits refresh.";

const isCreditFallbackError = (message: string) => {
  const normalized = message.toLowerCase();
  return normalized.includes("credits_exhausted") || (
    normalized.includes("credit") &&
    /(run out|insufficient|limit|quota|billing|balance|spending cap)/.test(normalized)
  );
};

const stripCreditPrefix = (message: string) =>
  message.replace(/^credits_exhausted:\s*/i, "").trim();

export default function Chat() {
  const { threadId } = useParams<{ threadId?: string }>();
  const navigate = useNavigate();
  const [session, setSession] = useState<Session | null>(null);
  const [threads, setThreads] = useState<Thread[]>([]);
  const [initialMessages, setInitialMessages] = useState<UIMessage[] | null>(null);
  const [loadingThread, setLoadingThread] = useState(true);
  const [loadedThreadId, setLoadedThreadId] = useState<string | null>(null);
  const creatingThreadRef = useRef(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // --- Auth gate ---
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (!data.session) navigate("/auth", { replace: true });
      else setSession(data.session);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => {
      if (!s) navigate("/auth", { replace: true });
      else setSession(s);
    });
    return () => sub.subscription.unsubscribe();
  }, [navigate]);

  // Lock body scroll so the chat owns the viewport on mobile
  useEffect(() => {
    const prev = document.body.style.overscrollBehavior;
    document.body.style.overscrollBehavior = "none";
    return () => {
      document.body.style.overscrollBehavior = prev;
    };
  }, []);

  // Close the drawer when returning to desktop widths
  useEffect(() => {
    const mql = window.matchMedia("(min-width: 768px)");
    const onChange = () => mql.matches && setSidebarOpen(false);
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, []);

  // --- Thread list ---
  const loadThreads = async (): Promise<Thread[]> => {
    const { data, error } = await supabase
      .from("threads")
      .select("id,title,updated_at")
      .order("updated_at", { ascending: false });
    if (error) {
      toast.error(error.message);
      return [];
    }
    setThreads(data ?? []);
    return data ?? [];
  };

  useEffect(() => {
    if (!session) return;
    let cancelled = false;
    loadThreads().then(() => {
      if (!cancelled && !threadId) void createThread();
    });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.user.id, threadId]);

  const createThread = async () => {
    if (!session || creatingThreadRef.current) return;
    creatingThreadRef.current = true;
    try {
      const { data, error } = await supabase
        .from("threads")
        .insert({ user_id: session.user.id, title: "New conversation" })
        .select("id,title,updated_at")
        .single();
      if (error) return toast.error(error.message);
      setThreads((prev) => [data, ...prev]);
      navigate(`/chat/${data.id}`, { replace: !threadId });
    } finally {
      creatingThreadRef.current = false;
    }
  };

  const deleteThread = async (id: string) => {
    const { error } = await supabase.from("threads").delete().eq("id", id);
    if (error) return toast.error(error.message);
    const remaining = threads.filter((t) => t.id !== id);
    setThreads(remaining);
    if (threadId === id) {
      if (remaining.length > 0) navigate(`/chat/${remaining[0].id}`, { replace: true });
      else void createThread();
    }
  };

  // --- Load messages for active thread ---
  useEffect(() => {
    if (!threadId || !session) return;
    let cancelled = false;
    setLoadingThread(true);
    setInitialMessages(null);
    (async () => {
      // Page through all rows so very long classes are never cut off
      const PAGE = 1000;
      const all: { id: string; role: string; parts: unknown }[] = [];
      let error: { message: string } | null = null;
      for (let from = 0; ; from += PAGE) {
        const res = await supabase
          .from("messages")
          .select("id,role,parts,created_at")
          .eq("thread_id", threadId)
          .order("created_at", { ascending: true })
          .range(from, from + PAGE - 1);
        if (res.error) { error = res.error; break; }
        all.push(...(res.data ?? []));
        if (!res.data || res.data.length < PAGE) break;
      }
      if (cancelled) return;
      if (error) {
        toast.error(error.message);
        setInitialMessages([]);
      } else {
        setInitialMessages(
          all.map((m) => ({
            id: m.id,
            role: m.role as UIMessage["role"],
            parts: (m.parts as UIMessage["parts"]) ?? [],
          })),
        );
      }
      setLoadedThreadId(threadId);
      setLoadingThread(false);
    })();
    return () => { cancelled = true; };
  }, [threadId, session?.user.id]);

  const signOut = async () => {
    await supabase.auth.signOut();
    navigate("/", { replace: true });
  };

  const selectThread = (id: string) => {
    setSidebarOpen(false);
    navigate(`/chat/${id}`);
  };

  return (
    <div className="h-[100dvh] flex bg-background text-foreground overflow-hidden">
      <PageMeta
        title="Free AI Class Chat — Learn Any Degree | College Degree GPT"
        description="Start a free class with your AI professor. Any college degree, course, or lesson taught step by step at no cost."
        path="/chat"
        noindex
      />
      <h1 className="sr-only">College Degree GPT — Free AI Professor Virtual Classroom</h1>
      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-30 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar / mobile drawer */}
      <aside
        className={`fixed md:static inset-y-0 left-0 z-40 w-[84vw] max-w-[20rem] md:w-72 border-r border-border flex flex-col bg-card transform transition-transform duration-200 md:transform-none ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
        style={{ paddingTop: "env(safe-area-inset-top)", paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <div className="p-4 border-b border-border flex items-center gap-2">
          <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
            <GraduationCap className="h-5 w-5 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="font-semibold text-sm truncate">College Degree GPT</div>
            <div className="text-xs text-muted-foreground truncate">{session?.user.email}</div>
          </div>
          <button
            className="md:hidden text-muted-foreground h-10 w-10 -mr-2 flex items-center justify-center rounded-md hover:bg-accent"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="p-3">
          <Button onClick={() => { setSidebarOpen(false); void createThread(); }} className="w-full h-11">
            <Plus className="h-4 w-4 mr-2" /> New conversation
          </Button>
        </div>
        <div className="flex-1 overflow-y-auto px-2 pb-2 space-y-1">
          {threads.filter(t => t.title !== "New conversation").map((t) => (
            <div
              key={t.id}
              className={`group flex items-center gap-1 rounded-md px-2 py-3 md:py-2 text-sm cursor-pointer hover:bg-accent ${
                t.id === threadId ? "bg-accent" : ""
              }`}
              onClick={() => selectThread(t.id)}
            >
              <span className="flex-1 truncate">{t.title || "New conversation"}</span>
              <button
                type="button"
                aria-label="Delete conversation"
                className="md:opacity-0 md:group-hover:opacity-100 text-muted-foreground hover:text-destructive h-9 w-9 flex items-center justify-center shrink-0"
                onClick={(e) => {
                  e.stopPropagation();
                  if (confirm("Delete this conversation?")) void deleteThread(t.id);
                }}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
        <div className="p-3 border-t border-border space-y-2">
          <Button variant="outline" className="w-full h-11" onClick={() => navigate("/")}>
            <ArrowLeft className="h-4 w-4 mr-2" /> Back to site
          </Button>
          <Button variant="ghost" className="w-full h-11" onClick={signOut}>
            <LogOut className="h-4 w-4 mr-2" /> Sign out
          </Button>
        </div>
      </aside>

      {/* Main */}
      <main className="relative flex-1 flex flex-col min-w-0 w-full">
        {/* Mobile top bar */}
        <div
          className="md:hidden flex items-center gap-2 px-2 py-2 border-b border-border bg-card/90 backdrop-blur shrink-0"
          style={{ paddingTop: "calc(env(safe-area-inset-top) + 0.5rem)" }}
        >
          <button
            onClick={() => setSidebarOpen(true)}
            aria-label="Open conversations"
            className="h-11 w-11 flex items-center justify-center rounded-lg hover:bg-accent active:scale-95 transition"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <GraduationCap className="h-5 w-5 text-primary shrink-0" />
            <span className="font-semibold text-sm truncate">College Degree GPT</span>
          </div>
          <button
            onClick={() => void createThread()}
            aria-label="New conversation"
            className="h-11 w-11 flex items-center justify-center rounded-lg hover:bg-accent active:scale-95 transition text-primary"
          >
            <Plus className="h-5 w-5" />
          </button>
        </div>

        {threadId && loadedThreadId === threadId && session && !loadingThread && initialMessages ? (
          <ChatWindow
            key={threadId}
            threadId={threadId}
            userId={session.user.id}
            initialMessages={initialMessages}
            onFirstUserMessage={async (text) => {
              const title = text.slice(0, 60);
              await supabase.from("threads").update({ title, updated_at: new Date().toISOString() }).eq("id", threadId);
              setThreads((prev) =>
                prev.map((t) => (t.id === threadId ? { ...t, title } : t)),
              );
            }}
          />
        ) : (
          <div className="flex-1 flex items-center justify-center text-muted-foreground">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        )}
      </main>
    </div>
  );
}

const QUICK_ACTIONS = [
  "YES — begin",
  "Continue the next lesson",
  "Quiz me on this lesson",
  "Explain that more simply",
];

function ChatWindow({
  threadId,
  userId,
  initialMessages,
  onFirstUserMessage,
}: {
  threadId: string;
  userId: string;
  initialMessages: UIMessage[];
  onFirstUserMessage: (text: string) => void;
}) {
  const [input, setInput] = useState("");
  const voice = useVoiceInput((t) => setInput((cur) => (cur.trim() ? `${cur.trim()} ${t}` : t)));
  const lessonVoice = useLessonVoice();
  const [autoRead, setAutoRead] = useState(() => localStorage.getItem("professor-voice") !== "off");
  const readNextReplyRef = useRef(false);
  const autoReadIdRef = useRef<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [atBottom, setAtBottom] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [creditFallbackMessage, setCreditFallbackMessage] = useState<string | null>(null);
  const persistedIdsRef = useRef<Set<string>>(new Set(initialMessages.map((m) => m.id)));
  const hadUserMessageRef = useRef<boolean>(
    initialMessages.some((m) => m.role === "user"),
  );

  const transport = useMemo(
    () => new DefaultChatTransport({
      api: `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/chat`,
      prepareSendMessagesRequest: ({ messages, id }) => ({ body: { id, messages: lessonContext(messages) } }),
      headers: {
        Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
      },
      fetch: async (input: RequestInfo | URL, init?: RequestInit) => {
        const response = await fetch(input, init);
        if (response.status === 402 || response.status === 403 || response.status === 429) {
          const text = await response.clone().text();
          if (response.status === 402 || isCreditFallbackError(text)) {
            setCreditFallbackMessage(stripCreditPrefix(text) || CREDIT_FALLBACK_COPY);
          }
        }
        return response;
      },
    }),
    [],
  );

  const { messages, sendMessage, status, error, stop } = useChat({
    id: threadId,
    experimental_throttle: 80,
    messages: initialMessages,
    transport,
    onError: (e) => {
      if (isCreditFallbackError(e.message)) {
        setCreditFallbackMessage(stripCreditPrefix(e.message) || CREDIT_FALLBACK_COPY);
        toast.error("Community credits have run out for today.");
        return;
      }
      toast.error(e.message);
    },
  });

  const isLoading = status === "submitted" || status === "streaming";

  // Track whether the user is pinned to the bottom
  const onScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setAtBottom(el.scrollHeight - el.scrollTop - el.clientHeight < 120);
  }, []);

  const scrollToBottom = useCallback((behavior: ScrollBehavior = "smooth") => {
    const el = scrollRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior });
  }, []);

  // Auto-scroll only while pinned to the bottom (never yank the page away from a reader)
  useEffect(() => {
    if (atBottom) scrollToBottom(isLoading ? "auto" : "smooth");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages, status]);

  useLayoutEffect(() => {
    scrollToBottom("auto");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [threadId]);

  // Auto-grow composer
  const autoGrow = useCallback(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, []);

  useEffect(() => {
    autoGrow();
  }, [input, autoGrow]);

  // Persist new messages once they finish streaming
  useEffect(() => {
    (async () => {
      for (const m of messages) {
        if (persistedIdsRef.current.has(m.id)) continue;
        if (m.role !== "user" && m.role !== "assistant") continue;
        if (m.role === "assistant" && (status === "streaming" || status === "submitted")) continue;
        persistedIdsRef.current.add(m.id);
        const { error: insErr } = await supabase.from("messages").insert({
          thread_id: threadId,
          user_id: userId,
          role: m.role,
          parts: m.parts as never,
        });
        if (insErr) {
          persistedIdsRef.current.delete(m.id);
          console.error("persist message failed", insErr);
          toast.error("This message could not be saved. Keep this class open and download a copy.");
          continue;
        }
        persistedIdsRef.current.add(m.id);
      }
    })();
  }, [messages, status, threadId, userId]);

  const send = async (raw: string) => {
    const text = raw.trim();
    if (!text || isLoading) return;
    lessonVoice.stop();
    readNextReplyRef.current = autoRead;
    autoReadIdRef.current = null;
    if (autoRead) lessonVoice.unlock();
    setCreditFallbackMessage(null);
    setInput("");
    setAtBottom(true);
    if (!hadUserMessageRef.current) {
      hadUserMessageRef.current = true;
      onFirstUserMessage(text);
    }
    await sendMessage({ text });
  };

  const submit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    await send(input);
  };

  const copyMessage = useCallback(async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((c) => (c === id ? null : c)), 1500);
    } catch {
      toast.error("Couldn't copy");
    }
  }, []);

  const latestMessage = messages[messages.length - 1];
  const latestAssistantText = latestMessage?.role === "assistant"
    ? latestMessage.parts.map((part) => part.type === "text" ? part.text : "").join("\n\n")
    : "";

  useEffect(() => {
    if (!latestMessage || latestMessage.role !== "assistant" || !latestAssistantText) return;
    const finished = !isLoading;
    if (readNextReplyRef.current && autoRead) {
      if (autoReadIdRef.current !== latestMessage.id) {
        autoReadIdRef.current = latestMessage.id;
        lessonVoice.begin(latestMessage.id, latestAssistantText, finished);
      } else {
        lessonVoice.append(latestMessage.id, latestAssistantText, finished);
      }
      if (finished) readNextReplyRef.current = false;
    } else {
      lessonVoice.append(latestMessage.id, latestAssistantText, finished);
    }
  }, [latestMessage?.id, latestAssistantText, isLoading, autoRead, lessonVoice.begin, lessonVoice.append]);

  const messageStateRef = useRef({ latestId: latestMessage?.id, isLoading });
  messageStateRef.current = { latestId: latestMessage?.id, isLoading };
  const activeVoiceRef = useRef(lessonVoice.activeId);
  activeVoiceRef.current = lessonVoice.activeId;
  const speakMessage = useCallback((id: string, text: string) => {
    readNextReplyRef.current = false;
    if (activeVoiceRef.current === id) lessonVoice.stop();
    else lessonVoice.begin(id, text, !(messageStateRef.current.isLoading && messageStateRef.current.latestId === id));
  }, [lessonVoice.stop, lessonVoice.begin]);

  const openChatGptVersion = () => {
    createTimePortalEffect(CHATGPT_VERSION_URL, "College Degree GPT ChatGPT Version (External)");
  };

  // ---- Export helpers: take the whole class with you ----
  const exportItems = () =>
    messages.map((m) => {
      const texts: string[] = [];
      const images: string[] = [];
      for (const p of m.parts as any[]) {
        if (p?.type === "text" && p.text) {
          texts.push(m.role === 'user' ? p.text : p.text.replace(/```svg\s*([\s\S]*?)```/gi, (_: string, svg: string) => {
            const image = lessonVisual(svg);
            if (image) images.push(image);
            return '[Lesson illustration]';
          }));
        }
        if (typeof p?.type === "string" && p.type.startsWith("tool-")) {
          const out = p.output ?? p.result;
          if (out?.dataUrl) images.push(out.dataUrl);
        }
      }
      return { role: m.role === "user" ? "You" : "Professor (College Degree GPT)", text: texts.join("\n\n"), images };
    });

  const fileBase = () =>
    `college-degree-gpt-class-${new Date().toISOString().slice(0, 10)}`;

  const saveBlob = (content: string, type: string, name: string) => {
    const url = URL.createObjectURL(new Blob([content], { type }));
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  };

  const DISCLAIMER =
    "College Degree GPT — self-taught learning. Not accredited, not formal education. https://college-degree-gpt.lovable.app";

  const buildMarkdown = () =>
    `# My College Degree GPT Class\n\n_${DISCLAIMER}_\n\n---\n\n` +
    exportItems()
      .map((i) => `## ${i.role}\n\n${i.text}${i.images.length ? `\n\n_[${i.images.length} lesson image(s) — see the HTML download]_` : ""}`)
      .join("\n\n---\n\n");

  const escapeHtml = (s: string) =>
    s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

  const buildHtml = () => {
    const body = exportItems()
      .map(
        (i) => `<section class="${i.role === "You" ? "you" : "prof"}"><h2>${escapeHtml(i.role)}</h2><div class="t">${escapeHtml(i.text)
          .replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')}</div>${i.images
          .map((src) => `<img src="${escapeHtml(src)}" alt="Lesson image"/>`)
          .join("")}</section>`,
      )
      .join("");
    return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>My College Degree GPT Class</title><style>body{font-family:Georgia,serif;max-width:800px;margin:2rem auto;padding:0 1rem;line-height:1.6;color:#111}h1{color:#b91c1c}.note{font-size:.85rem;color:#555;border-left:3px solid #b91c1c;padding-left:.75rem}section{border-top:1px solid #ddd;padding:1rem 0;page-break-inside:auto}section.you h2{color:#b91c1c}h2{font-size:1rem;margin:0 0 .5rem}.t{white-space:pre-wrap}img{max-width:100%;border-radius:8px;margin-top:.75rem}</style></head><body><h1>My College Degree GPT Class</h1><p class="note">${DISCLAIMER}</p>${body}</body></html>`;
  };

  const downloadMarkdown = () => {
    if (!messages.length) return toast.error("Nothing to download yet.");
    saveBlob(buildMarkdown(), "text/markdown;charset=utf-8", `${fileBase()}.md`);
    toast.success("Class notes downloaded");
  };
  const downloadHtml = () => {
    if (!messages.length) return toast.error("Nothing to download yet.");
    saveBlob(buildHtml(), "text/html;charset=utf-8", `${fileBase()}.html`);
    toast.success("Full class with images downloaded");
  };
  const printPdf = () => {
    if (!messages.length) return toast.error("Nothing to save yet.");
    const w = window.open("", "_blank");
    if (!w) return toast.error("Allow pop-ups to save as PDF, or use the HTML download.");
    w.document.write(buildHtml());
    w.document.close();
    setTimeout(() => w.print(), 600);
  };
  const copyAll = async () => {
    if (!messages.length) return;
    await navigator.clipboard.writeText(buildMarkdown());
    toast.success("Whole class copied");
  };

  const toolBtn =
    "min-w-0 flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 rounded-xl sm:rounded-full border border-primary/30 bg-primary/5 hover:bg-primary/15 active:scale-95 transition px-1 sm:px-3 h-11 sm:h-9 text-[10px] sm:text-xs font-medium leading-tight";

  return (
    <>
      {messages.length > 0 && <div className="shrink-0 border-b border-border bg-card/70 backdrop-blur">
        <div className="max-w-3xl mx-auto grid grid-cols-5 gap-1.5 sm:flex sm:gap-2 px-2 sm:px-3 py-1.5 sm:py-2">
          <button type="button" onClick={downloadHtml} className={toolBtn} aria-label="Download full class with images">
            <Download className="h-3.5 w-3.5" /> <span className="truncate max-w-full"><span className="sm:hidden">Download</span><span className="hidden sm:inline">Download class</span></span>
          </button>
          <button type="button" onClick={printPdf} className={toolBtn} aria-label="Save class as PDF">
            <Printer className="h-3.5 w-3.5" /> <span className="truncate max-w-full">PDF<span className="hidden sm:inline"> (save)</span></span>
          </button>
          <button type="button" onClick={downloadMarkdown} className={toolBtn} aria-label="Download notes as text">
            <FileText className="h-3.5 w-3.5" /> <span className="truncate max-w-full">Notes</span>
          </button>
          <button type="button" onClick={() => void copyAll()} className={toolBtn} aria-label="Copy whole class">
            <Copy className="h-3.5 w-3.5" /> <span className="truncate max-w-full">Copy all</span>
          </button>
          <button type="button" onClick={openChatGptVersion} className={toolBtn} aria-label="Open ChatGPT version">
            <ExternalLink className="h-3.5 w-3.5" /> <span className="break-words text-center leading-tight"><span className="sm:hidden">CHATGPT version</span><span className="hidden sm:inline">CHATGPT VERSION / EXTERNAL</span></span>
          </button>
        </div>
      </div>}
      <div
        ref={scrollRef}
        onScroll={onScroll}
        onLoadCapture={() => { if (atBottom) scrollToBottom('auto'); }}
        className="relative flex-1 overflow-y-auto overflow-x-hidden overscroll-contain [-webkit-overflow-scrolling:touch]"
      >
        <div className="max-w-3xl mx-auto px-3 sm:px-4 py-5 sm:py-8 space-y-5 sm:space-y-6 w-full">
          {messages.length === 0 && (
            <div className="text-center flex flex-col items-center justify-center min-h-[45dvh] gap-4">
              <GraduationCap className="h-14 w-14 text-primary" strokeWidth={1.5} />
              <div className="text-sm font-semibold text-primary">College Degree GPT</div>
              <h2 className="text-2xl sm:text-3xl font-bold text-balance">What would you like to learn?</h2>
              <p className="text-muted-foreground max-w-sm text-sm sm:text-base text-balance">Choose a subject, or tell me the degree and college you’d like to study.</p>
              <p className="max-w-md rounded-xl border border-primary/30 bg-primary/5 p-3 text-sm leading-relaxed"><strong>Non-accredited self-learning for self-empowerment.</strong> This AI tutor helps you build knowledge and self-mastery—not earn a degree or college credit. Any college reference is a simulation, not an affiliation or official courseware.</p>
            </div>
          )}

          {useMemo(() => messages.map((message) => (            <LessonMessage key={message.id} message={message}
              speaking={lessonVoice.activeId === message.id}
              copied={copiedId === message.id}
              voiceSupported={lessonVoice.supported}
              onSpeak={speakMessage} onCopy={copyMessage} />
          )), [messages, lessonVoice.activeId, lessonVoice.supported, copiedId, speakMessage, copyMessage])}

          {isLoading && messages[messages.length - 1]?.role === "user" && (
            <div className="text-muted-foreground text-sm italic flex items-center gap-2">
              <Sparkles className="h-4 w-4 animate-pulse text-primary" /> Professor is thinking…
            </div>
          )}

          {(creditFallbackMessage || (error && !isCreditFallbackError(error.message))) && (
            <div className={creditFallbackMessage ? "rounded-2xl border border-amber-300 bg-amber-100/90 p-4 text-amber-950 shadow-lg" : "text-destructive text-sm"}>
              {creditFallbackMessage ? (
                <div className="space-y-3">
                  <p className="text-sm font-semibold">{creditFallbackMessage}</p>
                  <Button
                    type="button"
                    size="sm"
                    onClick={openChatGptVersion}
                    className="rounded-full bg-red-500 hover:bg-red-600 text-white"
                  >
                    <ExternalLink className="h-4 w-4 mr-2" /> Open College Degree GPT (CHATGPT VERSION / EXTERNAL)
                  </Button>
                </div>
              ) : (
                <>Error: {error?.message}</>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Jump to latest */}
      {!atBottom && (
        <button
          type="button"
          onClick={() => { setAtBottom(true); scrollToBottom(); }}
          aria-label="Jump to latest message"
          className="absolute left-1/2 -translate-x-1/2 bottom-32 z-20 h-10 px-4 rounded-full bg-card/95 border border-primary/30 shadow-lg text-xs text-primary flex items-center gap-1.5 backdrop-blur active:scale-95"
        >
          <ArrowDown className="h-4 w-4" /> Latest
        </button>
      )}

      <form
        onSubmit={submit}
        className="border-t border-border bg-card/90 backdrop-blur shrink-0"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <div className="max-w-3xl mx-auto px-3 sm:px-4 pt-2 pb-3 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="min-w-0 flex-1 text-[11px] font-medium text-muted-foreground">Non-accredited · Self-learning &amp; empowerment · No degrees or credits</span>
            <Button type="button" variant="ghost" size="sm" className="h-8 px-2 text-xs"
              disabled={!lessonVoice.supported} aria-pressed={autoRead}
              aria-label="Read replies aloud automatically"
              title="Free device voice · no AI credits"
              onClick={() => {
                setAutoRead(!autoRead);
                localStorage.setItem("professor-voice", autoRead ? "off" : "on");
                readNextReplyRef.current = false;
                if (autoRead) lessonVoice.stop();
                else {
                  lessonVoice.unlock();
                  if (latestMessage?.role === 'assistant' && latestAssistantText) lessonVoice.begin(latestMessage.id, latestAssistantText, !isLoading);
                  else readNextReplyRef.current = isLoading;
                }
              }}>
              {autoRead ? <Volume2 /> : <VolumeX />} Voice {autoRead ? "on" : "off"} · free
            </Button>
          </div>
          {/* One-tap quick actions — no typing needed on phone */}
          {messages.length >= 3 && <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {QUICK_ACTIONS.map((q) => (
              <button
                key={q}
                type="button"
                disabled={isLoading}
                onClick={() => void send(q)}
                className="shrink-0 text-xs h-9 px-3 rounded-full border border-primary/30 bg-primary/5 text-primary hover:bg-primary/10 disabled:opacity-40 active:scale-95 transition whitespace-nowrap"
              >
                {q}
              </button>
            ))}
          </div>}
          <div className="flex gap-2 items-end">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              aria-label="Message your professor"
              placeholder="Ask your professor…"
              rows={1}
              enterKeyHint="send"
              inputMode="text"
              className="flex-1 min-w-0 resize-none rounded-2xl border border-input bg-background px-4 py-3 text-base leading-snug min-h-[48px] max-h-40 outline-none focus-visible:ring-2 focus-visible:ring-ring placeholder:text-muted-foreground"
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  void submit();
                }
              }}
            />
            <Button
              type="button"
              size="icon"
              variant={voice.state === "recording" ? "destructive" : "outline"}
              onClick={() => { readNextReplyRef.current = false; lessonVoice.stop(); void voice.toggle(); }}
              disabled={voice.state === "transcribing"}
              aria-label={voice.state === "recording" ? "Stop recording" : "Speak your message"}
              title={voice.state === "recording" ? "Tap to stop" : "Talk to your professor"}
              className={`shrink-0 h-12 w-12 rounded-2xl ${voice.state === "recording" ? "animate-pulse" : ""}`}
            >
              {voice.state === "transcribing" ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : voice.state === "recording" ? (
                <MicOff className="h-4 w-4" />
              ) : (
                <Mic className="h-4 w-4" />
              )}
            </Button>
            {isLoading ? (
              <Button
                type="button"
                size="icon"
                variant="outline"
                onClick={() => { readNextReplyRef.current = false; lessonVoice.stop(); void stop(); }}
                aria-label="Stop generating"
                className="shrink-0 h-12 w-12 rounded-2xl"
              >
                <Square className="h-4 w-4" />
              </Button>
            ) : (
              <Button
                type="submit"
                size="icon"
                disabled={!input.trim()}
                aria-label="Send message"
                className="shrink-0 h-12 w-12 rounded-2xl"
              >
                <Send className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </form>
    </>
  );
}
