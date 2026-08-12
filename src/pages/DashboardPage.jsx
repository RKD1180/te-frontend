import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { useGetDropsQuery } from '../features/drops/dropsApi';
import { useGetActiveReservationsQuery } from '../features/reservations/reservationsApi';
import { useSocket } from '../hooks/useSocket';
import { setCurrentUser, setToken } from '../features/ui/uiSlice';
import DropCard from '../components/DropCard';
import Sidebar from '../components/Sidebar';
import CreateDropModal from '../components/CreateDropModal';
import { Button } from '../components/ui/button';
import { Loader2, LogOut, Plus } from 'lucide-react';

export default function DashboardPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const currentUser = useSelector((state) => state.ui.currentUser);
  const { data: drops, isLoading, error } = useGetDropsQuery();
  const { data: activeReservations } = useGetActiveReservationsQuery(currentUser?.id);
  const [reservations, setReservations] = useState([]);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  useSocket();

  useEffect(() => {
    if (activeReservations && activeReservations.length > 0) {
      setReservations(activeReservations);
    }
  }, [activeReservations]);

  const handleLogout = () => {
    dispatch(setCurrentUser(null));
    dispatch(setToken(null));
    navigate('/login');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-destructive mb-4">
            {error?.data?.message || 'Failed to load drops'}
          </p>
          <Button onClick={handleLogout}>Logout</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex">
      {/* Main Content */}
      <div className="flex-1 p-8">
        <div className="max-w-5xl mx-auto">
          <header className="mb-8 flex justify-between items-center">
            <div>
              <h1 className="text-4xl font-bold">Sneaker Drop</h1>
              <p className="text-muted-foreground mt-2">
                Limited edition sneakers - grab them before they're gone!
              </p>
            </div>
            <div className="flex items-center gap-4">
              <Button onClick={() => setIsCreateModalOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                New Drop
              </Button>
              <span className="text-sm text-muted-foreground">
                Welcome, <span className="font-medium text-foreground">{currentUser?.username}</span>
              </span>
              <Button variant="outline" size="sm" onClick={handleLogout}>
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </Button>
            </div>
          </header>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {drops?.map((drop) => (
              <DropCard key={drop.id} drop={drop} setReservations={setReservations} />
            ))}
          </div>
        </div>
      </div>

      {/* Right Sidebar */}
      <Sidebar reservations={reservations} setReservations={setReservations} />

      {/* Create Drop Modal */}
      <CreateDropModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
      />
    </div>
  );
}
