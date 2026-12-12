import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { takeSpeechChunks } from '@/lib/lessonSpeech';

export function useLessonVoice() {
  const native = window.speechSynthesis;
  const supported = Boolean(native || window.AudioContext);
  const [activeId,setActiveId] = useState<string|null>(null);
  const current = useRef<{id:string; consumed:number; finished:boolean; queue:string[]}|null>(null);
  const audio = useRef<AudioContext|null>(null);
  const source = useRef<AudioBufferSourceNode|null>(null);
  const speech = useRef<SpeechSynthesisUtterance|null>(null);
  const timer = useRef<number>();
  const busy = useRef(false);
  const offline = useRef(false);
  const pumpRef = useRef<()=>void>(()=>{});

  const stop = useCallback(()=>{
    current.current=null;
    window.clearTimeout(timer.current);
    source.current?.stop();
    source.current=null;
    speech.current=null;
    native?.cancel();
    busy.current=false;
    setActiveId(null);
  },[native]);

  const unlock = useCallback(()=>{
    if (window.AudioContext) {
      audio.current ??= new AudioContext();
      void audio.current.resume().catch(()=>{});
    }
    native?.getVoices();
    if(native?.paused) native.resume();
  },[native]);

  pumpRef.current=()=>{
    const state=current.current;
    if(!state || busy.current) return;
    const text=state.queue.shift();
    if(!text){
      if(state.finished){current.current=null;setActiveId(null);}
      return;
    }
    busy.current=true;
    const next=()=>{
      if(current.current!==state) return;
      busy.current=false;
      source.current=null;
      speech.current=null;
      window.clearTimeout(timer.current);
      pumpRef.current();
    };
    const fallback=async()=>{
      if(current.current!==state) return;
      offline.current=true;
      speech.current=null;
      window.clearTimeout(timer.current);
      native?.cancel();
      try {
        const ctx=audio.current;
        if(!ctx || ctx.state!=='running') throw new Error('Audio locked');
        const {synthesize}=await import('@/lib/offlineSpeech');
        if(current.current!==state) return;
        const decoded=await ctx.decodeAudioData(synthesize(text));
        if(current.current!==state) return;
        const node=ctx.createBufferSource();
        node.buffer=decoded;
        node.connect(ctx.destination);
        node.onended=next;
        source.current=node;
        node.start();
      }catch{
        if(current.current!==state) return;
        stop();
        toast.error('Voice could not start. Check sound permissions and tap Play again.');
      }
    };
    if(!native || offline.current || !window.SpeechSynthesisUtterance) return void fallback();
    const line=new SpeechSynthesisUtterance(text);
    speech.current=line;
    const voices=native.getVoices().filter(v=>/^en\b/i.test(v.lang));
    line.voice=voices.find(v=>v.localService && /natural|samantha|daniel|alex|aria|guy/i.test(v.name)) ?? voices.find(v=>v.localService) ?? voices[0] ?? null;
    line.lang=line.voice?.lang ?? 'en-US';
    line.rate=0.96;
    const retry=()=>{if(speech.current===line) void fallback();};
    line.onstart=()=>{
      if(speech.current!==line) return;
      window.clearTimeout(timer.current);
      timer.current=window.setTimeout(retry,10000+text.length*160);
    };
    line.onend=()=>{if(speech.current===line) next();};
    line.onerror=retry;
    timer.current=window.setTimeout(retry,1800);
    try {native.speak(line);} catch {retry();}
  };
  const append=useCallback((id:string,text:string,finished:boolean)=>{
    const state=current.current;
    if(!state || state.id!==id) return;
    const result=takeSpeechChunks(text.slice(state.consumed),finished);
    state.consumed+=result.consumed;
    state.finished=finished;
    state.queue.push(...result.chunks);
    pumpRef.current();
  },[]);
  const begin=useCallback((id:string,text:string,finished:boolean)=>{
    stop();
    unlock();
    current.current={id,consumed:0,finished:false,queue:[]};
    setActiveId(id);
    append(id,text,finished);
  },[stop,unlock,append]);
  useEffect(()=>{
    native?.getVoices();
    const hide=()=>{if(document.hidden)stop();};
    document.addEventListener('visibilitychange',hide);
    return ()=>{
      document.removeEventListener('visibilitychange',hide);
      stop();
      void audio.current?.close();
      audio.current=null;
    };
  },[native,stop]);
  return {supported,activeId,begin,append,stop,unlock};
}
