import { useEffect, useMemo, useRef, useState } from 'react';

const LANYARD_REST_BASE = 'https://api.lanyard.rest/v1/users';
const LANYARD_WS_URL = 'wss://api.lanyard.rest/socket';
const DCDN_PROFILE_BASE = 'https://dcdn.dstn.to/profile';

function buildInitialMap(ids) {
  const map = {};
  ids.forEach((id) => {
    map[id] = {
      data: null,
      profile: null,
      loading: true,
      error: null,
      errorCode: null,
    };
  });
  return map;
}

export function useLanyard(discordIds) {
  const idsKey = Array.isArray(discordIds) ? discordIds.join(',') : String(discordIds || '');
  const ids = useMemo(
    () =>
      idsKey
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    [idsKey]
  );

  const [byId, setById] = useState(() => buildInitialMap(ids));
  const [connectionState, setConnectionState] = useState('connecting');

  const wsRef = useRef(null);
  const heartbeatRef = useRef(null);
  const reconnectTimerRef = useRef(null);
  const retryCountRef = useRef(0);

  useEffect(() => {
    if (!ids.length) return undefined;

    let cancelled = false;
    const controller = new AbortController();
    setById(buildInitialMap(ids));

    async function fetchInitialForId(id) {
      try {
        const res = await fetch(`${LANYARD_REST_BASE}/${id}`, {
          signal: controller.signal,
        });
        const json = await res.json().catch(() => null);
        if (!res.ok) {
          if (!cancelled) {
            setById((prev) => ({
              ...prev,
              [id]: {
                ...prev[id],
                loading: false,
                errorCode: json?.error?.code || `http_${res.status}`,
                error: json?.error?.message || `Lanyard REST returned HTTP ${res.status}`,
              },
            }));
          }
          return;
        }
        if (!cancelled && json?.success && json?.data) {
          setById((prev) => ({
            ...prev,
            [id]: {
              ...prev[id],
              data: json.data,
              loading: false,
              error: null,
              errorCode: null,
            },
          }));
          setConnectionState((prev) => (prev === 'live' ? 'live' : 'rest'));
        }
      } catch (err) {
        if (!cancelled && err.name !== 'AbortError') {
          setById((prev) => ({
            ...prev,
            [id]: {
              ...prev[id],
              loading: false,
              error: err.message || 'Unable to load Discord presence',
            },
          }));
        }
      }
    }

    async function fetchProfileForId(id) {
      try {
        const res = await fetch(`${DCDN_PROFILE_BASE}/${id}`, {
          signal: controller.signal,
        });
        if (!res.ok) return;
        const json = await res.json();
        if (!cancelled && json?.user) {
          setById((prev) => ({
            ...prev,
            [id]: {
              ...prev[id],
              profile: json,
            },
          }));
        }
      } catch {
        // Fallback smoothly to Lanyard public_flags badges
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

            // Op 1: Hello -> subscribe to all configured IDs + start heartbeat
            if (payload.op === 1 && payload.d?.heartbeat_interval) {
              const interval = payload.d.heartbeat_interval;
              if (ws.readyState === WebSocket.OPEN) {
                ws.send(
                  JSON.stringify({
                    op: 2,
                    d: ids.length === 1 ? { subscribe_to_id: ids[0] } : { subscribe_to_ids: ids },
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

            // Op 0: INIT_STATE (single or map keyed by userId) / PRESENCE_UPDATE
            if (payload.op === 0 && payload.d) {
              if (payload.t === 'INIT_STATE') {
                setById((prev) => {
                  const next = { ...prev };
                  if (ids.length === 1 && payload.d.discord_user) {
                    const id = ids[0];
                    next[id] = {
                      ...next[id],
                      data: payload.d,
                      loading: false,
                      error: null,
                      errorCode: null,
                    };
                  } else {
                    ids.forEach((id) => {
                      if (payload.d[id]) {
                        next[id] = {
                          ...next[id],
                          data: payload.d[id],
                          loading: false,
                          error: null,
                          errorCode: null,
                        };
                      }
                    });
                  }
                  return next;
                });
                setConnectionState('live');
              } else if (payload.t === 'PRESENCE_UPDATE') {
                const targetId = payload.d.user_id || payload.d.discord_user?.id;
                if (targetId && ids.includes(targetId)) {
                  setById((prev) => ({
                    ...prev,
                    [targetId]: {
                      ...prev[targetId],
                      data: payload.d,
                      loading: false,
                      error: null,
                      errorCode: null,
                    },
                  }));
                  setConnectionState('live');
                }
              }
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

    ids.forEach((id) => {
      fetchInitialForId(id);
      fetchProfileForId(id);
    });
    connectWebSocket();

    const profileRefreshTimer = setInterval(() => {
      ids.forEach((id) => fetchProfileForId(id));
    }, 60000);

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
  }, [ids]);

  return { byId, connectionState };
}
