export const formatPrice = (price, currency = '₹') => {
  if (typeof price !== 'number' || price < 0) {
    return `${currency}0`;
  }
  return `${currency}${price.toLocaleString('en-IN')}`;
};
export const getProductImage = (product) => {
  if (product && product.image_path && product.image_path.trim() !== '') {
    return product.image_path;
  }
  const productId = product ? encodeURIComponent(product.product_name.substring(0, 10)) : 'Product';
  return `https://via.placeholder.com/200x200/E5E5EA/8E8E93?text=${productId}`;
};
export const getProductImageWithFallback = (product) => {
  if (product && product.image_path && product.image_path.trim() !== '') {
    return product.image_path;
  }
  const categoryColors = {
    'healthtech and wellness': 'A8E6CF/2E8B57', // Green theme
    'electronics': '87CEEB/4682B4', // Blue theme
    'fitness': 'FFB6C1/DC143C', // Red theme
    'default': 'E5E5EA/8E8E93' // Gray theme
  };
  return `https://picsum.photos/200`;
};
export const isValidProduct = (product) => {
  if (!product || typeof product !== 'object') {
    return false;
  }
  const requiredFields = ['brand', 'product_name', 'price', 'category', 'description'];
  return requiredFields.every(field => {
    const value = product[field];
    if (field === 'price') {
      return typeof value === 'number' && value >= 0;
    }
    return typeof value === 'string' && value.trim() !== '';
  });
};
export const sanitizeInput = (input) => {
  if (typeof input !== 'string') {
    return '';
  }
  return input.trim().replace(/\s+/g, ' ');
};
export const debounce = (func, delay) => {
  let timeoutId;
  return (...args) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func.apply(null, args), delay);
  };
};
export const generateId = () => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};
export const isValidRecommendation = (recommendation) => {
  if (!recommendation || typeof recommendation !== 'object') {
    return false;
  }
  const { product, explanation, relevanceScore } = recommendation;
  if (!isValidProduct(product)) {
    return false;
  }
  if (!explanation || typeof explanation !== 'string' || explanation.trim() === '') {
    return false;
  }
  if (relevanceScore !== undefined) {
    if (typeof relevanceScore !== 'number' || relevanceScore < 0 || relevanceScore > 1) {
      return false;
    }
  }
  return true;
};
export const sortProductsByPrice = (products, order = 'asc') => {
  if (!Array.isArray(products)) {
    return [];
  }
  return [...products].sort((a, b) => {
    if (order === 'desc') {
      return b.price - a.price;
    }
    return a.price - b.price;
  });
};
export const calculatePriceStats = (products) => {
  if (!Array.isArray(products) || products.length === 0) {
    return { min: 0, max: 0, average: 0, median: 0 };
  }
  const prices = products.map(p => p.price).sort((a, b) => a - b);
  const sum = prices.reduce((acc, price) => acc + price, 0);
  const average = sum / prices.length;
  const median = prices.length % 2 === 0
    ? (prices[prices.length / 2 - 1] + prices[prices.length / 2]) / 2
    : prices[Math.floor(prices.length / 2)];
  return {
    min: prices[0],
    max: prices[prices.length - 1],
    average: Math.round(average),
    median: Math.round(median)
  };
};