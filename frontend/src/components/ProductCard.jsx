import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Star, Plus, Minus } from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Card, CardContent, CardFooter } from './ui/card';
import { useCart } from '../context/CartContext';
import { formatCurrency } from '../lib/utils';

const ProductCard = ({ product }) => {
  const { cartItems, addToCart, updateQuantity } = useCart();
  
  const cartItem = cartItems.find((item) => {
    const itemId = item.id || item.productId;
    const productId = product.id || product.productId;
    return itemId === productId;
  });
  const isInCart = !!cartItem;
  const quantity = cartItem?.quantity || 0;
  
  // Check stock availability
  const stockCount = product.stock || 0;
  const availableStock = stockCount - quantity; // Available stock considering what's in cart
  const isOutOfStock = stockCount === 0 || availableStock <= 0;

  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    const result = await addToCart(product, 1);
    if (!result.success) {
      alert(result.error || 'Failed to add item to cart');
    }
  };

  const handleIncrease = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (isOutOfStock) return;
    
    if (isInCart) {
      // Check if we can increase quantity
      if (availableStock > 0) {
        const productId = product.id || product.productId;
        updateQuantity(productId, quantity + 1);
      } else {
        alert('Insufficient stock available');
      }
    } else {
      const result = await addToCart(product, 1);
      if (!result.success) {
        alert(result.error || 'Failed to add item to cart');
      }
    }
  };

  const handleDecrease = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const productId = product.id || product.productId;
    if (quantity > 1) {
      updateQuantity(productId, quantity - 1);
    } else {
      updateQuantity(productId, 0); // This will remove from cart
    }
  };

  const rating = product.rating || 0;
  const reviewCount = product.reviewCount || 0;

  return (
    <Card className="group overflow-hidden">
      <Link to={`/products/${product.id}`}>
        <div className="relative aspect-square overflow-hidden bg-muted">
          {product.images && product.images.length > 0 ? (
            <img
              src={product.images[0]}
              alt={product.name}
              className="h-full w-full object-cover transition-transform group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-muted-foreground">
              No Image
            </div>
          )}
          {product.featured && (
            <Badge
              className="absolute left-2 top-2"
              variant={product.compareAtPrice ? "destructive" : "default"}
            >
              {product.compareAtPrice ? "Sale" : "New"}
            </Badge>
          )}
          <Button
            size="icon"
            variant="secondary"
            className="absolute right-2 top-2 opacity-0 transition-opacity group-hover:opacity-100"
            onClick={(e) => {
              e.preventDefault();
              // Add to wishlist
            }}
          >
            <Heart className="h-4 w-4" />
          </Button>
        </div>
      </Link>

      <CardContent className="p-4">
        <Link to={`/products/${product.id}`} className="group/title">
          <p className="text-sm text-muted-foreground">{product.categoryId || 'Uncategorized'}</p>
          <h3 className="mt-1 font-semibold group-hover/title:underline">{product.name}</h3>
        </Link>

        {rating > 0 && (
          <div className="mt-2 flex items-center gap-1">
            <div className="flex items-center">
              <Star className="h-4 w-4 fill-current text-yellow-500" />
              <span className="ml-1 text-sm font-medium">{rating.toFixed(1)}</span>
            </div>
            {reviewCount > 0 && (
              <span className="text-sm text-muted-foreground">({reviewCount})</span>
            )}
          </div>
        )}

        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-lg font-bold">{formatCurrency(product.price)}</span>
          {product.compareAtPrice && (
            <span className="text-sm text-muted-foreground line-through">{formatCurrency(product.compareAtPrice)}</span>
          )}
        </div>
      </CardContent>

      <CardFooter className="p-4 pt-0">
        {isInCart ? (
          <div className="flex w-full items-center justify-center gap-2 rounded-lg border border-border">
            <Button
              size="icon"
              variant="ghost"
              onClick={handleDecrease}
              className="h-8 w-8"
            >
              <Minus className="h-3 w-3" />
            </Button>
            <span className="w-8 text-center text-sm font-medium">{quantity}</span>
            <Button
              size="icon"
              variant="ghost"
              onClick={handleIncrease}
              disabled={isOutOfStock}
              className="h-8 w-8"
            >
              <Plus className="h-3 w-3" />
            </Button>
          </div>
        ) : (
          <Button 
            className="w-full" 
            onClick={handleAddToCart}
            disabled={isOutOfStock}
          >
            {isOutOfStock ? (
              <>
                <span>Out of Stock</span>
              </>
            ) : (
              <>
                <ShoppingCart className="mr-2 h-4 w-4" />
                Add to Cart
              </>
            )}
          </Button>
        )}
      </CardFooter>
    </Card>
  );
};

export default ProductCard;
