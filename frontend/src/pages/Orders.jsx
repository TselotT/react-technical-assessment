import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getOrders } from '../services/api';
import Navbar from '../components/Navbar';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardFooter, CardHeader } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Separator } from '../components/ui/separator';
import { Package, Truck, CheckCircle2, Clock, ChevronRight, X } from 'lucide-react';
import { formatCurrency } from '../lib/utils';

const getStatusConfig = (status) => {
  switch (status) {
    case 'delivered':
      return {
        label: 'Delivered',
        variant: 'default',
        icon: CheckCircle2,
        color: 'text-green-600 dark:text-green-400',
      };
    case 'shipped':
      return {
        label: 'Shipped',
        variant: 'secondary',
        icon: Truck,
        color: 'text-blue-600 dark:text-blue-400',
      };
    case 'processing':
      return {
        label: 'Processing',
        variant: 'outline',
        icon: Clock,
        color: 'text-yellow-600 dark:text-yellow-400',
      };
    case 'pending':
      return {
        label: 'Pending',
        variant: 'outline',
        icon: Clock,
        color: 'text-yellow-600 dark:text-yellow-400',
      };
    case 'cancelled':
      return {
        label: 'Cancelled',
        variant: 'destructive',
        icon: X,
        color: 'text-destructive',
      };
    default:
      return {
        label: 'Unknown',
        variant: 'outline',
        icon: Package,
        color: 'text-muted-foreground',
      };
  }
};

const Orders = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    const fetchOrders = async () => {
      try {
        setLoading(true);
        setError('');
        const response = await getOrders();
        setOrders(response.data.data || []);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load orders. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [isAuthenticated, navigate]);

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex items-center justify-center py-12">
            <div className="text-muted-foreground">Loading orders...</div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="rounded-md bg-destructive/10 p-4 text-destructive mb-4">{error}</div>
          <Button variant="secondary" onClick={() => navigate('/products')}>
            Back to Products
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Navbar />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight">Order History</h1>
          <p className="mt-2 text-muted-foreground">Track and manage your orders</p>
        </div>

        {orders.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-16">
              <Package className="h-16 w-16 text-muted-foreground" />
              <h3 className="mt-4 text-lg font-semibold">No orders yet</h3>
              <p className="mt-2 text-center text-muted-foreground">
                Start shopping to see your order history here
              </p>
              <Button className="mt-6" asChild>
                <Link to="/products">Browse Products</Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => {
              const statusConfig = getStatusConfig(order.status);
              const StatusIcon = statusConfig.icon;

              return (
                <Card key={order.id}>
                  <CardHeader>
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold">Order {order.id}</h3>
                          <Badge variant={statusConfig.variant} className="gap-1">
                            <StatusIcon className="h-3 w-3" />
                            {statusConfig.label}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Placed on {formatDate(order.createdAt)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-muted-foreground">Total</p>
                        <p className="text-2xl font-bold">{formatCurrency(order.total)}</p>
                      </div>
                    </div>
                  </CardHeader>

                  <Separator />

                  <CardContent className="pt-6">
                    {order.trackingNumber && (
                      <div className="mb-4 rounded-lg border border-border bg-muted/30 p-3">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium">Tracking Number</p>
                            <p className="font-mono text-sm text-muted-foreground">
                              {order.trackingNumber}
                            </p>
                          </div>
                          <Button variant="outline" size="sm">
                            Track Package
                          </Button>
                        </div>
                      </div>
                    )}

                    <div className="space-y-4">
                      {order.items?.map((item, index) => (
                        <div key={item.productId || index}>
                          {index > 0 && <Separator className="my-4" />}
                          <div className="flex gap-4">
                            <div className="h-20 w-20 flex-shrink-0 overflow-hidden rounded-lg border border-border bg-muted">
                              {item.images && item.images.length > 0 ? (
                                <img
                                  src={item.images[0]}
                                  alt={item.name}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <div className="flex h-full w-full items-center justify-center text-muted-foreground text-xs">
                                  No Image
                                </div>
                              )}
                            </div>
                            <div className="flex flex-1 flex-col justify-between">
                              <div>
                                <Link
                                  to={`/products/${item.productId}`}
                                  className="font-medium hover:underline"
                                >
                                  {item.name}
                                </Link>
                                <p className="mt-1 text-sm text-muted-foreground">
                                  Quantity: {item.quantity}
                                </p>
                              </div>
                              <p className="font-semibold">
                                {formatCurrency(item.price * item.quantity)}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>

                  <CardFooter className="flex flex-col gap-2 sm:flex-row">
                    <Button variant="outline" className="w-full sm:w-auto bg-transparent" asChild>
                      <Link to={`/thank-you`} state={{ order }}>
                        View Details <ChevronRight className="ml-2 h-4 w-4" />
                      </Link>
                    </Button>
                    {order.status === 'delivered' && order.items && order.items.length > 0 && (
                      <Button variant="outline" className="w-full sm:w-auto bg-transparent" asChild>
                        <Link to={`/products/${order.items[0].productId}`}>
                          Write Review
                        </Link>
                      </Button>
                    )}
                    {(order.status === 'pending' || order.status === 'processing') && (
                      <Button variant="outline" className="w-full sm:w-auto bg-transparent" disabled>
                        Cancel Order
                      </Button>
                    )}
                  </CardFooter>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Orders;

