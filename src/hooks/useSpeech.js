import { useState, useEffect, useCallback, useRef } from 'react';
import { useProgress } from './useProgress';

function cleanTextForSpeech(text) {
  if (!text) return '';
  return String(text)
    .replace(/\([^)]*[А-Яа-яЁё][^)]*\)/g, '')
    .replace(/___+/g, ' ... ')
    .replace(/\[([^\]]+)\]/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

export function useSpeech() {
  const { progress } = useProgress();
  const [voices, setVoices] = useState([]);
  const [speakingText, setSpeakingText] = useState(null);
  const utteranceRef = useRef(null);

  const isSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  useEffect(() => {
    if (!isSupported) return;
    const loadVoices = () => {
      const list = window.speechSynthesis.getVoices();
      if (list && list.length > 0) setVoices(list);
    };
    loadVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', loadVoices);
    };
  }, [isSupported]);

  const germanVoice =
    voices.find((v) => v.lang === 'de-DE' && /google|microsoft|anna|katja|hedda|stefan/i.test(v.name)) ||
    voices.find((v) => v.lang === 'de-DE') ||
    voices.find((v) => v.lang?.toLowerCase().startsWith('de')) ||
    null;

  const stop = useCallback(() => {
    if (!isSupported) return;
    window.speechSynthesis.cancel();
    setSpeakingText(null);
  }, [isSupported]);

  const speak = useCallback(
    (rawText, options = {}) => {
      if (!isSupported) return;
      const text = cleanTextForSpeech(rawText);
      if (!text) return;

      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'de-DE';
      if (germanVoice) utterance.voice = germanVoice;

      const defaultRate = progress?.settings?.speechRate || 0.95;
      utterance.rate = options.slow ? Math.max(0.65, defaultRate * 0.75) : options.rate || defaultRate;
      utterance.pitch = 1;

      utterance.onstart = () => setSpeakingText(rawText);
      utterance.onend = () => setSpeakingText(null);
      utterance.onerror = () => setSpeakingText(null);

      utteranceRef.current = utterance;
      window.speechSynthesis.speak(utterance);
    },
    [isSupported, germanVoice, progress?.settings?.speechRate]
  );

  return {
    speak,
    stop,
    speakingText,
    isSupported,
    voiceName: germanVoice?.name || (isSupported ? 'de-DE (системный)' : 'Не поддерживается')
  };
}
