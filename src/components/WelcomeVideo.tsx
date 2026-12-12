import { useEffect, useRef, useState } from 'react';
import { Play, Volume2 } from 'lucide-react';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import welcomeVideo from '@/assets/why-i-made-this-tool.mp4.asset.json';

export default function WelcomeVideo({ open, onDismiss }: { open: boolean; onDismiss: () => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [needsPlay, setNeedsPlay] = useState(false);
  const [failed, setFailed] = useState(false);

  const playWithSound = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = false;
    video.volume = 1;
    void video.play().then(() => setNeedsPlay(false)).catch(() => setNeedsPlay(true));
  };

  useEffect(() => {
    if (!open) return;
    // The dialog mounts its video after the portal is committed.
    const frame = requestAnimationFrame(playWithSound);
    return () => cancelAnimationFrame(frame);
  }, [open]);

  const dismiss = () => {
    videoRef.current?.pause();
    onDismiss();
  };

  return (
    <Dialog open={open} onOpenChange={(nextOpen) => !nextOpen && dismiss()}>
      <DialogContent className="welcome-video-dialog gap-3 p-4 sm:p-6" onOpenAutoFocus={(event) => event.preventDefault()}>
        <div className="pr-8">
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-primary">AWT PRODUCTIONS</p>
          <DialogTitle className="text-xl sm:text-2xl">Why I made this tool</DialogTitle>
          <DialogDescription className="mt-2">A welcome from College Degree GPT — learning on your own terms.</DialogDescription>
        </div>
        <video ref={videoRef} src={welcomeVideo.url} playsInline controls preload="auto"
          className="welcome-video-frame" aria-label="Why I made this tool video"
          onPlaying={() => setNeedsPlay(false)} onError={() => setFailed(true)} />
        {failed ? <p role="alert" className="text-sm text-muted-foreground">The video could not load. You can dismiss it and continue learning.</p> : needsPlay && (
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">Your browser needs a tap to play this video with sound.</p>
            <Button onClick={playWithSound} className="w-full gap-2"><Play className="h-4 w-4" /><Volume2 className="h-4 w-4" />Play with sound</Button>
          </div>
        )}
        <p className="rounded-lg border border-primary/40 bg-primary/10 p-3 text-xs leading-relaxed"><strong>NOT ACCREDITED.</strong> Self-learning and self-empowerment only. No official degrees, credits, or qualifications.</p>
        <Button variant="outline" className="w-full min-h-11" onClick={dismiss}>Dismiss video — explore the website</Button>
      </DialogContent>
    </Dialog>
  );
}