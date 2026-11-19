/**
 * Read aloud, using the voices built into the phone or computer (so it works
 * with no signal on most devices). New Zealand or Australian English first.
 */
const PREFERRED = ['en-nz', 'en-au', 'en-gb', 'en-ie', 'en-za', 'en-us'];

export function canSpeak(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.SpeechSynthesisUtterance === 'function'
  );
}

type VoiceLike = Pick<SpeechSynthesisVoice, 'lang' | 'localService'>;

/** On-device voices first (they work offline), then by accent. */
export function pickVoice<V extends VoiceLike>(voices: V[]): V | undefined {
  const lang = (v: V) => v.lang.replace('_', '-').toLowerCase();
  for (const local of [true, false]) {
    for (const want of PREFERRED) {
      const v = voices.find((x) => lang(x) === want && (!local || x.localService));
      if (v) return v;
    }
  }
  return voices.find((x) => lang(x).startsWith('en'));
}

export function speak(text: string): void {
  if (!canSpeak() || !text.trim()) return;
  const synth = window.speechSynthesis;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  const voice = pickVoice(synth.getVoices());
  if (voice) {
    u.voice = voice;
    u.lang = voice.lang;
  } else {
    u.lang = 'en-NZ';
  }
  u.rate = 0.92;
  synth.speak(u);
}

export function stopSpeaking(): void {
  if (canSpeak()) window.speechSynthesis.cancel();
}

// Some browsers load their voice list late; asking early fills it in.
if (canSpeak()) window.speechSynthesis.getVoices();
