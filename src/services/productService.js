import { PRODUCTS } from '../data/products';
import { CATEGORIES } from '../data/categories';

const API_BASE = '/api';

// In-memory cache để tăng tốc tức thì cho trải nghiệm lướt web & tìm kiếm
let cachedProducts = null;
let lastFetchTime = 0;
const CACHE_TTL_MS = 60000; // 60 giây

// Lắng nghe sự kiện cập nhật từ Admin để xóa cache ngay lập tức
if (typeof window !== 'undefined') {
  window.addEventListener('noir_products_updated', () => {
    cachedProducts = null;
    lastFetchTime = 0;
  });
}

async function fetchCatalog(forceRefresh = false) {
  const now = Date.now();
  if (!forceRefresh && cachedProducts && (now - lastFetchTime < CACHE_TTL_MS)) {
    return cachedProducts;
  }

  try {
    const res = await fetch(`${API_BASE}/products`);
    if (!res.ok) throw new Error('API products lỗi');
    const data = await res.json();
    if (data.success && Array.isArray(data.products)) {
      cachedProducts = data.products;
      lastFetchTime = now;
      return cachedProducts;
    }
  } catch {
    // Vitest / offline / server chưa bật: dùng seed local
  }

  cachedProducts = [...PRODUCTS];
  lastFetchTime = now;
  return cachedProducts;
}

export const productService = {
  // Cho phép xóa cache thủ công khi cần
  invalidateCache() {
    cachedProducts = null;
    lastFetchTime = 0;
  },

  async getAllProducts(forceRefresh = false) {
    return fetchCatalog(forceRefresh);
  },

  async getProductById(id) {
    if (!id) return null;
    const all = await this.getAllProducts();
    return all.find((p) => p.id === id) || null;
  },

  async getProductsByCategory(categorySlug, subcategorySlug = null) {
    const all = await this.getAllProducts();
    let results = all.filter((p) => p.category === categorySlug);
    if (subcategorySlug) {
      results = results.filter((p) => p.subcategory === subcategorySlug);
    }
    return results;
  },

  async getFeaturedProducts(limit = 4) {
    const all = await this.getAllProducts();
    return all.filter((p) => p.isFeatured).slice(0, limit);
  },

  async getCategories() {
    return [...CATEGORIES];
  },

  async searchProducts(query) {
    if (!query || !query.trim()) return [];
    const q = query.toLowerCase().trim();
    const all = await this.getAllProducts();
    return all.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.subcategory.toLowerCase().includes(q) ||
        (p.description && p.description.toLowerCase().includes(q))
    );
  },
};
