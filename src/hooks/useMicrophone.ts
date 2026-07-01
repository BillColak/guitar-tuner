import { useCallback, useRef, useState } from 'react';

export type MicStatus = 'idle' | 'requesting' | 'active' | 'denied' | 'unsupported';

export interface Microphone {
  status: MicStatus;
  analyser: AnalyserNode | null;
  start: () => Promise<void>;
  stop: () => void;
}

export function useMicrophone(): Microphone {
  const [status, setStatus] = useState<MicStatus>('idle');
  const [analyser, setAnalyser] = useState<AnalyserNode | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const start = useCallback(async () => {
    if (!navigator.mediaDevices?.getUserMedia || typeof AudioContext === 'undefined') {
      setStatus('unsupported');
      return;
    }
    setStatus('requesting');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });
      streamRef.current = stream;
      const ctx = new AudioContext();
      ctxRef.current = ctx;
      await ctx.resume();
      const source = ctx.createMediaStreamSource(stream);
      const node = ctx.createAnalyser();
      node.fftSize = 4096; // long enough window to resolve low E (82 Hz) reliably
      source.connect(node);
      setAnalyser(node);
      setStatus('active');
    } catch {
      setStatus('denied');
    }
  }, []);

  const stop = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    void ctxRef.current?.close();
    streamRef.current = null;
    ctxRef.current = null;
    setAnalyser(null);
    setStatus('idle');
  }, []);

  return { status, analyser, start, stop };
}
