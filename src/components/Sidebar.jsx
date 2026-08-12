import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { usePurchaseMutation } from '../features/purchases/purchasesApi';
import { useCancelReservationMutation } from '../features/reservations/reservationsApi';
import { dropsApi } from '../features/drops/dropsApi';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Loader2, Clock, CheckCircle, X, ShoppingBag, History } from 'lucide-react';
import { toast } from 'sonner';

export default function Sidebar({ reservations, setReservations }) {
  const dispatch = useDispatch();
  const currentUser = useSelector((state) => state.ui.currentUser);
  const [purchase, { isLoading: isPurchasing }] = usePurchaseMutation();
  const [cancelReservation, { isLoading: isCancelling }] = useCancelReservationMutation();
  const [activeTab, setActiveTab] = useState('reservations');

  const handlePurchase = async (reservation) => {
    try {
      const response = await purchase({
        reservationId: reservation.id,
        userId: currentUser.id,
      }).unwrap();

      if (!response.success) {
        toast.error(response.message);
        return;
      }

      setReservations((prev) => prev.filter((r) => r.id !== reservation.id));
      dispatch(dropsApi.util.invalidateTags(['Drop']));
      toast.success(response.message);
    } catch (error) {
      const message = error?.data?.message || 'Failed to purchase';
      toast.error(message);
    }
  };

  const handleCancel = async (reservation) => {
    try {
      const response = await cancelReservation(reservation.id).unwrap();

      if (!response.success) {
        toast.error(response.message);
        return;
      }

      setReservations((prev) => prev.filter((r) => r.id !== reservation.id));
      dispatch(dropsApi.util.invalidateTags(['Drop']));
      toast.success('Reservation cancelled');
    } catch (error) {
      const message = error?.data?.message || 'Failed to cancel';
      toast.error(message);
    }
  };

  return (
    <div className="w-80 border-l bg-card h-screen sticky top-0 overflow-y-auto">
      <div className="p-4 border-b">
        <h2 className="text-lg font-semibold">My Activity</h2>
      </div>

      {/* Tabs */}
      <div className="flex border-b">
        <button
          className={`flex-1 py-2 text-sm font-medium ${
            activeTab === 'reservations'
              ? 'border-b-2 border-primary text-primary'
              : 'text-muted-foreground'
          }`}
          onClick={() => setActiveTab('reservations')}
        >
          <Clock className="inline h-4 w-4 mr-1" />
          Active ({reservations.length})
        </button>
      </div>

      {/* Active Reservations */}
      {activeTab === 'reservations' && (
        <div className="p-4 space-y-3">
          {reservations.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">
              No active reservations
            </p>
          ) : (
            reservations.map((reservation) => (
              <ReservationItem
                key={reservation.id}
                reservation={reservation}
                onPurchase={() => handlePurchase(reservation)}
                onCancel={() => handleCancel(reservation)}
                isPurchasing={isPurchasing}
                isCancelling={isCancelling}
                setReservations={setReservations}
                dispatch={dispatch}
              />
            ))
          )}
        </div>
      )}
    </div>
  );
}

function ReservationItem({ reservation, onPurchase, onCancel, isPurchasing, isCancelling, setReservations, dispatch }) {
  const [timeLeft, setTimeLeft] = useState(0);

  useEffect(() => {
    const updateTimer = () => {
      const expiresAt = new Date(reservation.expires_at).getTime();
      const now = Date.now();
      const remaining = Math.max(0, Math.floor((expiresAt - now) / 1000));
      setTimeLeft(remaining);

      if (remaining === 0) {
        setReservations((prev) => prev.filter((r) => r.id !== reservation.id));
        dispatch(dropsApi.util.invalidateTags(['Drop']));
        toast.error(`${reservation.dropName || 'Item'} reservation expired`);
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);

    return () => clearInterval(interval);
  }, [reservation, setReservations, dispatch]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <Card className="overflow-hidden">
      <CardContent className="p-3">
        <div className="space-y-2">
          <div className="flex justify-between items-start">
            <p className="text-sm font-medium line-clamp-2">
              {reservation.dropName || 'Sneaker Drop'}
            </p>
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6"
              onClick={onCancel}
              disabled={isCancelling}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          <div className="flex items-center gap-2 text-sm">
            <Clock className="h-4 w-4 text-orange-500" />
            <span className={timeLeft < 15 ? 'text-red-500 font-medium' : 'text-orange-600'}>
              {formatTime(timeLeft)}
            </span>
          </div>

          <Button
            size="sm"
            className="w-full"
            onClick={onPurchase}
            disabled={isPurchasing}
          >
            {isPurchasing ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                <CheckCircle className="h-4 w-4 mr-1" />
                Buy Now
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
