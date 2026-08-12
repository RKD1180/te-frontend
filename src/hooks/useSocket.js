import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { useDispatch } from 'react-redux';
import { dropsApi } from '../features/drops/dropsApi';

const SOCKET_URL = import.meta.env.VITE_WS_URL || 'http://localhost:3001';

let socket = null;

export const useSocket = () => {
  const socketRef = useRef(null);
  const dispatch = useDispatch();

  useEffect(() => {
    if (!socket) {
      socket = io(SOCKET_URL, {
        autoConnect: true,
        reconnection: true,
        reconnectionDelay: 1000,
        reconnectionAttempts: 5,
      });
    }

    socketRef.current = socket;

    const handleConnect = () => {
      console.log('Socket connected:', socket.id);
    };

    const handleDisconnect = () => {
      console.log('Socket disconnected');
    };

    const handleStockUpdated = () => {
      dispatch(dropsApi.util.invalidateTags(['Drop']));
    };

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('stock-updated', handleStockUpdated);

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off('stock-updated', handleStockUpdated);
    };
  }, [dispatch]);

  return { socket: socketRef.current };
};
