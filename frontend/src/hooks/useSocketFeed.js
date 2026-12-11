import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { API_URL } from '../api.js';

export function useSocketFeed({ token, enabled = true, limit = 50 }) {
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState(enabled ? 'connecting' : 'demo');

  useEffect(() => {
    if (!enabled || !token) return undefined;
    const socket = io(API_URL, { auth: { token } });
    const add = (event) => {
      const item = event.transaction;
      if (!item?._id) return;
      setItems((current) => [item, ...current.filter((entry) => entry._id !== item._id)].slice(0, limit));
    };
    socket.on('connect', () => setStatus('live'));
    socket.on('transaction:new', add);
    socket.on('connect_error', () => setStatus('offline'));
    socket.on('disconnect', () => setStatus('offline'));
    return () => socket.disconnect();
  }, [enabled, limit, token]);

  return { items, setItems, status, setStatus };
}
