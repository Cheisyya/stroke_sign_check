import { useEffect, useRef } from "react";

/** Memanggil callback di setiap frame layar selama `active` bernilai true. */
export function useAnimationLoop(callback: (now: number) => void, active: boolean) {
  const callbackRef = useRef(callback);

  useEffect(() => {
    callbackRef.current = callback;
  });

  useEffect(() => {
    if (!active) return;

    let frameId = 0;
    const tick = (now: number) => {
      callbackRef.current(now);
      frameId = requestAnimationFrame(tick);
    };
    frameId = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(frameId);
  }, [active]);
}
