const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Product name is required'],
    trim: true,
    maxLength: [200, 'Product name cannot exceed 200 characters']
  },
  description: {
    type: String,
    required: [true, 'Product description is required'],
    maxLength: [2000, 'Product description cannot exceed 2000 characters']
  },
  shortDescription: {
    type: String,
    maxLength: [500, 'Short description cannot exceed 500 characters']
  },
  sku: {
    type: String,
    required: [true, 'SKU is required'],
    unique: true,
    uppercase: true,
    trim: true
  },
  category: {
    type: String,
    required: [true, 'Product category is required'],
    enum: [
      'Electronics',
      'Clothing',
      'Books',
      'Home & Garden',
      'Sports',
      'Beauty',
      'Toys',
      'Automotive',
      'Food & Beverages',
      'Health',
      'Jewelry',
      'Other'
    ]
  },
  subcategory: {
    type: String,
    trim: true
  },
  brand: {
    type: String,
    required: [true, 'Brand is required'],
    trim: true
  },
  price: {
    type: Number,
    required: [true, 'Product price is required'],
    min: [0, 'Price cannot be negative']
  },
  compareAtPrice: {
    type: Number,
    min: [0, 'Compare at price cannot be negative']
  },
  costPrice: {
    type: Number,
    min: [0, 'Cost price cannot be negative'],
    select: false
  },
  images: [{
    url: {
      type: String,
      required: true
    },
    alt: String,
    isPrimary: {
      type: Boolean,
      default: false
    }
  }],
  variants: [{
    name: {
      type: String,
      required: true
    },
    sku: {
      type: String,
      required: true
    },
    price: {
      type: Number,
      required: true,
      min: [0, 'Variant price cannot be negative']
    },
    compareAtPrice: {
      type: Number,
      min: [0, 'Variant compare price cannot be negative']
    },
    stock: {
      type: Number,
      required: true,
      min: [0, 'Stock cannot be negative'],
      default: 0
    },
    attributes: {
      size: String,
      color: String,
      material: String,
      weight: String,
      dimensions: {
        length: Number,
        width: Number,
        height: Number
      }
    }
  }],
  stock: {
    type: Number,
    required: [true, 'Stock quantity is required'],
    min: [0, 'Stock cannot be negative'],
    default: 0
  },
  lowStockThreshold: {
    type: Number,
    default: 10
  },
  trackInventory: {
    type: Boolean,
    default: true
  },
  allowBackorders: {
    type: Boolean,
    default: false
  },
  weight: {
    value: Number,
    unit: {
      type: String,
      enum: ['kg', 'lb', 'oz', 'g'],
      default: 'kg'
    }
  },
  dimensions: {
    length: Number,
    width: Number,
    height: Number,
    unit: {
      type: String,
      enum: ['cm', 'in', 'mm'],
      default: 'cm'
    }
  },
  tags: [String],
  seo: {
    title: {
      type: String,
      maxLength: [60, 'SEO title cannot exceed 60 characters']
    },
    description: {
      type: String,
      maxLength: [160, 'SEO description cannot exceed 160 characters']
    },
    keywords: [String]
  },
  rating: {
    average: {
      type: Number,
      default: 0,
      min: [0, 'Rating cannot be less than 0'],
      max: [5, 'Rating cannot be more than 5']
    },
    count: {
      type: Number,
      default: 0
    }
  },
  reviews: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    rating: {
      type: Number,
      required: true,
      min: [1, 'Rating must be at least 1'],
      max: [5, 'Rating cannot be more than 5']
    },
    title: {
      type: String,
      required: true,
      maxLength: [100, 'Review title cannot exceed 100 characters']
    },
    comment: {
      type: String,
      required: true,
      maxLength: [1000, 'Review comment cannot exceed 1000 characters']
    },
    isVerified: {
      type: Boolean,
      default: false
    },
    helpful: {
      type: Number,
      default: 0
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  status: {
    type: String,
    enum: ['draft', 'active', 'inactive', 'archived'],
    default: 'active'
  },
  featured: {
    type: Boolean,
    default: false
  },
  visibility: {
    type: String,
    enum: ['public', 'private', 'password'],
    default: 'public'
  },
  password: {
    type: String,
    select: false
  },
  publishedAt: {
    type: Date,
    default: Date.now
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
productSchema.index({ name: 'text', description: 'text', brand: 'text' });
productSchema.index({ category: 1, subcategory: 1 });
productSchema.index({ price: 1 });
productSchema.index({ status: 1, featured: 1 });
productSchema.index({ sku: 1 });
productSchema.index({ tags: 1 });

// Virtual for is on sale
productSchema.virtual('isOnSale').get(function() {
  return this.compareAtPrice && this.compareAtPrice > this.price;
});

// Virtual for sale percentage
productSchema.virtual('salePercentage').get(function() {
  if (this.compareAtPrice && this.compareAtPrice > this.price) {
    return Math.round(((this.compareAtPrice - this.price) / this.compareAtPrice) * 100);
  }
  return 0;
});

// Virtual for is in stock
productSchema.virtual('inStock').get(function() {
  if (!this.trackInventory) return true;
  return this.stock > 0 || this.allowBackorders;
});

// Pre-save middleware to ensure only one primary image
productSchema.pre('save', function(next) {
  const primaryImageIndex = this.images.findIndex(img => img.isPrimary);
  if (primaryImageIndex === -1 && this.images.length > 0) {
    // No primary image found, set first image as primary
    this.images[0].isPrimary = true;
  } else if (this.images.filter(img => img.isPrimary).length > 1) {
    // Multiple primary images found, keep only the first one
    let foundFirst = false;
    this.images.forEach((img) => {
      if (img.isPrimary) {
        if (foundFirst) {
          img.isPrimary = false;
        } else {
          foundFirst = true;
        }
      }
    });
  }
  next();
});

// Method to update rating
productSchema.methods.updateRating = function() {
  if (this.reviews.length === 0) {
    this.rating.average = 0;
    this.rating.count = 0;
    return;
  }
  
  const totalRating = this.reviews.reduce((sum, review) => sum + review.rating, 0);
  this.rating.average = Math.round((totalRating / this.reviews.length) * 10) / 10;
  this.rating.count = this.reviews.length;
};

// Static method to get featured products
productSchema.statics.getFeatured = function(limit = 10) {
  return this.find({ 
    status: 'active', 
    featured: true 
  })
  .sort({ createdAt: -1 })
  .limit(limit)
  .populate('createdBy', 'firstName lastName');
};

// Static method to search products
productSchema.statics.search = function(query, options = {}) {
  const searchQuery = {
    status: 'active',
    $text: { $search: query }
  };
  
  let queryBuilder = this.find(searchQuery);
  
  if (options.category) {
    queryBuilder = queryBuilder.where('category').equals(options.category);
  }
  
  if (options.minPrice || options.maxPrice) {
    const priceFilter = {};
    if (options.minPrice) priceFilter.$gte = options.minPrice;
    if (options.maxPrice) priceFilter.$lte = options.maxPrice;
    queryBuilder = queryBuilder.where('price', priceFilter);
  }
  
  return queryBuilder
    .sort({ score: { $meta: 'textScore' } })
    .populate('createdBy', 'firstName lastName');
};

module.exports = mongoose.model('Product', productSchema);