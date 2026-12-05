import { useEffect, useRef, useState } from 'react';

const LANYARD_REST_BASE = 'https://api.lanyard.rest/v1/users';
const LANYARD_WS_URL = 'wss://api.lanyard.rest/socket';
const DCDN_PROFILE_BASE = 'https://dcdn.dstn.to/profile';

export function useLanyard(discordId) {
  const [data, setData] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [errorCode, setErrorCode] = useState(null);
  const [connectionState, setConnectionState] = useState('connecting');

  const wsRef = useRef(null);
  const heartbeatRef = useRef(null);
  const reconnectTimerRef = useRef(null);
  const retryCountRef = useRef(0);

  useEffect(() => {
    if (!discordId) return undefined;

    let cancelled = false;
    const controller = new AbortController();

    async function fetchInitial() {
      try {
        const res = await fetch(`${LANYARD_REST_BASE}/${discordId}`, {
          signal: controller.signal,
        });
        const json = await res.json().catch(() => null);
        if (!res.ok) {
          if (!cancelled) {
            setErrorCode(json?.error?.code || `http_${res.status}`);
            setError(json?.error?.message || `Lanyard REST returned HTTP ${res.status}`);
            setLoading(false);
          }
          return;
        }
        if (!cancelled && json?.success && json?.data) {
          setData(json.data);
          setError(null);
          setErrorCode(null);
          setLoading(false);
          setConnectionState((prev) => (prev === 'live' ? 'live' : 'rest'));
        }
      } catch (err) {
        if (!cancelled && err.name !== 'AbortError') {
          setError(err.message || 'Unable to load Discord presence');
          setLoading(false);
        }
      }
    }

    function clearTimers() {
      if (heartbeatRef.current) {
        clearInterval(heartbeatRef.current);
        heartbeatRef.current = null;
      }
      if (reconnectTimerRef.current) {
        clearTimeout(reconnectTimerRef.current);
        reconnectTimerRef.current = null;
      }
    }

    function connectWebSocket() {
      if (cancelled) return;

      clearTimers();
      try {
        const ws = new WebSocket(LANYARD_WS_URL);
        wsRef.current = ws;

        ws.onopen = () => {
          if (!cancelled) {
            retryCountRef.current = 0;
          }
        };

        ws.onmessage = (event) => {
          if (cancelled) return;
          try {
            const payload = JSON.parse(event.data);

            // Op 1: Hello -> send Op 2 subscribe + start heartbeat
            if (payload.op === 1 && payload.d?.heartbeat_interval) {
              const interval = payload.d.heartbeat_interval;
              if (ws.readyState === WebSocket.OPEN) {
                ws.send(
                  JSON.stringify({
                    op: 2,
                    d: { subscribe_to_id: discordId },
                  })
                );
              }
              if (heartbeatRef.current) clearInterval(heartbeatRef.current);
              heartbeatRef.current = setInterval(() => {
                if (ws.readyState === WebSocket.OPEN) {
                  ws.send(JSON.stringify({ op: 3 }));
                }
              }, interval);
            }

            // Op 0: INIT_STATE / PRESENCE_UPDATE
            if (
              payload.op === 0 &&
              (payload.t === 'INIT_STATE' || payload.t === 'PRESENCE_UPDATE') &&
              payload.d
            ) {
              setData(payload.d);
              setLoading(false);
              setError(null);
              setErrorCode(null);
              setConnectionState('live');
            }
          } catch {
            // Ignore malformed socket frames
          }
        };

        ws.onerror = () => {
          if (!cancelled) {
            setConnectionState((prev) => (prev === 'live' ? 'reconnecting' : prev));
          }
        };

        ws.onclose = () => {
          if (cancelled) return;
          if (heartbeatRef.current) {
            clearInterval(heartbeatRef.current);
            heartbeatRef.current = null;
          }
          setConnectionState('reconnecting');
          const delay = Math.min(1500 * Math.pow(1.6, retryCountRef.current), 15000);
          retryCountRef.current += 1;
          reconnectTimerRef.current = setTimeout(connectWebSocket, delay);
        };
      } catch {
        setConnectionState('reconnecting');
      }
    }

    async function fetchProfile() {
      try {
        const res = await fetch(`${DCDN_PROFILE_BASE}/${discordId}`, {
          signal: controller.signal,
        });
        if (!res.ok) return;
        const json = await res.json();
        if (!cancelled && json?.user) {
          setProfile(json);
        }
      } catch {
        // Fallback smoothly to Lanyard public_flags badges
      }
    }

    fetchInitial();
    fetchProfile();
    connectWebSocket();

    const profileRefreshTimer = setInterval(fetchProfile, 60000);

    return () => {
      cancelled = true;
      controller.abort();
      clearInterval(profileRefreshTimer);
      clearTimers();
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, [discordId]);

  return { data, profile, loading, error, errorCode, connectionState };
}
