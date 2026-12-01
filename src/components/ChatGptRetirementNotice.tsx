import { useEffect, useState } from 'react';
import { Clock3 } from 'lucide-react';
import PromptDownloadButton from '@/components/PromptDownloadButton';
import { getRetirementTimeLeft } from '@/lib/retirementCountdown';
import { cn } from '@/lib/utils';

export default function ChatGptRetirementNotice({ compact = false }: { compact?: boolean }) {
  const [timeLeft, setTimeLeft] = useState(() => getRetirementTimeLeft());

  useEffect(() => {
    const timer = window.setInterval(() => setTimeLeft(getRetirementTimeLeft()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <section aria-label="ChatGPT version retirement notice" className={cn('rounded-lg border border-primary/30 bg-secondary/50 text-foreground', compact ? 'p-3' : 'p-4 sm:p-5')}>
      <div className={cn('flex gap-3', compact ? 'flex-col' : 'flex-col items-center justify-between text-center lg:flex-row lg:text-left')}>
        <div className="min-w-0">
          <p className="flex items-center justify-center gap-2 text-sm font-semibold lg:justify-start">
            <Clock3 className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
            {timeLeft.expired ? 'ChatGPT version retired December 10, 2026' : 'Last day for the ChatGPT version: December 10, 2026'}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            Custom GPTs are moving to plugins. Our in-site AI and free downloadable prompt remain available—keep learning anytime.
          </p>
        </div>
        {!timeLeft.expired && (
          <div role="timer" aria-label="Time until the ChatGPT version retires" className="shrink-0 rounded-md border border-border bg-background/70 px-3 py-2 text-center font-mono text-sm font-semibold tracking-wide">
            {timeLeft.days}d : {String(timeLeft.hours).padStart(2, '0')}h : {String(timeLeft.minutes).padStart(2, '0')}m : {String(timeLeft.seconds).padStart(2, '0')}s
            <span className="mt-0.5 block font-sans text-[10px] font-normal tracking-normal text-muted-foreground">until 11:59 PM UTC</span>
          </div>
        )}
      </div>
      <PromptDownloadButton size="sm" className={cn('mt-3 h-auto min-h-10 w-full whitespace-normal text-center', compact && 'text-xs')}>
        Download the Prompt — Stays Free
      </PromptDownloadButton>
    </section>
  );
}
