import {useEffect} from 'react';


import { usersApi } from '@/services/api/users';

const HEARTBEAT_INTERVAL_MS = 25_000;

export const useHeartbeat = (userId: string | undefined) => {
    useEffect(() => {
        if (!userId) return;
        let inFLight = false;

        const sendHeartbeat = async () => {
            if (inFLight || document.visibilityState !== 'visible' || !navigator.onLine) return;
            inFLight = true;
            try {
                await usersApi.sendHeartbeat();
            } catch (e) {
                console.error('Failed to send heartbeat', e);
            } finally {
                inFLight = false;
            }
        };
        const heartbeat = () => { void sendHeartbeat(); };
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

}