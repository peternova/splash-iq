import { useEffect } from 'react';
import { canSpeak, speak, stopSpeaking } from './speech';

export function SpeakerIcon() {
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 9h4l5-4v14l-5-4H4z" />
      <path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" fill="none" />
    </svg>
  );
}

/** "Read it to me": reads the text with the device's own voice. Hidden when the device can't speak. */
export function ReadAloud({ text, className = '' }: { text: string; className?: string }) {
  useEffect(() => () => stopSpeaking(), []);
  if (!canSpeak()) return null;
  return (
    <button type="button" className={`btn btn--small read-aloud ${className}`} onClick={() => speak(text)}>
      <SpeakerIcon />
      Read it to me
    </button>
  );
}
