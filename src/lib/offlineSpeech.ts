import engine from 'mespeak';
import config from 'mespeak/src/mespeak_config.json';
import english from 'mespeak/voices/en/en-us.json';

engine.loadConfig(config);
engine.loadVoice(english);
export function synthesize(text: string): ArrayBuffer {
  return engine.speak(text, { rawdata: 'arraybuffer', speed: 155, pitch: 43 });
}
