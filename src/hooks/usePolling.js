import { useEffect, useRef } from 'react';

/**
 * Polling hook with:
 * - cleanup on unmount
 * - pause when browser tab is hidden (visibilitychange)
 * - exponential backoff on repeated failures
 */
export function usePolling(callback, { intervalMs = 2000, maxBackoffMs = 15000 } = {}) {
  const savedCallback = useRef(callback);
  const failureCountRef = useRef(0);

  useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  useEffect(() => {
    let timerId = null;
    let cancelled = false;

    const scheduleNext = (delay) => {
      if (cancelled || document.hidden) return;
      clearTimeout(timerId);
      timerId = setTimeout(runTick, delay);
    };

    const runTick = async () => {
      if (cancelled || document.hidden) return;
      try {
        const ok = await savedCallback.current();
        if (ok === false) {
          failureCountRef.current += 1;
        } else {
          failureCountRef.current = 0;
        }
      } catch {
        failureCountRef.current += 1;
      }

      if (cancelled || document.hidden) return;

      const delay =
        failureCountRef.current >= 2
          ? Math.min(intervalMs * Math.pow(2, failureCountRef.current - 1), maxBackoffMs)
          : intervalMs;

      scheduleNext(delay);
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        clearTimeout(timerId);
      } else {
        runTick();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    runTick();

    return () => {
      cancelled = true;
      clearTimeout(timerId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [intervalMs, maxBackoffMs]);
}
