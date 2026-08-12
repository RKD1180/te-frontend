import { useEffect } from 'react';
import { io } from 'socket.io-client';
import { useDispatch } from 'react-redux';
import { dropsApi } from '../features/drops/dropsApi';

const SOCKET_URL = import.meta.env.VITE_WS_URL || 'http://localhost:3001';

// Singleton socket - persists across renders
let socket = null;
let listenerCount = 0;

const getSocket = (dispatch) => {
  if (!socket) {
    socket = io(SOCKET_URL, {
      autoConnect: true,
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 10,
    });
  }

  // Only add listener once
  if (listenerCount === 0) {
    socket.on('stock-updated', (data) => {
      dispatch(dropsApi.util.invalidateTags(['Drop']));
    });
    socket.on('reservation-expired', (data) => {
      dispatch(dropsApi.util.invalidateTags(['Drop']));
    });
    socket.on('purchase-completed', (data) => {
      dispatch(dropsApi.util.invalidateTags(['Drop']));
    });
    listenerCount++;
  }

  return socket;
};

export const useSocket = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    const s = getSocket(dispatch);

    return () => {
      // Don't disconnect - keep socket alive for other components
    };
  }, [dispatch]);

  return { socket };
};
