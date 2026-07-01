import { useEffect, useRef, useState } from 'react';
import { PitchDetector } from 'pitchy';

const CLARITY_THRESHOLD = 0.9;
const SMOOTHING = 0.15; // EMA factor: higher = snappier, lower = smoother

export interface PitchReading {
  frequency: number | null;
  clarity: number;
}

export function usePitchDetection(analyser: AnalyserNode | null): PitchReading {
  const [reading, setReading] = useState<PitchReading>({ frequency: null, clarity: 0 });
  const smoothed = useRef<number | null>(null);

  useEffect(() => {
    if (!analyser) {
      smoothed.current = null;
      setReading({ frequency: null, clarity: 0 });
      return;
    }

    const detector = PitchDetector.forFloat32Array(analyser.fftSize);
    const input = new Float32Array(detector.inputLength);
    const sampleRate = analyser.context.sampleRate;
    let raf = 0;

    const tick = () => {
      analyser.getFloatTimeDomainData(input);
      const [pitch, clarity] = detector.findPitch(input, sampleRate);

      if (clarity >= CLARITY_THRESHOLD && pitch > 0) {
        smoothed.current =
          smoothed.current == null
            ? pitch
            : smoothed.current + SMOOTHING * (pitch - smoothed.current);
        setReading({ frequency: smoothed.current, clarity });
      } else {
        smoothed.current = null;
        setReading({ frequency: null, clarity });
      }
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [analyser]);

  return reading;
}
