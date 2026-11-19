import { describe, expect, it } from 'vitest';
import { pickVoice } from '../src/lib/speech';

const v = (lang: string, localService: boolean) => ({ lang, localService, name: `${lang}${localService ? ' local' : ''}` });

describe('pickVoice', () => {
  it('prefers a New Zealand voice on the device', () => {
    const voices = [v('en-US', true), v('en-NZ', false), v('en-AU', true), v('en-NZ', true)];
    expect(pickVoice(voices)?.name).toBe('en-NZ local');
  });

  it('prefers any on-device English voice over an online one (works with no signal)', () => {
    expect(pickVoice([v('en-NZ', false), v('en-US', true)])?.name).toBe('en-US local');
  });

  it('copes with underscores and odd English accents, and with no voices', () => {
    expect(pickVoice([v('fr-FR', true), v('en_AU', true)])?.name).toBe('en_AU local');
    expect(pickVoice([v('fr-FR', true), v('en-IN', false)])?.name).toBe('en-IN');
    expect(pickVoice([])).toBeUndefined();
  });
});
