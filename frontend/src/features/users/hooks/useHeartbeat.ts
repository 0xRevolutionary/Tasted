import { useEffect } from 'react';

import { usersApi } from '@/services/api/users';

const HEARTBEAT_INTERVAL_MS = 25_000;

export const useHeartbeat = (userId: string | undefined) => {
  useEffect(() => {
    if (!userId) return;
    let inFlight = false;

    const sendHeartbeat = async () => {
      if (inFlight || document.visibilityState !== 'visible' || !navigator.onLine) return;
      inFlight = true;
      try {
        await usersApi.sendHeartbeat();
      } catch {
        // Presence is best effort; a failed tick is retried on the next interval.
      } finally {
        inFlight = false;
      }
    };
    const heartbeat = () => {
      void sendHeartbeat();
    };
    heartbeat();
    const intervalId = window.setInterval(heartbeat, HEARTBEAT_INTERVAL_MS);

    document.addEventListener('visibilitychange', heartbeat);
    window.addEventListener('online', heartbeat);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', heartbeat);
      window.removeEventListener('online', heartbeat);
    };
  }, [userId]);
};
