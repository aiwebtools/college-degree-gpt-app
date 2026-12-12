
let activePortalAudio: HTMLAudioElement | null = null;

export const createPortalSounds = async (_buttonText?: string) => {
  try {
    // Play the custom audio clip
    activePortalAudio?.pause();
    activePortalAudio?.remove();
    const audio = new Audio('/audio/portal-sound.mp3');
    activePortalAudio = audio;
    audio.hidden = true;
    audio.onended = () => audio.remove();
    audio.onerror = () => audio.remove();
    document.body.appendChild(audio);
    audio.volume = 1.0;
    
    // Play the audio
    await audio.play();
    console.log('Playing custom portal sound');

  } catch (error) {
    console.error('Audio playback failed:', error);
    
    // Fallback to a simple beep if audio fails
    try {
      const AudioContext = (window as any).AudioContext || (window as any).webkitAudioContext;
      const audioContext = new AudioContext();
      
      if (audioContext.state === 'suspended') {
        await audioContext.resume();
      }
      
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
      gainNode.gain.setValueAtTime(0.5, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 1.0);
      
      oscillator.start();
      oscillator.stop(audioContext.currentTime + 1.0);
      oscillator.onended = () => { void audioContext.close(); };
    } catch (fallbackError) {
      console.error('Fallback audio also failed:', fallbackError);
    }
  }
};
