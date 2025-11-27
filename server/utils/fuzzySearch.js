/**
 * Fuzzy Search Utilities
 * Implements Levenshtein distance and fuzzy matching algorithms
 */

/**
 * Calculate Levenshtein distance between two strings
 */
function levenshteinDistance(str1, str2) {
  const m = str1.length;
  const n = str2.length;
  const dp = Array(m + 1).fill(null).map(() => Array(n + 1).fill(0));

  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (str1[i - 1].toLowerCase() === str2[j - 1].toLowerCase()) {
        dp[i][j] = dp[i - 1][j - 1];
      } else {
        dp[i][j] = Math.min(
          dp[i - 1][j] + 1,      // deletion
          dp[i][j - 1] + 1,      // insertion
          dp[i - 1][j - 1] + 1   // substitution
        );
      }
    }
  }

  return dp[m][n];
}

/**
 * Calculate similarity score between two strings (0-1, where 1 is identical)
 */
function similarity(str1, str2) {
  if (!str1 || !str2) return 0;
  if (str1 === str2) return 1;
  
  const maxLength = Math.max(str1.length, str2.length);
  if (maxLength === 0) return 1;
  
  const distance = levenshteinDistance(str1, str2);
  return 1 - (distance / maxLength);
}

/**
 * Normalize Vietnamese text for better matching
 */
function normalizeText(text) {
  if (!text) return '';
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Remove diacritics
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .trim();
}

/**
 * Check if search term matches text using fuzzy matching
 */
function fuzzyMatch(searchTerm, text, threshold = 0.6) {
  if (!searchTerm || !text) return false;
  
  const normalizedSearch = normalizeText(searchTerm);
  const normalizedText = normalizeText(text);
  
  // Exact match (case-insensitive)
  if (normalizedText.includes(normalizedSearch)) {
    return true;
  }
  
  // Fuzzy match using similarity
  const sim = similarity(normalizedSearch, normalizedText);
  if (sim >= threshold) {
    return true;
  }
  
  // Check if any word in search term matches any word in text
  const searchWords = normalizedSearch.split(/\s+/).filter(w => w.length > 0);
  const textWords = normalizedText.split(/\s+/).filter(w => w.length > 0);
  
  for (const searchWord of searchWords) {
    for (const textWord of textWords) {
      if (textWord.includes(searchWord) || searchWord.includes(textWord)) {
        return true;
      }
      if (similarity(searchWord, textWord) >= threshold) {
        return true;
      }
    }
  }
  
  return false;
}

/**
 * Get attribute value (handles both ObjectId and populated object)
 */
function getAttributeValue(attribute) {
  if (!attribute) return '';
  // If it's a populated object, get the value property
  if (typeof attribute === 'object' && attribute.value) {
    return attribute.value;
  }
  // If it's a string, return it directly
  if (typeof attribute === 'string') {
    return attribute;
  }
  return '';
}

/**
 * Score a product based on search term relevance
 */
function calculateRelevanceScore(product, searchTerm) {
  if (!searchTerm) return 0;
  
  const normalizedSearch = normalizeText(searchTerm);
  let score = 0;
  
  // Name match (highest weight)
  if (product.name) {
    const nameNorm = normalizeText(product.name);
    if (nameNorm.includes(normalizedSearch)) {
      score += 100;
    } else {
      const sim = similarity(normalizedSearch, nameNorm);
      score += sim * 80;
    }
  }
  
  // Brand match (handles populated attribute)
  if (product.attributes?.brand) {
    const brandValue = getAttributeValue(product.attributes.brand);
    if (brandValue) {
      const brandNorm = normalizeText(brandValue);
      if (brandNorm.includes(normalizedSearch)) {
        score += 50;
      } else {
        const sim = similarity(normalizedSearch, brandNorm);
        score += sim * 30;
      }
    }
  }
  
  // Other attribute matches
  const attributeFields = ['origin', 'concentration', 'perfumer', 'scentGroup'];
  for (const field of attributeFields) {
    if (product.attributes?.[field]) {
      const attrValue = getAttributeValue(product.attributes[field]);
      if (attrValue) {
        const attrNorm = normalizeText(attrValue);
        if (attrNorm.includes(normalizedSearch)) {
          score += 30;
        } else {
          const sim = similarity(normalizedSearch, attrNorm);
          score += sim * 20;
        }
      }
    }
  }
  
  // Description match
  if (product.description) {
    // Remove HTML tags for better matching
    const plainDesc = product.description.replace(/<[^>]*>/g, ' ');
    const descNorm = normalizeText(plainDesc);
    if (descNorm.includes(normalizedSearch)) {
      score += 20;
    }
  }
  
  return score;
}

/**
 * Build MongoDB query with fuzzy search support
 * Note: Since attributes are now ObjectIds, we can only search on name, description, and slug
 * Attribute matching will be done in post-processing after population using calculateRelevanceScore
 */
function buildFuzzySearchQuery(searchTerm) {
  if (!searchTerm || searchTerm.trim() === '') {
    return {};
  }
  
  const normalizedSearch = normalizeText(searchTerm);
  const searchWords = normalizedSearch.split(/\s+/).filter(w => w.length > 0);
  
  // Use regex pattern for basic matching
  // Note: attributes.brand is now ObjectId, so we can't search it directly
  // Attribute matching will be done after population in productService
  const regexPattern = searchWords.join('|');
  
  return {
    $or: [
      { name: { $regex: regexPattern, $options: 'i' } },
      { description: { $regex: regexPattern, $options: 'i' } },
      { slug: { $regex: regexPattern, $options: 'i' } }
    ]
  };
}


module.exports = {
  levenshteinDistance,
  similarity,
  normalizeText,
  fuzzyMatch,
  calculateRelevanceScore,
  buildFuzzySearchQuery
};

