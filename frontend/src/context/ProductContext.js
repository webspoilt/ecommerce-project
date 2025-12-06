import React, { createContext, useContext, useReducer, useCallback } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';

// Initial state
const initialState = {
  products: [],
  featuredProducts: [],
  categories: [],
  currentProduct: null,
  loading: false,
  error: null,
  pagination: {
    current: 1,
    total: 0,
    totalItems: 0,
    hasNext: false,
    hasPrev: false
  },
  filters: {
    search: '',
    category: '',
    minPrice: '',
    maxPrice: '',
    sortBy: 'createdAt',
    sortOrder: 'desc'
  }
};

// Action types
const PRODUCT_ACTIONS = {
  SET_LOADING: 'SET_LOADING',
  SET_ERROR: 'SET_ERROR',
  CLEAR_ERROR: 'CLEAR_ERROR',
  SET_PRODUCTS: 'SET_PRODUCTS',
  SET_FEATURED_PRODUCTS: 'SET_FEATURED_PRODUCTS',
  SET_CATEGORIES: 'SET_CATEGORIES',
  SET_CURRENT_PRODUCT: 'SET_CURRENT_PRODUCT',
  SET_PAGINATION: 'SET_PAGINATION',
  UPDATE_FILTERS: 'UPDATE_FILTERS',
  ADD_PRODUCT: 'ADD_PRODUCT',
  UPDATE_PRODUCT: 'UPDATE_PRODUCT',
  REMOVE_PRODUCT: 'REMOVE_PRODUCT'
};

// Reducer
const productReducer = (state, action) => {
  switch (action.type) {
    case PRODUCT_ACTIONS.SET_LOADING:
      return { ...state, loading: action.payload };
    
    case PRODUCT_ACTIONS.SET_ERROR:
      return { ...state, error: action.payload, loading: false };
    
    case PRODUCT_ACTIONS.CLEAR_ERROR:
      return { ...state, error: null };
    
    case PRODUCT_ACTIONS.SET_PRODUCTS:
      return {
        ...state,
        products: action.payload.products,
        pagination: action.payload.pagination,
        loading: false,
        error: null
      };
    
    case PRODUCT_ACTIONS.SET_FEATURED_PRODUCTS:
      return {
        ...state,
        featuredProducts: action.payload,
        loading: false,
        error: null
      };
    
    case PRODUCT_ACTIONS.SET_CATEGORIES:
      return {
        ...state,
        categories: action.payload,
        loading: false,
        error: null
      };
    
    case PRODUCT_ACTIONS.SET_CURRENT_PRODUCT:
      return {
        ...state,
        currentProduct: action.payload,
        loading: false,
        error: null
      };
    
    case PRODUCT_ACTIONS.SET_PAGINATION:
      return {
        ...state,
        pagination: action.payload
      };
    
    case PRODUCT_ACTIONS.UPDATE_FILTERS:
      return {
        ...state,
        filters: { ...state.filters, ...action.payload }
      };
    
    case PRODUCT_ACTIONS.ADD_PRODUCT:
      return {
        ...state,
        products: [action.payload, ...state.products],
        loading: false,
        error: null
      };
    
    case PRODUCT_ACTIONS.UPDATE_PRODUCT:
      return {
        ...state,
        products: state.products.map(product =>
          product._id === action.payload._id ? action.payload : product
        ),
        currentProduct: state.currentProduct?._id === action.payload._id 
          ? action.payload 
          : state.currentProduct,
        loading: false,
        error: null
      };
    
    case PRODUCT_ACTIONS.REMOVE_PRODUCT:
      return {
        ...state,
        products: state.products.filter(product => product._id !== action.payload),
        currentProduct: state.currentProduct?._id === action.payload 
          ? null 
          : state.currentProduct,
        loading: false,
        error: null
      };
    
    default:
      return state;
  }
};

// Create context
const ProductContext = createContext();

// Provider component
export const ProductProvider = ({ children }) => {
  const [state, dispatch] = useReducer(productReducer, initialState);

  // Fetch products with filters
  const fetchProducts = useCallback(async (page = 1, filters = {}) => {
    try {
      dispatch({ type: PRODUCT_ACTIONS.SET_LOADING, payload: true });
      
      const queryParams = new URLSearchParams({
        page: page.toString(),
        limit: '12',
        ...filters
      });
      
      const response = await api.get(`/products?${queryParams}`);
      
      dispatch({
        type: PRODUCT_ACTIONS.SET_PRODUCTS,
        payload: response.data.data
      });
      
      return response.data.data;
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to fetch products';
      dispatch({ type: PRODUCT_ACTIONS.SET_ERROR, payload: message });
      toast.error(message);
      return null;
    }
  }, []);

  // Search products
  const searchProducts = useCallback(async (query, filters = {}) => {
    try {
      dispatch({ type: PRODUCT_ACTIONS.SET_LOADING, payload: true });
      
      const queryParams = new URLSearchParams({
        q: query,
        ...filters
      });
      
      const response = await api.get(`/products/search?${queryParams}`);
      
      dispatch({
        type: PRODUCT_ACTIONS.SET_PRODUCTS,
        payload: {
          products: response.data.data.products,
          pagination: {
            current: 1,
            total: 1,
            totalItems: response.data.data.count,
            hasNext: false,
            hasPrev: false
          }
        }
      });
      
      return response.data.data;
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to search products';
      dispatch({ type: PRODUCT_ACTIONS.SET_ERROR, payload: message });
      toast.error(message);
      return null;
    }
  }, []);

  // Fetch featured products
  const fetchFeaturedProducts = useCallback(async (limit = 10) => {
    try {
      dispatch({ type: PRODUCT_ACTIONS.SET_LOADING, payload: true });
      
      const response = await api.get(`/products/featured?limit=${limit}`);
      
      dispatch({
        type: PRODUCT_ACTIONS.SET_FEATURED_PRODUCTS,
        payload: response.data.data.products
      });
      
      return response.data.data.products;
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to fetch featured products';
      dispatch({ type: PRODUCT_ACTIONS.SET_ERROR, payload: message });
      toast.error(message);
      return [];
    }
  }, []);

  // Fetch product by ID
  const fetchProductById = useCallback(async (id) => {
    try {
      dispatch({ type: PRODUCT_ACTIONS.SET_LOADING, payload: true });
      
      const response = await api.get(`/products/${id}`);
      
      dispatch({
        type: PRODUCT_ACTIONS.SET_CURRENT_PRODUCT,
        payload: response.data.data.product
      });
      
      return response.data.data.product;
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to fetch product';
      dispatch({ type: PRODUCT_ACTIONS.SET_ERROR, payload: message });
      toast.error(message);
      return null;
    }
  }, []);

  // Fetch categories
  const fetchCategories = useCallback(async () => {
    try {
      dispatch({ type: PRODUCT_ACTIONS.SET_LOADING, payload: true });
      
      const response = await api.get('/products/categories');
      
      dispatch({
        type: PRODUCT_ACTIONS.SET_CATEGORIES,
        payload: response.data.data.categories
      });
      
      return response.data.data.categories;
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to fetch categories';
      dispatch({ type: PRODUCT_ACTIONS.SET_ERROR, payload: message });
      toast.error(message);
      return [];
    }
  }, []);

  // Update filters
  const updateFilters = (newFilters) => {
    dispatch({
      type: PRODUCT_ACTIONS.UPDATE_FILTERS,
      payload: newFilters
    });
  };

  // Clear error
  const clearError = () => {
    dispatch({ type: PRODUCT_ACTIONS.CLEAR_ERROR });
  };

  // Check if product is on sale
  const isOnSale = (product) => {
    return product.compareAtPrice && product.compareAtPrice > product.price;
  };

  // Calculate sale percentage
  const getSalePercentage = (product) => {
    if (isOnSale(product)) {
      return Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100);
    }
    return 0;
  };

  // Format price
  const formatPrice = (price, currency = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency
    }).format(price);
  };

  // Get product image
  const getProductImage = (product, size = 'medium') => {
    const image = product.images?.find(img => img.isPrimary) || product.images?.[0];
    return image?.url || '/images/placeholder.jpg';
  };

  // Check if product is in stock
  const isInStock = (product) => {
    if (!product.trackInventory) return true;
    return product.stock > 0 || product.allowBackorders;
  };

  // Get stock status
  const getStockStatus = (product) => {
    if (!product.trackInventory) return { status: 'in_stock', text: 'In Stock' };
    
    if (product.stock === 0) {
      return product.allowBackorders 
        ? { status: 'backorder', text: 'Backorder' }
        : { status: 'out_of_stock', text: 'Out of Stock' };
    }
    
    if (product.stock <= product.lowStockThreshold) {
      return { status: 'low_stock', text: `Only ${product.stock} left` };
    }
    
    return { status: 'in_stock', text: 'In Stock' };
  };

  // Get related products
  const getRelatedProducts = (currentProduct, allProducts) => {
    if (!currentProduct) return [];
    
    return allProducts
      .filter(product => 
        product._id !== currentProduct._id && 
        product.category === currentProduct.category
      )
      .slice(0, 4);
  };

  // Validate product for cart
  const validateProductForCart = (product, quantity = 1) => {
    const errors = [];
    
    if (product.status !== 'active') {
      errors.push('Product is not available');
    }
    
    if (product.trackInventory && !product.allowBackorders && product.stock < quantity) {
      errors.push(`Only ${product.stock} items available`);
    }
    
    if (product.price <= 0) {
      errors.push('Invalid product price');
    }
    
    return {
      valid: errors.length === 0,
      errors
    };
  };

  const value = {
    // State
    ...state,
    
    // Actions
    fetchProducts,
    searchProducts,
    fetchFeaturedProducts,
    fetchProductById,
    fetchCategories,
    updateFilters,
    clearError,
    
    // Utilities
    isOnSale,
    getSalePercentage,
    formatPrice,
    getProductImage,
    isInStock,
    getStockStatus,
    getRelatedProducts,
    validateProductForCart
  };

  return (
    <ProductContext.Provider value={value}>
      {children}
    </ProductContext.Provider>
  );
};

// Custom hook to use product context
export const useProducts = () => {
  const context = useContext(ProductContext);
  if (context === undefined) {
    throw new Error('useProducts must be used within a ProductProvider');
  }
  return context;
};

export default ProductContext;