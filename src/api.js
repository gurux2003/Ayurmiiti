// Simple API for sharing data between admin and main website
const API_BASE = '/api';

import { getPublicConfigString } from './config';

const getMailApiBase = () => {
  const runtime = getPublicConfigString('MAIL_SERVER_URL', '');
  const raw = runtime || String(import.meta?.env?.VITE_MAIL_SERVER_URL || '').trim();
  return raw ? raw.replace(/\/+$/, '') : '';
};

const buildMailUrl = (path) => {
  const base = getMailApiBase();
  return `${base}${path}`;
};

const DEFAULT_PRODUCTS = [
  { id: '50g', name: '50g', price: 299, originalPrice: 399, label: 'Trial Pack', stock: 100, status: 'active', image: '/product-image.jpeg' },
  { id: '100g', name: '100g', price: 499, originalPrice: 699, label: 'Most Popular', stock: 150, status: 'active', image: '/product-image.jpeg' },
  { id: '200g', name: '200g', price: 899, originalPrice: 1299, label: 'Best Value', stock: 75, status: 'active', image: '/product-image.jpeg' }
];

const DEFAULT_SETTINGS = {
  storeName: 'Ayurmitti',
  email: 'info@ayurmitti.com',
  phone: '+91 9636910582',
  address: 'Rajasthan, India',
  freeShippingThreshold: 500
};

const normalizeStoreName = (value) => {
  const trimmed = String(value || '').trim();
  if (!trimmed) return DEFAULT_SETTINGS.storeName;
  if (trimmed.toLowerCase() === 'ayurmitti') return 'Ayurmitti';
  return trimmed;
};

const normalizeProduct = (product = {}, index = 0) => {
  const price = Number(product.price) || 0;
  const originalPrice = Number(product.originalPrice) || Math.round(price * 1.4) || 0;

  return {
    id: product.id || product.name || `prod_${index + 1}`,
    name: product.name || product.id || `Product ${index + 1}`,
    price,
    originalPrice,
    stock: Number(product.stock) || 0,
    status: product.status || 'active',
    label: product.label || '',
    description: product.description || '',
    image: product.image || '/product-image.jpeg'
  };
};

const normalizeSettings = (settings = {}) => {
  const merged = {
    ...DEFAULT_SETTINGS,
    ...settings
  };

  return {
    ...merged,
    storeName: normalizeStoreName(merged.storeName),
    freeShippingThreshold: Number(merged.freeShippingThreshold) || DEFAULT_SETTINGS.freeShippingThreshold
  };
};

const dispatchSharedEvent = (eventName, detail) => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(eventName, { detail }));
  }
};

// Get products from shared data
export const getProducts = async () => {
  // First try localStorage (most recent data)
  const saved = localStorage.getItem('ayurmitti-products');
  if (saved) {
    const localProducts = JSON.parse(saved).map((product, index) => normalizeProduct(product, index));
    if (localProducts.length > 0) {
      console.log('Loading products from localStorage:', localProducts);
      return localProducts;
    }
  }
  
  // Fallback to data.json file
  try {
    const response = await fetch('/data.json');
    if (response.ok) {
      const data = await response.json();
      if (data.products && data.products.length > 0) {
        const normalizedProducts = data.products.map((product, index) => normalizeProduct(product, index));
        console.log('Loading products from data.json:', normalizedProducts);
        // Update localStorage with file data
        localStorage.setItem('ayurmitti-products', JSON.stringify(normalizedProducts));
        return normalizedProducts;
      }
    }
  } catch (error) {
    console.log('Failed to fetch from data.json, using localStorage');
  }
  
  // Final fallback to default products
  console.log('Using default products:', DEFAULT_PRODUCTS);
  return DEFAULT_PRODUCTS.map((product, index) => normalizeProduct(product, index));
};

// Save products (admin only)
export const saveProducts = async (products) => {
  const normalizedProducts = products.map((product, index) => normalizeProduct(product, index));

  // Save to localStorage
  localStorage.setItem('ayurmitti-products', JSON.stringify(normalizedProducts));
  
  // In a real app, this would save to a database
  // For now, we'll trigger an event to notify other components
  dispatchSharedEvent('products-updated', normalizedProducts);
  
  return normalizedProducts;
};

// Get settings
export const getSettings = async () => {
  const saved = localStorage.getItem('ayurmitti-settings');
  if (saved) {
    const normalized = normalizeSettings(JSON.parse(saved));
    localStorage.setItem('ayurmitti-settings', JSON.stringify(normalized));
    return normalized;
  }

  try {
    const response = await fetch('/data.json');
    if (response.ok) {
      const data = await response.json();
      if (data.settings) {
        const normalizedSettings = normalizeSettings(data.settings);
        localStorage.setItem('ayurmitti-settings', JSON.stringify(normalizedSettings));
        return normalizedSettings;
      }
    }
  } catch (error) {
    console.log('Failed to fetch settings from data.json, using defaults');
  }

  return DEFAULT_SETTINGS;
};

// Save settings
export const saveSettings = async (settings) => {
  const normalizedSettings = normalizeSettings(settings);
  localStorage.setItem('ayurmitti-settings', JSON.stringify(normalizedSettings));
  dispatchSharedEvent('settings-updated', normalizedSettings);
  return normalizedSettings;
};

// Get orders
export const getOrders = async () => {
  const saved = localStorage.getItem('ayurmitti-orders');
  return saved ? JSON.parse(saved) : [];
};

// Save orders
export const saveOrders = async (orders) => {
  localStorage.setItem('ayurmitti-orders', JSON.stringify(orders));
  dispatchSharedEvent('orders-updated', orders);
  return true;
};

// Get users
export const getUsers = async () => {
  const saved = localStorage.getItem('ayurmitti-users');
  return saved ? JSON.parse(saved) : [];
};

// Save users
export const saveUsers = async (users) => {
  localStorage.setItem('ayurmitti-users', JSON.stringify(users));
  dispatchSharedEvent('users-updated', users);
  return true;
};

export const sendOrderConfirmationEmail = async (order, storeName = 'Ayurmitti') => {
  const response = await fetch(buildMailUrl(`${API_BASE}/send-order-confirmation`), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ order, storeName })
  });

  if (!response.ok) {
    const payload = await response.json().catch(() => ({}));
    throw new Error(payload?.message || 'Failed to send order confirmation email');
  }

  return response.json().catch(() => ({}));
};

export const sendShippingUpdateEmail = async (order, storeName = 'Ayurmitti') => {
  const response = await fetch(buildMailUrl(`${API_BASE}/send-shipping-update`), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ order, storeName })
  });

  if (!response.ok) {
    const payload = await response.json().catch(() => ({}));
    throw new Error(payload?.message || 'Failed to send shipping update email');
  }

  return response.json().catch(() => ({}));
};
