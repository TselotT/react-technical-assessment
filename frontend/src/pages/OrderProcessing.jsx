import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { createOrder } from '../services/api';
import Navbar from '../components/Navbar';
import { Card, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Loader2 } from 'lucide-react';

const OrderProcessing = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { cartItems, clearCart } = useCart();
  const [progress, setProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState(0);
  const [error, setError] = useState('');

  const steps = [
    'Validating order...',
    'Processing payment...',
    'Creating order...',
    'Finalizing...',
  ];

  useEffect(() => {
    // Check if we have the required data from checkout
    if (!location.state) {
      navigate('/checkout');
      return;
    }

    const { paymentMethod, shippingAddress, shippingMethod, cardDetails } = location.state;

    // Validate cart
    if (!cartItems || cartItems.length === 0) {
      navigate('/cart');
      return;
    }

    // Simulate progress animation
    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(progressInterval);
          return 100;
        }
        return prev + 2;
      });
    }, 50);

    // Update step messages
    const stepInterval = setInterval(() => {
      setCurrentStep((prev) => {
        if (prev >= steps.length - 1) {
          clearInterval(stepInterval);
          return steps.length - 1;
        }
        return prev + 1;
      });
    }, 800);

    // Create order after a short delay
    const createOrderAsync = async () => {
      try {
        // Wait a bit for the animation
        await new Promise((resolve) => setTimeout(resolve, 2000));

        // Prepare order items
        const items = cartItems.map((item) => ({
          productId: item.id,
          quantity: item.quantity,
        }));

        // Create order
        const response = await createOrder({
          items,
          shippingAddress,
          paymentMethod: paymentMethod || 'credit_card',
        });

        // Clear cart
        clearCart();

        // Navigate to thank you page with order data
        navigate('/thank-you', {
          state: {
            order: response.data.data,
          },
          replace: true,
        });
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to create order. Please try again.');
        clearInterval(progressInterval);
        clearInterval(stepInterval);
        setProgress(100);
      }
    };

    createOrderAsync();

    return () => {
      clearInterval(progressInterval);
      clearInterval(stepInterval);
    };
  }, [location.state, cartItems, navigate, clearCart]);

  const handleRetry = () => {
    navigate('/checkout');
  };

  const handleBack = () => {
    navigate('/cart');
  };

  return (
    <div className="min-h-screen">
      <Navbar />

      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6 lg:px-8">
        <Card>
          <CardContent className="p-8">
            <div className="text-center">
              <Loader2 className="mx-auto h-12 w-12 animate-spin text-primary mb-6" />
              <h2 className="text-2xl font-bold mb-2">Processing Your Order</h2>
              <p className="text-muted-foreground mb-8">
                Please wait while we process your order...
              </p>

              {/* Progress Bar */}
              <div className="mb-8">
                <div className="w-full bg-muted rounded-full h-3 overflow-hidden">
                  <div
                    className="bg-primary h-full transition-all duration-300 ease-out rounded-full"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <p className="text-sm text-muted-foreground mt-2">{progress}%</p>
              </div>

              {/* Current Step */}
              <div className="mb-8">
                <p className="text-lg font-medium">{steps[currentStep]}</p>
              </div>

              {/* Error Message */}
              {error && (
                <div className="mb-6 rounded-md bg-destructive/10 p-4 text-destructive">
                  <p className="font-medium mb-2">Order Processing Failed</p>
                  <p className="text-sm">{error}</p>
                  <div className="flex gap-3 justify-center mt-4">
                    <Button onClick={handleRetry} variant="default">
                      Try Again
                    </Button>
                    <Button onClick={handleBack} variant="outline">
                      Back to Cart
                    </Button>
                  </div>
                </div>
              )}

              {/* Processing Steps List */}
              {!error && (
                <div className="space-y-2 text-left">
                  {steps.map((step, index) => (
                    <div
                      key={index}
                      className={`flex items-center gap-3 text-sm ${
                        index <= currentStep ? 'text-foreground' : 'text-muted-foreground'
                      }`}
                    >
                      <div
                        className={`h-2 w-2 rounded-full ${
                          index < currentStep
                            ? 'bg-primary'
                            : index === currentStep
                            ? 'bg-primary animate-pulse'
                            : 'bg-muted'
                        }`}
                      />
                      <span>{step}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default OrderProcessing;

