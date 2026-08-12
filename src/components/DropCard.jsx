import { useSelector, useDispatch } from 'react-redux';
import { useReserveMutation } from '../features/reservations/reservationsApi';
import { dropsApi } from '../features/drops/dropsApi';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function DropCard({ drop, setReservations }) {
  const dispatch = useDispatch();
  const currentUser = useSelector((state) => state.ui.currentUser);
  const [reserve, { isLoading: isReserving }] = useReserveMutation();

  const stockColor =
    drop.available_stock > 10
      ? 'bg-green-500'
      : drop.available_stock > 0
      ? 'bg-yellow-500'
      : 'bg-red-500';

  const handleReserve = async () => {
    try {
      const response = await reserve({
        dropId: drop.id,
        userId: currentUser.id,
      }).unwrap();

      if (!response.success) {
        toast.error(response.message);
        return;
      }

      // Add reservation to sidebar
      setReservations((prev) => [
        ...prev,
        {
          ...response.data.reservation,
          dropName: drop.name,
          dropPrice: drop.price,
        },
      ]);

      // Immediately invalidate cache to refresh stock
      dispatch(dropsApi.util.invalidateTags(['Drop']));

      toast.success(response.message);
    } catch (error) {
      const message = error?.data?.message || 'Failed to reserve';
      toast.error(message);
    }
  };

  return (
    <Card className="overflow-hidden">
      <CardHeader>
        <div className="flex justify-between items-start">
          <CardTitle className="text-xl">{drop.name}</CardTitle>
          <Badge className={stockColor}>
            {drop.available_stock} left
          </Badge>
        </div>
        <p className="text-2xl font-bold">${drop.price}</p>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="text-sm text-muted-foreground">
            Total Stock: {drop.total_stock}
          </div>

          {drop.recent_purchases && drop.recent_purchases.length > 0 && (
            <div>
              <p className="text-sm font-medium mb-2">Recent Buyers:</p>
              <ul className="text-sm text-muted-foreground space-y-1">
                {drop.recent_purchases.map((purchase, idx) => (
                  <li key={idx}>
                    {purchase.user?.username} •{' '}
                    {new Date(purchase.purchased_at).toLocaleTimeString()}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <Button
            className="w-full"
            disabled={drop.available_stock === 0 || isReserving}
            onClick={handleReserve}
          >
            {isReserving ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Reserving...
              </>
            ) : drop.available_stock === 0 ? (
              'Sold Out'
            ) : (
              'Reserve'
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
