import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useCreateDropMutation } from '../features/drops/dropsApi';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Loader2, X, Plus } from 'lucide-react';
import { toast } from 'sonner';

export default function CreateDropModal({ isOpen, onClose }) {
  const dispatch = useDispatch();
  const [createDrop, { isLoading }] = useCreateDropMutation();

  const [formData, setFormData] = useState({
    name: '',
    price: '',
    total_stock: '',
    starts_at: '',
    ends_at: '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name || !formData.price || !formData.total_stock || !formData.starts_at) {
      toast.error('Please fill in all required fields');
      return;
    }

    if (parseFloat(formData.price) <= 0 || parseInt(formData.total_stock) <= 0) {
      toast.error('Price and stock must be positive numbers');
      return;
    }

    try {
      const response = await createDrop({
        name: formData.name,
        price: parseFloat(formData.price),
        total_stock: parseInt(formData.total_stock),
        starts_at: new Date(formData.starts_at).toISOString(),
        ends_at: formData.ends_at ? new Date(formData.ends_at).toISOString() : null,
      }).unwrap();

      if (!response.success) {
        toast.error(response.message);
        return;
      }

      toast.success(response.message);
      setFormData({ name: '', price: '', total_stock: '', starts_at: '', ends_at: '' });
      onClose();
    } catch (error) {
      const message = error?.data?.message || 'Failed to create drop';
      toast.error(message);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />

      {/* Modal */}
      <Card className="relative w-full max-w-md mx-4">
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>Create New Drop</CardTitle>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-sm font-medium">
                Drop Name <span className="text-destructive">*</span>
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="w-full border rounded-md px-3 py-2 mt-1 text-sm"
                placeholder="e.g., Air Jordan 1 Retro High OG"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">
                  Price ($) <span className="text-destructive">*</span>
                </label>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  className="w-full border rounded-md px-3 py-2 mt-1 text-sm"
                  placeholder="180.00"
                  min="0.01"
                  step="0.01"
                />
              </div>
              <div>
                <label className="text-sm font-medium">
                  Stock <span className="text-destructive">*</span>
                </label>
                <input
                  type="number"
                  name="total_stock"
                  value={formData.total_stock}
                  onChange={handleChange}
                  className="w-full border rounded-md px-3 py-2 mt-1 text-sm"
                  placeholder="100"
                  min="1"
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium">
                Start Time <span className="text-destructive">*</span>
              </label>
              <input
                type="datetime-local"
                name="starts_at"
                value={formData.starts_at}
                onChange={handleChange}
                className="w-full border rounded-md px-3 py-2 mt-1 text-sm"
              />
            </div>

            <div>
              <label className="text-sm font-medium">
                End Time <span className="text-muted-foreground">(optional)</span>
              </label>
              <input
                type="datetime-local"
                name="ends_at"
                value={formData.ends_at}
                onChange={handleChange}
                className="w-full border rounded-md px-3 py-2 mt-1 text-sm"
              />
            </div>

            <div className="flex gap-3 pt-2">
              <Button type="button" variant="outline" className="flex-1" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" className="flex-1" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating...
                  </>
                ) : (
                  <>
                    <Plus className="mr-2 h-4 w-4" />
                    Create Drop
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
