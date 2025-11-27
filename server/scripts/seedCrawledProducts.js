require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');

// Import database connection
require('../utils/init.mongodb');

// Import models from models directory
const Category = require('../models/Category');
const Attribute = require('../models/Attribute');
const Product = require('../models/Product');

// =========================================================
// Configuration
// =========================================================

// Category name mapping to slug
const CATEGORY_SLUG_MAP = {
  'Nước hoa nam': 'nuoc-hoa-nam',
  'Nước hoa nữ': 'nuoc-hoa-nu',
  'Nước hoa unisex': 'nuoc-hoa-unisex',
  'Nước hoa niche': 'nuoc-hoa-niche'
};

// Cache để lưu ObjectId đã tạo (tránh query lại database)
const cache = {
  categories: new Map(), // key: categoryName -> value: ObjectId
  attributes: new Map()  // key: "type:value" -> value: ObjectId
};

// =========================================================
// Helper Functions
// =========================================================

// Convert category name to slug
function categoryNameToSlug(categoryName) {
  return CATEGORY_SLUG_MAP[categoryName] || categoryName.toLowerCase().replace(/\s+/g, '-');
}

// Get or create category (with cache)
async function getOrCreateCategory(categoryName) {
  // Check cache first
  if (cache.categories.has(categoryName)) {
    return cache.categories.get(categoryName);
  }

  const slug = categoryNameToSlug(categoryName);
  
  // Try to find existing category
  let category = await Category.findOne({ 
    $or: [
      { name: categoryName },
      { slug: slug }
    ]
  });
  
  // Create if not exists
  if (!category) {
    category = new Category({
      name: categoryName,
      slug: slug
    });
    await category.save();
    console.log(`Created category: ${categoryName} (${slug})`);
  } else {
    console.log(`Found existing category: ${categoryName}`);
  }

  // Store in cache
  cache.categories.set(categoryName, category._id);
  return category._id;
}

// Generate promotion data randomly
function generatePromotion() {
  // 15% chance of having promotion
  if (Math.random() > 0.15) {
    return {
      isActive: false,
      discountPercent: 0,
      discountAmount: 0
    };
  }

  // Randomly choose between discount percent or discount amount
  const usePercent = Math.random() > 0.5;
  
  if (usePercent) {
    // Discount percent: 5-30%
    const discountPercent = Math.floor(Math.random() * 26) + 5;
    return {
      isActive: true,
      discountPercent,
      discountAmount: 0
    };
  } else {
    // Discount amount: will be calculated based on product price in processProduct
    return {
      isActive: true,
      discountPercent: 0,
      discountAmount: 0 // Will be set based on variant prices
    };
  }
}

// Create slug from name and brand
function createSlug(name, brandValue) {
  const base = `${name || ''}-${brandValue || ''}`
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return base || `product-${Date.now()}`;
}

// Get or create attribute (with cache)
async function getOrCreateAttribute(type, value) {
  // Skip if value is empty or null
  if (!value || value.trim() === '' || value === '&nbsp;') {
    return null;
  }

  const cacheKey = `${type}:${value.trim()}`;
  
  // Check cache first
  if (cache.attributes.has(cacheKey)) {
    return cache.attributes.get(cacheKey);
  }

  // Try to find existing attribute
  let attribute = await Attribute.findOne({ 
    type: type,
    value: value.trim()
  });
  
  // Create if not exists
  if (!attribute) {
    attribute = new Attribute({
      type: type,
      value: value.trim()
    });
    await attribute.save();
    console.log(`Created attribute: ${type} = ${value.trim()}`);
  } else {
    console.log(`Found existing attribute: ${type} = ${value.trim()}`);
  }

  // Store in cache
  cache.attributes.set(cacheKey, attribute._id);
  return attribute._id;
}

// Process a single product
async function processProduct(productData, index, total) {
  try {
    console.log(`\n[${index + 1}/${total}] Processing: ${productData.name}`);

    // Get or create category
    const categoryId = await getOrCreateCategory(productData.categoryName);
    
    // Build attributes object with ObjectIds
    // Required attributes: brand, gender, origin, concentration
    const attributes = {};
    
    // Required attributes - skip product if missing
    if (!productData.attributes?.brand) {
      console.log(`Skipping product: missing brand - ${productData.name}`);
      return { skipped: true, reason: 'Missing required attribute: brand' };
    }
    attributes.brand = await getOrCreateAttribute('brand', productData.attributes.brand);
    
    if (!productData.attributes?.gender) {
      console.log(`Skipping product: missing gender - ${productData.name}`);
      return { skipped: true, reason: 'Missing required attribute: gender' };
    }
    attributes.gender = await getOrCreateAttribute('gender', productData.attributes.gender);
    
    if (!productData.attributes?.origin) {
      console.log(`Skipping product: missing origin - ${productData.name}`);
      return { skipped: true, reason: 'Missing required attribute: origin' };
    }
    attributes.origin = await getOrCreateAttribute('origin', productData.attributes.origin);
    
    if (!productData.attributes?.concentration) {
      console.log(`Skipping product: missing concentration - ${productData.name}`);
      return { skipped: true, reason: 'Missing required attribute: concentration' };
    }
    attributes.concentration = await getOrCreateAttribute('concentration', productData.attributes.concentration);
    
    // Optional attributes
    if (productData.attributes?.perfumer) {
      const perfumerId = await getOrCreateAttribute('perfumer', productData.attributes.perfumer);
      if (perfumerId) {
        attributes.perfumer = perfumerId;
      }
    }
    
    if (productData.attributes?.scentGroup) {
      const scentGroupId = await getOrCreateAttribute('scentGroup', productData.attributes.scentGroup);
      if (scentGroupId) {
        attributes.scentGroup = scentGroupId;
      }
    }
    
    // Style is a string, not an ObjectId
    if (productData.attributes?.style) {
      attributes.style = productData.attributes.style;
    }
    
    // Validate required attributes were created
    if (!attributes.brand || !attributes.gender || !attributes.origin || !attributes.concentration) {
      console.log(`Skipping product: failed to create required attributes - ${productData.name}`);
      return { skipped: true, reason: 'Failed to create required attributes' };
    }

    // Check if product already exists by name
    const existingProduct = await Product.findOne({ name: productData.name });
    
    if (existingProduct) {
      console.log(`Skipping existing product: ${productData.name}`);
      return { skipped: true, product: existingProduct };
    }

    // Prepare variants (only volume and price, skip sku and stock)
    const variants = (productData.variants || []).map(variant => ({
      volume: variant.volume || '',
      price: variant.price || 0
    })).filter(v => v.volume && v.price > 0); // Filter out invalid variants

    if (variants.length === 0) {
      console.log(`Skipping product with no valid variants: ${productData.name}`);
      return { skipped: true, reason: 'No valid variants' };
    }

    // Generate promotion
    let promotion = generatePromotion();
    
    // If using discount amount, calculate based on average variant price
    if (promotion.isActive && promotion.discountPercent === 0) {
      const avgPrice = variants.reduce((sum, v) => sum + v.price, 0) / variants.length;
      // Discount amount: 5-15% of average price
      promotion.discountAmount = Math.floor(avgPrice * (0.05 + Math.random() * 0.10));
    }

    // Generate slug - need brand value for slug
    let brandValue = '';
    if (attributes.brand) {
      const brandAttr = await Attribute.findById(attributes.brand);
      if (brandAttr) {
        brandValue = brandAttr.value;
      }
    }
    const slug = createSlug(productData.name, brandValue);

    // Create product
    const product = new Product({
      name: productData.name,
      description: productData.description || '',
      category: categoryId,
      attributes,
      variants: variants,
      images: productData.images || [],
      slug,
      isActive: productData.isActive !== false,
      promotion,
      views: 0
    });

    await product.save();
    console.log(`Imported product: ${productData.name}`);
    return { skipped: false, product };
  } catch (error) {
    console.error(`Error processing product ${productData.name}:`, error.message);
    if (error.code === 11000) {
      console.error(`   -> Duplicate key error, product may already exist`);
    }
    return { error: error.message };
  }
}

// =========================================================
// Main Function
// =========================================================
async function main() {
  try {
    // Wait for MongoDB connection to be ready
    // init.mongodb.js is already required at top, connection should be starting
    if (mongoose.connection.readyState === 0) {
      // Connection not started yet, wait for it
      await new Promise((resolve, reject) => {
        const timeout = setTimeout(() => {
          reject(new Error('MongoDB connection timeout after 10 seconds'));
        }, 10000);
        
        mongoose.connection.once('connected', () => {
          clearTimeout(timeout);
          resolve();
        });
        
        mongoose.connection.once('error', (err) => {
          clearTimeout(timeout);
          reject(err);
        });
      });
    }
    
    // Wait until connection is ready (state 1 = connected)
    while (mongoose.connection.readyState !== 1) {
      await new Promise(resolve => setTimeout(resolve, 100));
      if (mongoose.connection.readyState === 0) {
        throw new Error('MongoDB connection failed');
      }
    }
    
    console.log('Connected to MongoDB\n');

    // Read crawled products file
    const filePath = path.join(__dirname, 'crawled_products.json');
    
    if (!fs.existsSync(filePath)) {
      console.error(`File not found: ${filePath}`);
      console.log('\nPlease make sure crawled_products.json exists in the scripts directory.');
      console.log('   Run: npm run crawl (in scripts directory)');
      process.exit(1);
    }

    console.log(`Reading file: ${filePath}`);
    const fileContent = fs.readFileSync(filePath, 'utf8');
    const products = JSON.parse(fileContent);
    
    if (!Array.isArray(products)) {
      throw new Error('JSON file must contain an array of products');
    }

    console.log(`Found ${products.length} products to import\n`);

    let successCount = 0;
    let skippedCount = 0;
    let errorCount = 0;

    // Process each product
    for (let i = 0; i < products.length; i++) {
      const product = products[i];
      const result = await processProduct(product, i, products.length);
      
      if (result.error) {
        errorCount++;
      } else if (result.skipped) {
        skippedCount++;
      } else {
        successCount++;
      }
    }

    // Print summary
    console.log(`\n${'='.repeat(60)}`);
    console.log(`Import Summary:`);
    console.log(`   Success: ${successCount}`);
    console.log(`   Skipped: ${skippedCount}`);
    console.log(`   Errors: ${errorCount}`);
    console.log(`   Total: ${products.length}`);
    console.log(`\nCache Statistics:`);
    console.log(`   Categories cached: ${cache.categories.size}`);
    console.log(`   Attributes cached: ${cache.attributes.size}`);
    console.log(`${'='.repeat(60)}\n`);

    // Close connection
    await mongoose.connection.close();
    console.log('Import completed!');
    process.exit(0);
  } catch (error) {
    console.error('Fatal error:', error);
    if (mongoose.connection.readyState === 1) {
      await mongoose.connection.close();
    }
    process.exit(1);
  }
}

// Run if executed directly
if (require.main === module) {
  main();
}

module.exports = {
  getOrCreateCategory,
  getOrCreateAttribute,
  processProduct
};
