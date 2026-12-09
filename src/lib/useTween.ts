import { useEffect, useRef, useState } from 'react';
import { easeInOut } from '../positions/board';

/**
 * A number that glides to `target` over `ms` (scaled by how far it has to
 * go), easing in and out. With `instant` it jumps straight there.
 */
export function useTween(target: number, ms: number, instant = false): number {
  const [value, setValue] = useState(target);
  const current = useRef(target);

  useEffect(() => {
    const from = current.current;
    if (instant || from === target) {
      current.current = target;
      setValue(target);
      return;
    }
    const duration = ms * Math.min(1, Math.abs(target - from));
    const start = performance.now();
    let id = 0;
    const tick = (now: number) => {
      const k = Math.min(1, (now - start) / duration);
      const v = from + (target - from) * easeInOut(k);
      current.current = v;
      setValue(v);
      if (k < 1) id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [target, ms, instant]);

  return value;
}
