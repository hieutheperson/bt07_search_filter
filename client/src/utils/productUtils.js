/**
 * Utility functions for working with products
 */

/**
 * Get attribute value from attribute object or ObjectId
 * Handles both populated objects and ObjectId strings
 * @param {Object|string|null|undefined} attr - Attribute object with {_id, value} or ObjectId string
 * @returns {string} - The attribute value or empty string
 */
export function getAttributeValue(attr) {
  // Handle null, undefined, or empty values
  if (!attr) return '';
  
  // Handle populated attribute object
  if (typeof attr === 'object') {
    // If it's an object with a value property, return it
    if (attr.value !== undefined && attr.value !== null) {
      return String(attr.value);
    }
    // If it's an ObjectId object but not populated, return empty string
    if (attr._id && !attr.value) {
      return '';
    }
    // If it's an empty object, return empty string
    return '';
  }
  
  // Handle string (could be ObjectId string or plain value)
  if (typeof attr === 'string') {
    return attr;
  }
  
  // Fallback for any other type
  return '';
}

/**
 * Format price in Vietnamese currency
 * @param {number} amount - Price amount
 * @returns {string} - Formatted price string
 */
export function formatPrice(amount) {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND'
  }).format(amount);
}

/**
 * Calculate final price with promotion applied
 * @param {number} basePrice - Base price
 * @param {Object} promotion - Promotion object
 * @returns {number} - Final price after discount
 */
export function calculateFinalPrice(basePrice, promotion) {
  if (!promotion?.isActive) return basePrice;
  
  const discountPercent = promotion.discountPercent || 0;
  const discountAmount = promotion.discountAmount || 0;
  
  const priceAfterPercent = basePrice * (1 - discountPercent / 100);
  const finalPrice = Math.max(0, priceAfterPercent - discountAmount);
  
  return finalPrice;
}

/**
 * Get price range from variants
 * @param {Array} variants - Array of variant objects
 * @returns {Object} - {min, max, hasMultiple}
 */
export function getPriceRange(variants) {
  if (!variants || variants.length === 0) {
    return { min: 0, max: 0, hasMultiple: false };
  }
  
  const prices = variants.map(v => v.price || 0).filter(p => p > 0);
  if (prices.length === 0) {
    return { min: 0, max: 0, hasMultiple: false };
  }
  
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  
  return {
    min,
    max,
    hasMultiple: min !== max
  };
}

