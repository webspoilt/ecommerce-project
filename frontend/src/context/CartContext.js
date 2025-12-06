import React, { createContext, useContext, useReducer, useEffect } from 'react';
import toast from 'react-hot-toast';

// Initial state
const initialState = {
  items: [],
  total: 0,
  itemCount: 0,
  isLoading: false
};

// Action types
const CART_ACTIONS = {
  ADD_ITEM: 'ADD_ITEM',
  REMOVE_ITEM: 'REMOVE_ITEM',
  UPDATE_QUANTITY: 'UPDATE_QUANTITY',
  CLEAR_CART: 'CLEAR_CART',
  SET_LOADING: 'SET_LOADING',
  LOAD_CART: 'LOAD_CART'
};

// Helper function to calculate totals
const calculateTotals = (items) => {
  const total = items.reduce((sum, item) => {
    return sum + (item.price * item.quantity);
  }, 0);
  
  const itemCount = items.reduce((sum, item) => {
    return sum + item.quantity;
  }, 0);
  
  return { total, itemCount };
};

// Reducer
const cartReducer = (state, action) => {
  switch (action.type) {
    case CART_ACTIONS.ADD_ITEM: {
      const existingItem = state.items.find(
        item => item.product === action.payload.product && 
        item.variant?.sku === action.payload.variant?.sku
      );
      
      let newItems;
      if (existingItem) {
        newItems = state.items.map(item =>
          item.product === action.payload.product && 
          item.variant?.sku === action.payload.variant?.sku
            ? { ...item, quantity: item.quantity + action.payload.quantity }
            : item
        );
      } else {
        newItems = [...state.items, action.payload];
      }
      
      const totals = calculateTotals(newItems);
      return {
        ...state,
        items: newItems,
        ...totals
      };
    }
    
    case CART_ACTIONS.REMOVE_ITEM: {
      const newItems = state.items.filter(
        item => !(item.product === action.payload.product && 
        item.variant?.sku === action.payload.variant?.sku)
      );
      const totals = calculateTotals(newItems);
      return {
        ...state,
        items: newItems,
        ...totals
      };
    }
    
    case CART_ACTIONS.UPDATE_QUANTITY: {
      const newItems = state.items.map(item =>
        item.product === action.payload.product && 
        item.variant?.sku === action.payload.variant?.sku
          ? { ...item, quantity: action.payload.quantity }
          : item
      ).filter(item => item.quantity > 0);
      
      const totals = calculateTotals(newItems);
      return {
        ...state,
        items: newItems,
        ...totals
      };
    }
    
    case CART_ACTIONS.CLEAR_CART:
      return {
        ...state,
        items: [],
        total: 0,
        itemCount: 0
      };
    
    case CART_ACTIONS.SET_LOADING:
      return {
        ...state,
        isLoading: action.payload
      };
    
    case CART_ACTIONS.LOAD_CART:
      return {
        ...state,
        ...action.payload,
        isLoading: false
      };
    
    default:
      return state;
  }
};

// Create context
const CartContext = createContext();

// Provider component
export const CartProvider = ({ children }) => {
  const [state, dispatch] = useReducer(cartReducer, initialState);

  // Save cart to localStorage
  const saveCartToStorage = (cart) => {
    localStorage.setItem('cart', JSON.stringify(cart));
  };

  // Load cart from localStorage
  const loadCartFromStorage = () => {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
      try {
        const cartData = JSON.parse(savedCart);
        const { items } = cartData;
        const totals = calculateTotals(items);
        dispatch({
          type: CART_ACTIONS.LOAD_CART,
          payload: {
            items,
            ...totals
          }
        });
      } catch (error) {
        console.error('Error loading cart from storage:', error);
        localStorage.removeItem('cart');
      }
    }
  };

  // Add item to cart
  const addToCart = (product, quantity = 1, variant = null) => {
    try {
      const cartItem = {
        product: product._id,
        name: product.name,
        price: variant ? variant.price : product.price,
        image: product.images?.find(img => img.isPrimary)?.url || product.images?.[0]?.url,
        variant: variant ? {
          name: variant.name,
          sku: variant.sku,
          attributes: variant.attributes
        } : null,
        quantity
      };

      // Check if adding this item would exceed stock
      if (product.trackInventory && !product.allowBackorders) {
        const currentItem = state.items.find(
          item => item.product === product._id && 
          item.variant?.sku === variant?.sku
        );
        const currentQuantity = currentItem ? currentItem.quantity : 0;
        const maxStock = variant ? variant.stock : product.stock;
        
        if (currentQuantity + quantity > maxStock) {
          toast.error(`Insufficient stock. Available: ${maxStock - currentQuantity}`);
          return false;
        }
      }

      dispatch({
        type: CART_ACTIONS.ADD_ITEM,
        payload: cartItem
      });

      toast.success(`${product.name} added to cart`);
      return true;
    } catch (error) {
      console.error('Error adding to cart:', error);
      toast.error('Failed to add item to cart');
      return false;
    }
  };

  // Remove item from cart
  const removeFromCart = (productId, variantSku = null) => {
    try {
      dispatch({
        type: CART_ACTIONS.REMOVE_ITEM,
        payload: { product: productId, variant: { sku: variantSku } }
      });
      
      const item = state.items.find(
        item => item.product === productId && 
        item.variant?.sku === variantSku
      );
      
      if (item) {
        toast.success(`${item.name} removed from cart`);
      }
      return true;
    } catch (error) {
      console.error('Error removing from cart:', error);
      toast.error('Failed to remove item from cart');
      return false;
    }
  };

  // Update item quantity
  const updateQuantity = (productId, quantity, variantSku = null) => {
    try {
      if (quantity <= 0) {
        return removeFromCart(productId, variantSku);
      }

      const item = state.items.find(
        item => item.product === productId && 
        item.variant?.sku === variantSku
      );

      if (item) {
        dispatch({
          type: CART_ACTIONS.UPDATE_QUANTITY,
          payload: { 
            product: productId, 
            variant: { sku: variantSku }, 
            quantity 
          }
        });
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error updating quantity:', error);
      toast.error('Failed to update quantity');
      return false;
    }
  };

  // Clear entire cart
  const clearCart = () => {
    try {
      dispatch({ type: CART_ACTIONS.CLEAR_CART });
      toast.success('Cart cleared');
      return true;
    } catch (error) {
      console.error('Error clearing cart:', error);
      toast.error('Failed to clear cart');
      return false;
    }
  };

  // Get cart item
  const getCartItem = (productId, variantSku = null) => {
    return state.items.find(
      item => item.product === productId && 
      item.variant?.sku === variantSku
    );
  };

  // Check if item is in cart
  const isInCart = (productId, variantSku = null) => {
    return !!getCartItem(productId, variantSku);
  };

  // Get cart total with tax and shipping
  const getCartTotal = (shippingCost = 0, taxRate = 0.08) => {
    const subtotal = state.total;
    const tax = subtotal * taxRate;
    return {
      subtotal,
      tax,
      shipping: shippingCost,
      total: subtotal + tax + shippingCost
    };
  };

  // Validate cart before checkout
  const validateCart = async () => {
    try {
      dispatch({ type: CART_ACTIONS.SET_LOADING, payload: true });
      
      // In a real app, you would validate with the server
      // For now, we'll just do client-side validation
      
      for (const item of state.items) {
        if (item.quantity <= 0) {
          toast.error(`Invalid quantity for ${item.name}`);
          return false;
        }
      }
      
      dispatch({ type: CART_ACTIONS.SET_LOADING, payload: false });
      return true;
    } catch (error) {
      console.error('Error validating cart:', error);
      dispatch({ type: CART_ACTIONS.SET_LOADING, payload: false });
      return false;
    }
  };

  // Save cart whenever it changes
  useEffect(() => {
    if (state.items.length > 0) {
      saveCartToStorage(state);
    } else {
      localStorage.removeItem('cart');
    }
  }, [state.items, state.total, state.itemCount]);

  // Load cart on mount
  useEffect(() => {
    loadCartFromStorage();
  }, []);

  const value = {
    // State
    ...state,
    
    // Actions
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    validateCart,
    
    // Getters
    getCartItem,
    isInCart,
    getCartTotal
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
};

// Custom hook to use cart context
export const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

export default CartContext;