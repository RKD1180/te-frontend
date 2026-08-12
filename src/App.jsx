import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Provider } from 'react-redux';
import { Toaster } from 'sonner';
import { store } from './app/store';
import { setCurrentUser, setToken } from './features/ui/uiSlice';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import ProtectedRoute from './components/ProtectedRoute';
import './index.css';

function AppRoutes() {
  const dispatch = useDispatch();
  const currentUser = useSelector((state) => state.ui.currentUser);

  useEffect(() => {
    const savedUser = localStorage.getItem('currentUser');
    const savedToken = localStorage.getItem('token');
    if (savedUser && savedToken && !currentUser) {
      try {
        dispatch(setCurrentUser(JSON.parse(savedUser)));
        dispatch(setToken(savedToken));
      } catch {
        localStorage.removeItem('currentUser');
        localStorage.removeItem('token');
      }
    }
  }, [dispatch, currentUser]);

  return (
    <Routes>
      <Route
        path="/login"
        element={currentUser ? <Navigate to="/" replace /> : <LoginPage />}
      />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <DashboardPage />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Provider store={store}>
        <AppRoutes />
        <Toaster position="top-right" richColors />
      </Provider>
    </BrowserRouter>
  );
}

export default App;
