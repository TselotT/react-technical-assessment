import { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { useAuth } from './AuthContext';
import { getCart, addToCart as addToCartAPI, updateCartItem, removeCartItem } from '../services/api';

const CartContext = createContext(null);

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

export const CartProvider = ({ children }) => {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const hasMergedRef = useRef(false);
  const previousAuthStateRef = useRef(null);

  // Merge carts function
  const mergeCarts = (guestCart, userCart) => {
    const merged = [...userCart];
    
    guestCart.forEach(guestItem => {
      const existing = merged.find(item => item.id === guestItem.id || item.productId === guestItem.id);
      if (existing) {
        // Sum quantities if product exists in both
        existing.quantity += guestItem.quantity;
      } else {
        // Add new item from guest cart
        merged.push({
          ...guestItem,
          productId: guestItem.id,
          product: {
            id: guestItem.id,
            name: guestItem.name,
            price: guestItem.price,
            images: guestItem.images,
            stock: guestItem.stock || 999
          }
        });
      }
    });
    
    return merged;
  };

  // Convert API cart format to local format
  const convertApiCartToLocal = (apiCartItems) => {
    return apiCartItems.map(item => {
      const productId = item.productId || item.product?.id;
      return {
        id: productId, // Use productId as id for consistency
        productId: productId, // Keep productId for API calls
        quantity: item.quantity,
        name: item.product?.name || item.name,
        price: item.product?.price || item.price,
        images: item.product?.images || item.images || [],
        categoryId: item.product?.categoryId || item.categoryId,
        stock: item.product?.stock || item.stock,
        // Don't spread item to avoid ID conflicts
      };
    });
  };

  // Convert local cart format to API format
  const convertLocalToApiFormat = (localItems) => {
    return localItems.map(item => ({
      productId: item.id || item.productId,
      quantity: item.quantity
    }));
  };

  // Load cart from API when authenticated
  const loadUserCart = useCallback(async () => {
    try {
      setLoading(true);
      const response = await getCart();
      const apiItems = response.data.data.items || [];
      const convertedItems = convertApiCartToLocal(apiItems);
      setCartItems(convertedItems);
    } catch (error) {
      console.error('Error loading user cart:', error);
      // If error, keep guest cart
    } finally {
      setLoading(false);
    }
  }, []);

  // Sync guest cart to API (merge on login)
  const syncGuestCartToAPI = async (guestCart) => {
    if (!guestCart || guestCart.length === 0) return;

    try {
      // For each item in guest cart, add to API cart
      // The backend addToCart will handle merging quantities
      for (const item of guestCart) {
        try {
          await addToCartAPI(item.id || item.productId, item.quantity);
        } catch (error) {
          console.error(`Error syncing item ${item.id}:`, error);
          // Continue with other items even if one fails
        }
      }
      
      // Reload cart from API to get merged result
      await loadUserCart();
    } catch (error) {
      console.error('Error syncing guest cart to API:', error);
    }
  };

  // Watch for authentication changes and merge carts
  useEffect(() => {
    // Skip if auth is still loading
    if (authLoading) return;

    const wasAuthenticated = previousAuthStateRef.current;
    const isNowAuthenticated = isAuthenticated;

    // User just logged in
    if (!wasAuthenticated && isNowAuthenticated && !hasMergedRef.current) {
      hasMergedRef.current = true;
      
      // Get guest cart from localStorage
      const guestCartStr = localStorage.getItem('cart');
      let guestCart = [];
      if (guestCartStr) {
        try {
          guestCart = JSON.parse(guestCartStr);
        } catch (error) {
          console.error('Error parsing guest cart:', error);
        }
      }

      // Load user cart and merge
      const performMerge = async () => {
        try {
          // First load user cart
          await loadUserCart();
          
          // Then sync guest cart items to API
          if (guestCart.length > 0) {
            await syncGuestCartToAPI(guestCart);
          }
          
          // Clear guest cart from localStorage
          localStorage.removeItem('cart');
        } catch (error) {
          console.error('Error during cart merge:', error);
        }
      };

      performMerge();
    }
    
    // User just logged out
    if (wasAuthenticated && !isNowAuthenticated) {
      hasMergedRef.current = false;
      // Save current cart to localStorage as guest cart
      if (cartItems.length > 0) {
        localStorage.setItem('cart', JSON.stringify(cartItems));
      }
      // Clear cart state (will be loaded from localStorage on next mount)
      setCartItems([]);
    }

    // User is authenticated and cart hasn't been loaded yet (but not on login - that's handled above)
    if (isNowAuthenticated && wasAuthenticated === null && cartItems.length === 0) {
      loadUserCart();
    }

    previousAuthStateRef.current = isNowAuthenticated;
  }, [isAuthenticated, authLoading, loadUserCart]);

  // Initial load: guest cart from localStorage (if not authenticated)
  // This is handled in the auth change effect, but we need it for initial mount
  useEffect(() => {
    if (!authLoading) {
      if (!isAuthenticated) {
        const savedCart = localStorage.getItem('cart');
        if (savedCart) {
          try {
            setCartItems(JSON.parse(savedCart));
          } catch (error) {
            console.error('Error loading cart from localStorage:', error);
          }
        }
      } else {
        // If authenticated on mount, load from API
        loadUserCart();
      }
    }
  }, [authLoading, isAuthenticated, loadUserCart]);

  // Save guest cart to localStorage whenever it changes (only when not authenticated)
  useEffect(() => {
    if (!authLoading && !isAuthenticated && cartItems.length >= 0) {
      localStorage.setItem('cart', JSON.stringify(cartItems));
    }
  }, [cartItems, isAuthenticated, authLoading]);

  const addToCart = async (product, quantity = 1) => {
    if (isAuthenticated) {
      // Use API - backend will handle merging quantities if item already exists
      try {
        const productId = product.id || product.productId;
        if (!productId) {
          console.error('Product ID is missing:', product);
          throw new Error('Product ID is required');
        }
        
        const response = await addToCartAPI(productId, quantity);
        // Reload cart from API to get updated state
        await loadUserCart();
        return { success: true };
      } catch (error) {
        console.error('Error adding to cart:', error);
        const errorMessage = error.response?.data?.message || error.message || 'Failed to add item to cart';
        console.error('Error response:', error.response?.data);
        console.error('Error status:', error.response?.status);
        // Return error instead of throwing to prevent UI breakage
        return { success: false, error: errorMessage };
      }
    } else {
      // Use localStorage
      setCartItems((prevItems) => {
        const existingItem = prevItems.find((item) => {
          const itemId = item.id || item.productId;
          const productId = product.id || product.productId;
          return itemId === productId;
        });
        
        if (existingItem) {
          return prevItems.map((item) => {
            const itemId = item.id || item.productId;
            const productId = product.id || product.productId;
            return itemId === productId
              ? { ...item, quantity: item.quantity + quantity }
              : item;
          });
        } else {
          return [...prevItems, { ...product, quantity }];
        }
      });
      return { success: true };
    }
  };

  const updateQuantity = async (productId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }

    if (isAuthenticated) {
      // Use API
      try {
        await updateCartItem(productId, quantity);
        // Reload cart from API
        await loadUserCart();
      } catch (error) {
        console.error('Error updating cart:', error);
        throw error;
      }
    } else {
      // Use localStorage
      setCartItems((prevItems) =>
        prevItems.map((item) => {
          const itemId = item.id || item.productId;
          return itemId === productId ? { ...item, quantity } : item;
        })
      );
    }
  };

  const removeFromCart = async (productId) => {
    if (isAuthenticated) {
      // Use API - productId should be the actual product ID
      try {
        // Ensure we're using the productId (not cart item id)
        const actualProductId = productId;
        await removeCartItem(actualProductId);
        // Reload cart from API
        await loadUserCart();
      } catch (error) {
        console.error('Error removing from cart:', error);
        const errorMessage = error.response?.data?.message || error.message || 'Failed to remove item from cart';
        console.error('Remove error:', errorMessage);
        // Don't throw - just log and reload cart to sync state
        await loadUserCart();
      }
    } else {
      // Use localStorage
      setCartItems((prevItems) => 
        prevItems.filter((item) => {
          const itemId = item.id || item.productId;
          return itemId !== productId;
        })
      );
    }
  };

  const clearCart = () => {
    setCartItems([]);
    if (isAuthenticated) {
      // TODO: Call API to clear cart if endpoint exists
    }
    localStorage.removeItem('cart');
  };

  const getTotalItems = () => {
    return cartItems.reduce((total, item) => total + item.quantity, 0);
  };

  const getTotalPrice = () => {
    return cartItems.reduce((total, item) => total + (item.price || 0) * item.quantity, 0);
  };

  const value = {
    cartItems,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    getTotalItems,
    getTotalPrice,
    loading,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};
