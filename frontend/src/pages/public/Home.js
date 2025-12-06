import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  ShoppingBagIcon, 
  TruckIcon, 
  ShieldCheckIcon, 
  CreditCardIcon,
  StarIcon,
  ChevronRightIcon
} from '@heroicons/react/24/outline';
import { useProducts } from '../context/ProductContext';
import { useCart } from '../context/CartContext';
import LoadingSpinner, { ProductCardSkeleton } from '../components/common/LoadingSpinner';

const Home = () => {
  const { featuredProducts, fetchFeaturedProducts, formatPrice, loading } = useProducts();
  const { addToCart } = useCart();
  const [featuredLoading, setFeaturedLoading] = useState(true);

  useEffect(() => {
    const loadFeaturedProducts = async () => {
      setFeaturedLoading(true);
      await fetchFeaturedProducts(8);
      setFeaturedLoading(false);
    };

    loadFeaturedProducts();
  }, [fetchFeaturedProducts]);

  const features = [
    {
      icon: ShoppingBagIcon,
      title: 'Wide Selection',
      description: 'Choose from thousands of products across multiple categories'
    },
    {
      icon: TruckIcon,
      title: 'Free Shipping',
      description: 'Free shipping on orders over $50'
    },
    {
      icon: ShieldCheckIcon,
      title: 'Secure Payment',
      description: 'Your payment information is always protected'
    },
    {
      icon: CreditCardIcon,
      title: 'Easy Returns',
      description: '30-day hassle-free return policy'
    }
  ];

  const categories = [
    {
      name: 'Electronics',
      image: '/images/categories/electronics.jpg',
      link: '/products?category=Electronics'
    },
    {
      name: 'Clothing',
      image: '/images/categories/clothing.jpg',
      link: '/products?category=Clothing'
    },
    {
      name: 'Home & Garden',
      image: '/images/categories/home.jpg',
      link: '/products?category=Home & Garden'
    },
    {
      name: 'Sports',
      image: '/images/categories/sports.jpg',
      link: '/products?category=Sports'
    }
  ];

  const handleAddToCart = (product) => {
    addToCart(product, 1);
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Welcome to Our
              <span className="block text-yellow-300">E-Commerce Store</span>
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-indigo-100 max-w-3xl mx-auto">
              Discover amazing products at unbeatable prices. Shop with confidence and enjoy fast, secure delivery.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/products"
                className="bg-white text-indigo-600 px-8 py-3 rounded-lg font-semibold hover:bg-indigo-50 transition-colors inline-flex items-center"
              >
                Shop Now
                <ChevronRightIcon className="ml-2 h-5 w-5" />
              </Link>
              <Link
                to="/about"
                className="border-2 border-white text-white px-8 py-3 rounded-lg font-semibold hover:bg-white hover:text-indigo-600 transition-colors"
              >
                Learn More
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Why Choose Us?</h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              We provide an exceptional shopping experience with top-notch customer service and quality products.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="text-center p-6 bg-white rounded-lg shadow-soft hover:shadow-medium transition-shadow">
                <div className="flex justify-center mb-4">
                  <feature.icon className="h-12 w-12 text-indigo-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Shop by Category</h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Explore our wide range of product categories to find exactly what you're looking for.
            </p>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {categories.map((category, index) => (
              <Link
                key={index}
                to={category.link}
                className="group relative overflow-hidden rounded-lg shadow-lg hover:shadow-xl transition-shadow"
              >
                <div className="aspect-w-1 aspect-h-1 bg-gray-200">
                  <img
                    src={category.image}
                    alt={category.name}
                    className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                    onError={(e) => {
                      e.target.src = `https://via.placeholder.com/300x200/4f46e5/ffffff?text=${category.name}`;
                    }}
                  />
                </div>
                <div className="absolute inset-0 bg-black bg-opacity-40 group-hover:bg-opacity-30 transition-all duration-300 flex items-center justify-center">
                  <h3 className="text-white text-xl font-bold text-center">{category.name}</h3>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-12">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-4">Featured Products</h2>
              <p className="text-lg text-gray-600">
                Check out our most popular and trending products.
              </p>
            </div>
            <Link
              to="/products"
              className="hidden md:flex items-center text-indigo-600 hover:text-indigo-700 font-medium"
            >
              View All
              <ChevronRightIcon className="ml-1 h-5 w-5" />
            </Link>
          </div>
          
          {featuredLoading ? (
            <ProductGridSkeleton count={8} />
          ) : featuredProducts.length > 0 ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {featuredProducts.map((product) => (
                  <div key={product._id} className="product-card group">
                    <Link to={`/products/${product._id}`}>
                      <div className="relative overflow-hidden">
                        <img
                          src={product.images?.[0]?.url || '/images/placeholder.jpg'}
                          alt={product.name}
                          className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                          onError={(e) => {
                            e.target.src = '/images/placeholder.jpg';
                          }}
                        />
                        {product.compareAtPrice && product.compareAtPrice > product.price && (
                          <div className="absolute top-2 left-2 bg-red-500 text-white px-2 py-1 rounded text-xs font-semibold">
                            Sale
                          </div>
                        )}
                      </div>
                    </Link>
                    <div className="p-4">
                      <Link to={`/products/${product._id}`}>
                        <h3 className="product-title mb-2 line-clamp-2">
                          {product.name}
                        </h3>
                      </Link>
                      <p className="text-sm text-gray-600 mb-2">
                        {product.brand}
                      </p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          {product.compareAtPrice && product.compareAtPrice > product.price ? (
                            <>
                              <span className="product-sale-price">
                                {formatPrice(product.price)}
                              </span>
                              <span className="product-original-price">
                                {formatPrice(product.compareAtPrice)}
                              </span>
                            </>
                          ) : (
                            <span className="product-price">
                              {formatPrice(product.price)}
                            </span>
                          )}
                        </div>
                        {product.rating.count > 0 && (
                          <div className="flex items-center text-yellow-400">
                            <StarIcon className="h-4 w-4 fill-current" />
                            <span className="text-sm text-gray-600 ml-1">
                              {product.rating.average.toFixed(1)}
                            </span>
                          </div>
                        )}
                      </div>
                      <button
                        onClick={() => handleAddToCart(product)}
                        className="w-full mt-4 btn-primary"
                        disabled={!product.inStock}
                      >
                        {product.inStock ? 'Add to Cart' : 'Out of Stock'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="text-center mt-8 md:hidden">
                <Link
                  to="/products"
                  className="btn-outline"
                >
                  View All Products
                </Link>
              </div>
            </>
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-500 text-lg">No featured products available at the moment.</p>
            </div>
          )}
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="py-16 bg-indigo-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center text-white">
            <h2 className="text-3xl font-bold mb-4">Stay Updated</h2>
            <p className="text-xl text-indigo-100 mb-8 max-w-2xl mx-auto">
              Subscribe to our newsletter to get the latest updates on new products and special offers.
            </p>
            <form className="max-w-md mx-auto flex gap-4">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 px-4 py-3 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-white"
                required
              />
              <button
                type="submit"
                className="bg-white text-indigo-600 px-6 py-3 rounded-lg font-semibold hover:bg-indigo-50 transition-colors"
              >
                Subscribe
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;