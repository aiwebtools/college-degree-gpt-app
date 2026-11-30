import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { takeSpeechChunks } from "@/lib/lessonSpeech";

/** Device speech is independent of AI accounts, credits, and network requests. */
export function useLessonVoice() {
  const supported = typeof window !== "undefined" && "speechSynthesis" in window;
  const [activeId, setActiveId] = useState<string | null>(null);
  const current = useRef<{ id: string; consumed: number; finished: boolean } | null>(null);
  const queue = useRef<string[]>([]);
  const utterance = useRef<SpeechSynthesisUtterance | null>(null);
  const generation = useRef(0);
  const pumpRef = useRef<() => void>(() => {});

  const stop = useCallback(() => {
    generation.current++;
    current.current = null;
    queue.current = [];
    utterance.current = null;
    if (supported) window.speechSynthesis.cancel();
    setActiveId(null);
  }, [supported]);

  const pump = useCallback(() => {
    if (!supported || utterance.current || !current.current) return;
    const text = queue.current.shift();
    if (!text) {
      if (current.current.finished) {
        current.current = null;
        setActiveId(null);
      }
      return;
    }
    const token = generation.current;
    const speech = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices().filter((voice) => /^en\b/i.test(voice.lang));
    speech.voice = voices.find((voice) => voice.localService && /natural|samantha|daniel|alex|aria|guy/i.test(voice.name))
      ?? voices.find((voice) => voice.localService) ?? voices[0] ?? null;
    speech.lang = speech.voice?.lang ?? "en-US";
    speech.rate = 0.96;
    speech.pitch = 1;
    speech.onend = () => {
      if (token !== generation.current) return;
      utterance.current = null;
      pumpRef.current();
    };
    speech.onerror = (event) => {
      if (token !== generation.current || event.error === "interrupted" || event.error === "canceled") return;
      stop();
      toast.error("Your device couldn't play this voice. Check sound settings, then tap Play again.");
    };
    utterance.current = speech;
    window.speechSynthesis.speak(speech);
  }, [supported, stop]);
  pumpRef.current = pump;

  const append = useCallback((id: string, text: string, finished: boolean) => {
    const state = current.current;
    if (!state || state.id !== id) return;
    const result = takeSpeechChunks(text.slice(state.consumed), finished);
    state.consumed += result.consumed;
    state.finished = finished;
    queue.current.push(...result.chunks);
    pumpRef.current();
  }, []);

  const begin = useCallback((id: string, text: string, finished: boolean) => {
    stop();
    if (!supported) {
      toast.error("Free voice playback isn't supported in this browser. Try Chrome or Safari.");
      return;
    }
    current.current = { id, consumed: 0, finished: false };
    setActiveId(id);
    append(id, text, finished);
  }, [supported, stop, append]);

  // Invoked from the Send/toggle gesture so mobile browsers permit later speech.
  const unlock = useCallback(() => {
    if (!supported) return;
    window.speechSynthesis.getVoices();
    const silent = new SpeechSynthesisUtterance(" ");
    silent.volume = 0;
    window.speechSynthesis.speak(silent);
  }, [supported]);

  useEffect(() => {
    if (!supported) return;
    const warmVoices = () => { window.speechSynthesis.getVoices(); };
    warmVoices();
    window.speechSynthesis.addEventListener("voiceschanged", warmVoices);
    const hide = () => { if (document.hidden) stop(); };
    document.addEventListener("visibilitychange", hide);
    return () => {
      window.speechSynthesis.removeEventListener("voiceschanged", warmVoices);
      document.removeEventListener("visibilitychange", hide);
      stop();
    };
  }, [supported, stop]);

  return { supported, activeId, begin, append, stop, unlock };
}