const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Product = require('../models/Product');
require('dotenv').config();

const seedData = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ecommerce', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log('Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Product.deleteMany({});
    console.log('Cleared existing data');

    // Create admin user
    const adminUser = new User({
      firstName: 'Admin',
      lastName: 'User',
      email: 'admin@ecommerce.com',
      password: 'Admin123!',
      role: 'admin',
      isActive: true,
      emailVerified: true
    });

    await adminUser.save();
    console.log('Created admin user:', adminUser.email);

    // Create demo users
    const demoUsers = [
      {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@example.com',
        password: 'User123!',
        role: 'user',
        isActive: true,
        emailVerified: true
      },
      {
        firstName: 'Jane',
        lastName: 'Smith',
        email: 'jane.smith@example.com',
        password: 'User123!',
        role: 'user',
        isActive: true,
        emailVerified: true
      }
    ];

    for (const userData of demoUsers) {
      const user = new User(userData);
      await user.save();
      console.log('Created demo user:', user.email);
    }

    // Create demo products
    const demoProducts = [
      {
        name: 'Wireless Bluetooth Headphones',
        description: 'High-quality wireless headphones with noise cancellation and premium sound quality. Perfect for music lovers and professionals.',
        shortDescription: 'Premium wireless headphones with noise cancellation',
        sku: 'WBH-001',
        category: 'Electronics',
        subcategory: 'Audio',
        brand: 'AudioTech',
        price: 199.99,
        compareAtPrice: 249.99,
        stock: 50,
        weight: { value: 0.3, unit: 'kg' },
        dimensions: { length: 18, width: 15, height: 8, unit: 'cm' },
        tags: ['wireless', 'bluetooth', 'headphones', 'noise-cancelling', 'premium'],
        seo: {
          title: 'Wireless Bluetooth Headphones - AudioTech',
          description: 'Premium wireless headphones with noise cancellation. High-quality sound for music and calls.',
          keywords: ['wireless headphones', 'bluetooth', 'noise cancelling', 'premium audio']
        },
        images: [
          {
            url: '/images/headphones-main.jpg',
            alt: 'Wireless Bluetooth Headphones',
            isPrimary: true
          },
          {
            url: '/images/headphones-side.jpg',
            alt: 'Headphones Side View',
            isPrimary: false
          }
        ],
        createdBy: adminUser._id,
        status: 'active',
        featured: true
      },
      {
        name: 'Smart Fitness Watch',
        description: 'Advanced fitness tracker with heart rate monitoring, GPS, and 7-day battery life. Track your health and stay connected.',
        shortDescription: 'Smart fitness tracker with GPS and heart rate monitoring',
        sku: 'SFW-002',
        category: 'Electronics',
        subcategory: 'Wearables',
        brand: 'FitTech',
        price: 299.99,
        compareAtPrice: 349.99,
        stock: 30,
        weight: { value: 0.05, unit: 'kg' },
        dimensions: { length: 4.5, width: 3.8, height: 1.2, unit: 'cm' },
        tags: ['fitness', 'smartwatch', 'heart-rate', 'GPS', 'health'],
        seo: {
          title: 'Smart Fitness Watch - FitTech',
          description: 'Advanced fitness tracker with heart rate monitoring, GPS, and 7-day battery life.',
          keywords: ['fitness watch', 'smartwatch', 'heart rate', 'GPS tracker', 'health monitor']
        },
        images: [
          {
            url: '/images/smartwatch-main.jpg',
            alt: 'Smart Fitness Watch',
            isPrimary: true
          },
          {
            url: '/images/smartwatch-features.jpg',
            alt: 'Smartwatch Features',
            isPrimary: false
          }
        ],
        createdBy: adminUser._id,
        status: 'active',
        featured: true
      },
      {
        name: 'Organic Cotton T-Shirt',
        description: 'Comfortable and sustainable organic cotton t-shirt. Perfect for casual wear and daily activities.',
        shortDescription: 'Comfortable organic cotton t-shirt',
        sku: 'OCT-003',
        category: 'Clothing',
        subcategory: 'Tops',
        brand: 'EcoWear',
        price: 29.99,
        compareAtPrice: 39.99,
        stock: 100,
        weight: { value: 0.2, unit: 'kg' },
        dimensions: { length: 70, width: 50, height: 2, unit: 'cm' },
        tags: ['organic', 'cotton', 't-shirt', 'sustainable', 'casual'],
        seo: {
          title: 'Organic Cotton T-Shirt - EcoWear',
          description: 'Comfortable and sustainable organic cotton t-shirt. Perfect for casual wear.',
          keywords: ['organic cotton', 't-shirt', 'sustainable clothing', 'casual wear']
        },
        images: [
          {
            url: '/images/tshirt-main.jpg',
            alt: 'Organic Cotton T-Shirt',
            isPrimary: true
          }
        ],
        variants: [
          {
            name: 'Small',
            sku: 'OCT-003-S',
            price: 29.99,
            stock: 25,
            attributes: { size: 'S' }
          },
          {
            name: 'Medium',
            sku: 'OCT-003-M',
            price: 29.99,
            stock: 30,
            attributes: { size: 'M' }
          },
          {
            name: 'Large',
            sku: 'OCT-003-L',
            price: 29.99,
            stock: 25,
            attributes: { size: 'L' }
          },
          {
            name: 'Extra Large',
            sku: 'OCT-003-XL',
            price: 29.99,
            stock: 20,
            attributes: { size: 'XL' }
          }
        ],
        createdBy: adminUser._id,
        status: 'active',
        featured: false
      },
      {
        name: 'Stainless Steel Water Bottle',
        description: 'Insulated stainless steel water bottle that keeps drinks cold for 24 hours or hot for 12 hours. Eco-friendly and durable.',
        shortDescription: 'Insulated stainless steel water bottle',
        sku: 'SSWB-004',
        category: 'Home & Garden',
        subcategory: 'Kitchen',
        brand: 'EcoLife',
        price: 24.99,
        compareAtPrice: 29.99,
        stock: 75,
        weight: { value: 0.4, unit: 'kg' },
        dimensions: { length: 25, width: 7, height: 7, unit: 'cm' },
        tags: ['stainless steel', 'water bottle', 'insulated', 'eco-friendly', 'durable'],
        seo: {
          title: 'Stainless Steel Water Bottle - EcoLife',
          description: 'Insulated stainless steel water bottle. Keeps drinks cold for 24 hours, hot for 12 hours.',
          keywords: ['water bottle', 'stainless steel', 'insulated', 'eco-friendly', 'durable']
        },
        images: [
          {
            url: '/images/waterbottle-main.jpg',
            alt: 'Stainless Steel Water Bottle',
            isPrimary: true
          }
        ],
        createdBy: adminUser._id,
        status: 'active',
        featured: true
      },
      {
        name: 'Yoga Mat Premium',
        description: 'High-quality yoga mat with excellent grip and cushioning. Perfect for yoga, pilates, and exercise routines.',
        shortDescription: 'Premium yoga mat with excellent grip',
        sku: 'YMP-005',
        category: 'Sports',
        subcategory: 'Fitness',
        brand: 'ZenFit',
        price: 49.99,
        compareAtPrice: 59.99,
        stock: 40,
        weight: { value: 1.2, unit: 'kg' },
        dimensions: { length: 183, width: 61, height: 0.6, unit: 'cm' },
        tags: ['yoga', 'mat', 'fitness', 'exercise', 'cushioning'],
        seo: {
          title: 'Premium Yoga Mat - ZenFit',
          description: 'High-quality yoga mat with excellent grip and cushioning. Perfect for yoga and exercise.',
          keywords: ['yoga mat', 'fitness', 'exercise', 'premium mat', 'yoga equipment']
        },
        images: [
          {
            url: '/images/yogamat-main.jpg',
            alt: 'Premium Yoga Mat',
            isPrimary: true
          }
        ],
        createdBy: adminUser._id,
        status: 'active',
        featured: false
      },
      {
        name: 'Wireless Phone Charger',
        description: 'Fast wireless charging pad compatible with all Qi-enabled devices. Sleek design with LED indicator.',
        shortDescription: 'Fast wireless charging pad for Qi devices',
        sku: 'WPC-006',
        category: 'Electronics',
        subcategory: 'Accessories',
        brand: 'ChargeTech',
        price: 34.99,
        compareAtPrice: 44.99,
        stock: 60,
        weight: { value: 0.15, unit: 'kg' },
        dimensions: { length: 10, width: 10, height: 1, unit: 'cm' },
        tags: ['wireless', 'charger', 'qi', 'fast charging', 'phone accessories'],
        seo: {
          title: 'Wireless Phone Charger - ChargeTech',
          description: 'Fast wireless charging pad for Qi-enabled devices. Sleek design with LED indicator.',
          keywords: ['wireless charger', 'phone charger', 'qi charger', 'fast charging']
        },
        images: [
          {
            url: '/images/wirelesscharger-main.jpg',
            alt: 'Wireless Phone Charger',
            isPrimary: true
          }
        ],
        createdBy: adminUser._id,
        status: 'active',
        featured: false
      },
      {
        name: 'Coffee Maker Deluxe',
        description: 'Programmable coffee maker with thermal carafe. Brew perfect coffee every time with customizable settings.',
        shortDescription: 'Programmable coffee maker with thermal carafe',
        sku: 'CMD-007',
        category: 'Home & Garden',
        subcategory: 'Kitchen',
        brand: 'BrewMaster',
        price: 89.99,
        compareAtPrice: 109.99,
        stock: 25,
        weight: { value: 2.5, unit: 'kg' },
        dimensions: { length: 30, width: 18, height: 35, unit: 'cm' },
        tags: ['coffee maker', 'programmable', 'thermal carafe', 'coffee', 'kitchen appliance'],
        seo: {
          title: 'Coffee Maker Deluxe - BrewMaster',
          description: 'Programmable coffee maker with thermal carafe. Brew perfect coffee every time.',
          keywords: ['coffee maker', 'programmable coffee', 'thermal carafe', 'kitchen appliance']
        },
        images: [
          {
            url: '/images/coffeemaker-main.jpg',
            alt: 'Coffee Maker Deluxe',
            isPrimary: true
          }
        ],
        createdBy: adminUser._id,
        status: 'active',
        featured: false
      },
      {
        name: 'Running Shoes Pro',
        description: 'Professional running shoes with advanced cushioning and breathability. Designed for comfort and performance.',
        shortDescription: 'Professional running shoes with advanced cushioning',
        sku: 'RSP-008',
        category: 'Clothing',
        subcategory: 'Footwear',
        brand: 'RunTech',
        price: 129.99,
        compareAtPrice: 149.99,
        stock: 45,
        weight: { value: 0.8, unit: 'kg' },
        dimensions: { length: 30, width: 12, height: 10, unit: 'cm' },
        tags: ['running shoes', 'athletic', 'cushioning', 'breathable', 'performance'],
        seo: {
          title: 'Running Shoes Pro - RunTech',
          description: 'Professional running shoes with advanced cushioning and breathability.',
          keywords: ['running shoes', 'athletic shoes', 'cushioning', 'performance shoes']
        },
        images: [
          {
            url: '/images/runningshoes-main.jpg',
            alt: 'Running Shoes Pro',
            isPrimary: true
          }
        ],
        variants: [
          {
            name: 'Size 8',
            sku: 'RSP-008-8',
            price: 129.99,
            stock: 10,
            attributes: { size: '8' }
          },
          {
            name: 'Size 9',
            sku: 'RSP-008-9',
            price: 129.99,
            stock: 12,
            attributes: { size: '9' }
          },
          {
            name: 'Size 10',
            sku: 'RSP-008-10',
            price: 129.99,
            stock: 15,
            attributes: { size: '10' }
          },
          {
            name: 'Size 11',
            sku: 'RSP-008-11',
            price: 129.99,
            stock: 8,
            attributes: { size: '11' }
          }
        ],
        createdBy: adminUser._id,
        status: 'active',
        featured: true
      }
    ];

    for (const productData of demoProducts) {
      const product = new Product(productData);
      await product.save();
      console.log('Created product:', product.name);
    }

    console.log('\n✅ Database seeded successfully!');
    console.log('\n📧 Admin Login Credentials:');
    console.log('   Email: admin@ecommerce.com');
    console.log('   Password: Admin123!');
    console.log('\n👤 Demo User Credentials:');
    console.log('   Email: john.doe@example.com');
    console.log('   Password: User123!');
    console.log('\n📊 Created:');
    console.log('   • 1 Admin user');
    console.log('   • 2 Demo users');
    console.log('   • 8 Demo products');
    console.log('\n🚀 You can now start the application!');

  } catch (error) {
    console.error('Error seeding database:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
};

// Run the seed function
seedData();