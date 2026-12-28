import { useCallback, useEffect, useRef, useState } from 'react';

// Microphone recording for answer playback. Audio stays in memory as blob
// URLs (never uploaded, gone on reload); all URLs are revoked on unmount.

export type Recorder = {
  supported: boolean;
  /** 'idle' until the first start; 'denied' when the mic was refused or is missing. */
  status: 'idle' | 'ready' | 'recording' | 'denied';
  /** Ask for the mic once (call from a click). Resolves true when recording is possible. */
  prepare: () => Promise<boolean>;
  start: () => void;
  /** Stop and resolve the clip's URL (null when nothing was recorded). */
  stop: () => Promise<string | null>;
};

function supportedNow(): boolean {
  return typeof window !== 'undefined' && typeof window.MediaRecorder !== 'undefined' && !!navigator.mediaDevices?.getUserMedia;
}

export function useRecorder(): Recorder {
  const [status, setStatus] = useState<Recorder['status']>('idle');
  const streamRef = useRef<MediaStream | null>(null);
  const recRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const urlsRef = useRef<string[]>([]);
  const supported = supportedNow();

  const prepare = useCallback(async () => {
    if (!supported) {
      setStatus('denied');
      return false;
    }
    if (streamRef.current) return true;
    try {
      streamRef.current = await navigator.mediaDevices.getUserMedia({ audio: true });
      setStatus('ready');
      return true;
    } catch {
      setStatus('denied');
      return false;
    }
  }, [supported]);

  const start = useCallback(() => {
    const stream = streamRef.current;
    if (!stream || recRef.current?.state === 'recording') return;
    try {
      const rec = new MediaRecorder(stream);
      chunksRef.current = [];
      rec.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      rec.start();
      recRef.current = rec;
      setStatus('recording');
    } catch {
      setStatus('denied');
    }
  }, []);

  const stop = useCallback(
    () =>
      new Promise<string | null>((resolve) => {
        const rec = recRef.current;
        if (!rec || rec.state !== 'recording') {
          resolve(null);
          return;
        }
        rec.onstop = () => {
          recRef.current = null;
          setStatus('ready');
          if (!chunksRef.current.length) {
            resolve(null);
            return;
          }
          const url = URL.createObjectURL(new Blob(chunksRef.current, { type: rec.mimeType || 'audio/webm' }));
          urlsRef.current.push(url);
          resolve(url);
        };
        rec.stop();
      }),
    [],
  );

  useEffect(
    () => () => {
      try {
        if (recRef.current?.state === 'recording') recRef.current.stop();
      } catch {
        /* ignore */
      }
      streamRef.current?.getTracks().forEach((t) => t.stop());
      urlsRef.current.forEach((u) => URL.revokeObjectURL(u));
    },
    [],
  );

  return { supported, status, prepare, start, stop };
}
