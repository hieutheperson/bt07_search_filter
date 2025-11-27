/* eslint-disable no-console */
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const Product = require('../models/Product');
const Category = require('../models/Category');
const { MONGO_URI } = require('../config');

const DATA_PATH = path.join(__dirname, '..', 'crawled_products.json');
const DEFAULT_CATEGORY = 'Khác';

const createSlug = (name, brand) => {
  const base = `${name || ''}-${brand || ''}`
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return base || `product-${Date.now()}`;
};

const createCategorySlug = (name) => {
  return (name || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
};

async function connectMongo() {
  if (!MONGO_URI) {
    throw new Error('MONGO_URI is not defined in environment variables');
  }
  await mongoose.connect(MONGO_URI);
  console.log('✅ Connected to MongoDB');
}

function loadProductsFromFile() {
  const file = fs.readFileSync(DATA_PATH, 'utf-8');
  return JSON.parse(file);
}

function normalizeProduct(product) {
  const images = (product.images || []).filter(Boolean);
  return {
    name: product.name?.trim(),
    description: product.description,
    attributes: {
      brand: product.attributes?.brand || 'Không rõ',
      gender: product.attributes?.gender || 'Unisex',
      origin: product.attributes?.origin || 'Không rõ',
      concentration: product.attributes?.concentration || 'N/A',
      style: product.attributes?.style || 'Đa dạng',
      ...(product.attributes?.scentGroup ? { scentGroup: product.attributes.scentGroup } : {})
    },
    images: images.length ? images : ['https://placehold.co/600x800?text=No+Image'],
    isActive: product.isActive !== undefined ? product.isActive : true,
    categoryName: product.categoryName?.trim() || DEFAULT_CATEGORY
  };
}

const categoryCache = new Map();

async function getOrCreateCategoryId(name) {
  const safeName = name || DEFAULT_CATEGORY;
  const slug = createCategorySlug(safeName) || createCategorySlug(DEFAULT_CATEGORY);

  if (categoryCache.has(slug)) {
    return categoryCache.get(slug);
  }

  const existing = await Category.findOne({ slug }).lean();
  if (existing) {
    categoryCache.set(slug, existing._id);
    return existing._id;
  }

  const created = await Category.create({ name: safeName, slug });
  categoryCache.set(slug, created._id);
  return created._id;
}

async function importProducts() {
  await connectMongo();
  const rawProducts = loadProductsFromFile();
  let created = 0;
  let updated = 0;

  for (const rawProduct of rawProducts) {
    const normalized = normalizeProduct(rawProduct);
    if (!normalized.name || !normalized.attributes.brand) {
      console.warn(`⚠️  Skipping product due to missing required fields: ${rawProduct.name}`);
      continue;
    }

    normalized.slug = createSlug(normalized.name, normalized.attributes.brand);
    const categoryId = await getOrCreateCategoryId(normalized.categoryName);
    normalized.category = categoryId;
    delete normalized.categoryName;

    const result = await Product.findOneAndUpdate(
      { slug: normalized.slug },
      { $set: normalized },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    if (result.createdAt.getTime() === result.updatedAt.getTime()) {
      created += 1;
    } else {
      updated += 1;
    }
  }

  console.log(`✅ Import completed. Created: ${created}, Updated: ${updated}`);
  await mongoose.disconnect();
  process.exit(0);
}

importProducts().catch((error) => {
  console.error('❌ Import failed:', error);
  mongoose.disconnect().finally(() => process.exit(1));
});

