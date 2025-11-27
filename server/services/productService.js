const mongoose = require('mongoose');
const Product = require('../models/Product');
const Category = require('../models/Category');
const attributeService = require('./attributeService');
const { buildFuzzySearchQuery, calculateRelevanceScore } = require('../utils/fuzzySearch');

const toMeta = ({ total, page, limit }) => {
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const currentPage = Math.min(Math.max(page, 1), totalPages);
  const hasMore = currentPage < totalPages;
  return { total, page: currentPage, limit, totalPages, hasMore };
};

const createSlug = async (name, brandAttributeId) => {
  let brandValue = '';
  if (brandAttributeId && mongoose.Types.ObjectId.isValid(brandAttributeId)) {
    const brandAttr = await attributeService.getAttributeById(brandAttributeId);
    if (brandAttr) {
      brandValue = brandAttr.value;
    }
  }
  const base = `${name || ''}-${brandValue || ''}`
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return base || `product-${Date.now()}`;
};

const ensureCategory = async (categoryId) => {
  if (!categoryId) {
    const error = new Error('Danh mục là bắt buộc');
    error.statusCode = 400;
    throw error;
  }
  if (!mongoose.Types.ObjectId.isValid(categoryId)) {
    const error = new Error('Danh mục không hợp lệ');
    error.statusCode = 400;
    throw error;
  }
  const category = await Category.findById(categoryId);
  if (!category) {
    const error = new Error('Danh mục không tồn tại');
    error.statusCode = 400;
    throw error;
  }
  return category;
};

const productService = {
  async getProducts({ 
    brand,
    gender, 
    origin,
    concentration,
    perfumer,
    scentGroup,
    category, 
    search,
    minPrice,
    maxPrice,
    hasPromotion,
    minViews,
    sortBy = 'createdAt',
    sortOrder = 'desc',
    page = 1, 
    limit = 12 
  }) {
    const numericPage = Math.max(parseInt(page, 10) || 1, 1);
    const numericLimit = Math.max(parseInt(limit, 10) || 12, 1);
    const skip = (numericPage - 1) * numericLimit;

    // Build query with filters
    const query = { isActive: true };

    // Category filter
    if (category && mongoose.Types.ObjectId.isValid(category)) {
      query.category = category;
    }

    // Brand filter - expect ObjectId
    if (brand && mongoose.Types.ObjectId.isValid(brand)) {
      query['attributes.brand'] = brand;
    }

    // Gender filter - expect ObjectId
    if (gender && mongoose.Types.ObjectId.isValid(gender)) {
      query['attributes.gender'] = gender;
    }

    // Origin filter - expect ObjectId
    if (origin && mongoose.Types.ObjectId.isValid(origin)) {
      query['attributes.origin'] = origin;
    }

    // Concentration filter - expect ObjectId
    if (concentration && mongoose.Types.ObjectId.isValid(concentration)) {
      query['attributes.concentration'] = concentration;
    }

    // Perfumer filter - expect ObjectId (optional attribute)
    if (perfumer && mongoose.Types.ObjectId.isValid(perfumer)) {
      query['attributes.perfumer'] = perfumer;
    }

    // ScentGroup filter - expect ObjectId (optional attribute)
    if (scentGroup && mongoose.Types.ObjectId.isValid(scentGroup)) {
      query['attributes.scentGroup'] = scentGroup;
    }

    // Price range filter - use variants.price with aggregation if needed
    // For now, we'll filter after population or use aggregation pipeline
    // This will be handled in post-processing for simplicity
    const priceFilters = {};
    if (minPrice !== undefined) {
      priceFilters.minPrice = Number(minPrice);
    }
    if (maxPrice !== undefined) {
      priceFilters.maxPrice = Number(maxPrice);
    }

    // Promotion filter
    if (hasPromotion === 'true' || hasPromotion === true) {
      query['promotion.isActive'] = true;
    }

    // Views filter
    if (minViews !== undefined) {
      query.views = { $gte: Number(minViews) };
    }

    // Fuzzy search - combine with filters
    let finalQuery = { ...query };
    if (search && search.trim()) {
      const searchQuery = buildFuzzySearchQuery(search.trim());
      if (searchQuery.$or) {
        // Check if we have any filters besides isActive
        const hasFilters = Object.keys(query).some(key => 
          key !== 'isActive' || (key === 'isActive' && Object.keys(query).length > 1)
        );
        
        if (hasFilters) {
          // Combine filters AND search: all filters must match AND search must match
          finalQuery = {
            ...query,
            $and: [searchQuery]
          };
        } else {
          // Only search, no other filters
          finalQuery = {
            isActive: true,
            ...searchQuery
          };
        }
      }
    }

    // Build sort object
    const sortOptions = {};
    switch (sortBy) {
      case 'price':
        // Price sorting will be done after fetching variants
        sortOptions.createdAt = sortOrder === 'asc' ? 1 : -1;
        break;
      case 'views':
        sortOptions.views = sortOrder === 'asc' ? 1 : -1;
        break;
      case 'name':
        sortOptions.name = sortOrder === 'asc' ? 1 : -1;
        break;
      case 'createdAt':
      default:
        sortOptions.createdAt = sortOrder === 'asc' ? 1 : -1;
        break;
    }

    // For fuzzy search with relevance scoring, we need to fetch all matches first
    // For better performance with large datasets, we'll fetch more than needed and score them
    let data;
    let total;

    // Populate attributes paths
    const populatePaths = [
      'attributes.brand',
      'attributes.gender',
      'attributes.origin',
      'attributes.concentration',
      'attributes.perfumer',
      'attributes.scentGroup',
      'category'
    ];

    if (search && search.trim()) {
      // With search: fetch all matching products, score them, then paginate
      data = await Product.find(finalQuery)
        .populate(populatePaths)
        .lean();
      
      // Apply price filter if specified
      if (Object.keys(priceFilters).length > 0) {
        data = data.filter(product => {
          if (!product.variants || product.variants.length === 0) return false;
          const minVariantPrice = Math.min(...product.variants.map(v => v.price));
          const maxVariantPrice = Math.max(...product.variants.map(v => v.price));
          
          if (priceFilters.minPrice !== undefined && maxVariantPrice < priceFilters.minPrice) return false;
          if (priceFilters.maxPrice !== undefined && minVariantPrice > priceFilters.maxPrice) return false;
          return true;
        });
      }
      
      // Score and sort by relevance
      data = data.map(product => ({
        ...product,
        _relevanceScore: calculateRelevanceScore(product, search.trim())
      })).filter(product => product._relevanceScore > 0) // Only keep products with some relevance
      .sort((a, b) => {
        // Sort by relevance score first (descending)
        if (b._relevanceScore !== a._relevanceScore) {
          return b._relevanceScore - a._relevanceScore;
        }
        // Handle price sorting
        if (sortBy === 'price') {
          const aMinPrice = a.variants && a.variants.length > 0 ? Math.min(...a.variants.map(v => v.price)) : 0;
          const bMinPrice = b.variants && b.variants.length > 0 ? Math.min(...b.variants.map(v => v.price)) : 0;
          return sortOrder === 'asc' ? aMinPrice - bMinPrice : bMinPrice - aMinPrice;
        }
        // Fallback to original sort
        if (sortOptions[Object.keys(sortOptions)[0]]) {
          const sortKey = Object.keys(sortOptions)[0];
          const order = sortOptions[sortKey];
          const aVal = a[sortKey] || 0;
          const bVal = b[sortKey] || 0;
          return order === 1 ? aVal - bVal : bVal - aVal;
        }
        return 0;
      });
      
      total = data.length;
      
      // Remove relevance score and apply pagination
      data = data.slice(skip, skip + numericLimit)
        .map(({ _relevanceScore, ...product }) => product);
    } else {
      // Without search: use efficient database pagination
      let products = await Product.find(finalQuery)
        .sort(sortOptions)
        .populate(populatePaths)
        .lean();
      
      // Apply price filter if specified
      if (Object.keys(priceFilters).length > 0) {
        products = products.filter(product => {
          if (!product.variants || product.variants.length === 0) return false;
          const minVariantPrice = Math.min(...product.variants.map(v => v.price));
          const maxVariantPrice = Math.max(...product.variants.map(v => v.price));
          
          if (priceFilters.minPrice !== undefined && maxVariantPrice < priceFilters.minPrice) return false;
          if (priceFilters.maxPrice !== undefined && minVariantPrice > priceFilters.maxPrice) return false;
          return true;
        });
      }
      
      // Handle price sorting
      if (sortBy === 'price') {
        products.sort((a, b) => {
          const aMinPrice = a.variants && a.variants.length > 0 ? Math.min(...a.variants.map(v => v.price)) : 0;
          const bMinPrice = b.variants && b.variants.length > 0 ? Math.min(...b.variants.map(v => v.price)) : 0;
          return sortOrder === 'asc' ? aMinPrice - bMinPrice : bMinPrice - aMinPrice;
        });
      }
      
      total = products.length;
      data = products.slice(skip, skip + numericLimit);
    }

    return {
      meta: toMeta({ total, page: numericPage, limit: numericLimit }),
      data
    };
  },

  async getProductById(id) {
    const product = await Product.findById(id)
      .populate('attributes.brand')
      .populate('attributes.gender')
      .populate('attributes.origin')
      .populate('attributes.concentration')
      .populate('attributes.perfumer')
      .populate('attributes.scentGroup')
      .populate('category')
      .lean();
    if (product) {
      // Increment views
      await Product.findByIdAndUpdate(id, { $inc: { views: 1 } });
      product.views = (product.views || 0) + 1;
    }
    return product;
  },

  async createProduct(productData) {
    const { categoryId, attributes, variants, promotion, ...payload } = productData;
    const name = productData.name.trim();
    
    // Validate and ensure category
    const category = await ensureCategory(categoryId);
    
    // Validate attributes and convert to ObjectIds if needed
    const attributeIds = {};
    const attributeValidations = [
      { key: 'brand', type: 'brand', required: true },
      { key: 'gender', type: 'gender', required: true },
      { key: 'origin', type: 'origin', required: true },
      { key: 'concentration', type: 'concentration', required: true },
      { key: 'perfumer', type: 'perfumer', required: false },
      { key: 'scentGroup', type: 'scentGroup', required: false }
    ];
    
    for (const { key, type, required } of attributeValidations) {
      const attrValue = attributes?.[key];
      if (required && !attrValue) {
        const error = new Error(`${key} là bắt buộc`);
        error.statusCode = 400;
        throw error;
      }
      
      if (attrValue) {
        let attrId = attrValue;
        // If it's a string (value), we need to find or create the attribute
        if (typeof attrValue === 'string' && !mongoose.Types.ObjectId.isValid(attrValue)) {
          // This should not happen in normal flow, but handle it
          const error = new Error(`Attribute ${key} phải là ObjectId hợp lệ`);
          error.statusCode = 400;
          throw error;
        }
        
        // Validate attribute exists and type matches
        const validation = await attributeService.validateAttributeType(attrId, type);
        if (!validation.valid) {
          const error = new Error(validation.error);
          error.statusCode = 400;
          throw error;
        }
        attributeIds[key] = attrId;
      }
    }
    
    // Style is a string, not an ObjectId
    if (attributes?.style) {
      attributeIds.style = attributes.style.trim();
    }
    
    // Validate variants
    if (!variants || !Array.isArray(variants) || variants.length === 0) {
      const error = new Error('Sản phẩm phải có ít nhất một biến thể');
      error.statusCode = 400;
      throw error;
    }
    
    const validVariants = variants.map(v => ({
      volume: v.volume?.trim(),
      price: Number(v.price) || 0
    })).filter(v => v.volume && v.price > 0);
    
    if (validVariants.length === 0) {
      const error = new Error('Phải có ít nhất một biến thể hợp lệ với volume và price > 0');
      error.statusCode = 400;
      throw error;
    }
    
    // Generate slug
    const slug = await createSlug(name, attributeIds.brand);
    
    // Build product object
    const productPayload = {
      name,
      description: productData.description || '',
      attributes: attributeIds,
      variants: validVariants,
      images: productData.images || [],
      slug,
      category: category._id,
      isActive: productData.isActive !== undefined ? productData.isActive : true,
      promotion: promotion || { isActive: false, discountPercent: 0, discountAmount: 0 },
      views: 0
    };
    
    const product = await Product.create(productPayload);
    const populated = await product.populate([
      'attributes.brand',
      'attributes.gender',
      'attributes.origin',
      'attributes.concentration',
      'attributes.perfumer',
      'attributes.scentGroup',
      'category'
    ]);
    return populated.toObject();
  },

  async updateProduct(id, updates) {
    const current = await Product.findById(id)
      .populate('attributes.brand');
    if (!current) {
      return null;
    }

    const updateDoc = {};
    let needsSlugUpdate = false;
    let brandAttributeId = current.attributes.brand?._id || current.attributes.brand;

    // Handle name update
    if (updates.name) {
      updateDoc.name = updates.name.trim();
      needsSlugUpdate = true;
    }

    // Handle attributes update
    if (updates.attributes) {
      const attributeUpdates = {};
      
      const attributeValidations = [
        { key: 'brand', type: 'brand', required: false },
        { key: 'gender', type: 'gender', required: false },
        { key: 'origin', type: 'origin', required: false },
        { key: 'concentration', type: 'concentration', required: false },
        { key: 'perfumer', type: 'perfumer', required: false },
        { key: 'scentGroup', type: 'scentGroup', required: false }
      ];
      
      for (const { key, type } of attributeValidations) {
        if (updates.attributes[key] !== undefined) {
          const attrValue = updates.attributes[key];
          
          if (attrValue === null || attrValue === '') {
            if (['brand', 'gender', 'origin', 'concentration'].includes(key)) {
              // Required attributes cannot be null
              continue;
            }
            attributeUpdates[key] = null;
          } else {
            let attrId = attrValue;
            
            // Validate ObjectId format
            if (!mongoose.Types.ObjectId.isValid(attrId)) {
              const error = new Error(`Attribute ${key} phải là ObjectId hợp lệ`);
              error.statusCode = 400;
              throw error;
            }
            
            // Validate attribute exists and type matches
            const validation = await attributeService.validateAttributeType(attrId, type);
            if (!validation.valid) {
              const error = new Error(validation.error);
              error.statusCode = 400;
              throw error;
            }
            
            attributeUpdates[key] = attrId;
            
            if (key === 'brand') {
              brandAttributeId = attrId;
              needsSlugUpdate = true;
            }
          }
        }
      }
      
      // Handle style (string, not ObjectId)
      if (updates.attributes.style !== undefined) {
        attributeUpdates.style = updates.attributes.style?.trim() || '';
      }
      
      // Apply attribute updates
      for (const [key, value] of Object.entries(attributeUpdates)) {
        updateDoc[`attributes.${key}`] = value;
      }
    }

    // Handle variants update
    if (updates.variants) {
      if (!Array.isArray(updates.variants) || updates.variants.length === 0) {
        const error = new Error('Sản phẩm phải có ít nhất một biến thể');
        error.statusCode = 400;
        throw error;
      }
      
      const validVariants = updates.variants.map(v => ({
        volume: v.volume?.trim(),
        price: Number(v.price) || 0
      })).filter(v => v.volume && v.price > 0);
      
      if (validVariants.length === 0) {
        const error = new Error('Phải có ít nhất một biến thể hợp lệ với volume và price > 0');
        error.statusCode = 400;
        throw error;
      }
      
      updateDoc.variants = validVariants;
    }

    // Handle category update
    if (updates.categoryId) {
      const category = await ensureCategory(updates.categoryId);
      updateDoc.category = category._id;
    }

    // Handle promotion update
    if (updates.promotion !== undefined) {
      updateDoc.promotion = updates.promotion;
    }

    // Handle other fields
    if (updates.description !== undefined) {
      updateDoc.description = updates.description;
    }
    if (updates.images !== undefined) {
      updateDoc.images = updates.images;
    }
    if (updates.isActive !== undefined) {
      updateDoc.isActive = updates.isActive;
    }

    // Update slug if needed
    if (needsSlugUpdate) {
      const nextName = updates.name ? updates.name.trim() : current.name;
      updateDoc.slug = await createSlug(nextName, brandAttributeId);
    }

    const updated = await Product.findByIdAndUpdate(
      id,
      { $set: updateDoc },
      { new: true, runValidators: true }
    ).populate([
      'attributes.brand',
      'attributes.gender',
      'attributes.origin',
      'attributes.concentration',
      'attributes.perfumer',
      'attributes.scentGroup',
      'category'
    ]).lean();

    return updated;
  }
};

module.exports = productService;

