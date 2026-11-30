import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { PRODUCTS } from '../../src/data/products.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, '../data');
const CATALOG_FILE = path.join(DATA_DIR, 'catalog.json');

function emptyCatalog() {
  return { custom: [], deletedIds: [], overrides: {} };
}

function readCatalog() {
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    if (!fs.existsSync(CATALOG_FILE)) {
      fs.writeFileSync(CATALOG_FILE, JSON.stringify(emptyCatalog(), null, 2), 'utf-8');
    }
    return { ...emptyCatalog(), ...JSON.parse(fs.readFileSync(CATALOG_FILE, 'utf-8')) };
  } catch (err) {
    console.error('Lỗi đọc catalog.json:', err.message);
    return emptyCatalog();
  }
}

function writeCatalog(catalog) {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(CATALOG_FILE, JSON.stringify(catalog, null, 2), 'utf-8');
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

export const productAdapter = {
  list() {
    const catalog = readCatalog();
    const seed = PRODUCTS.filter((p) => !catalog.deletedIds.includes(p.id)).map((p) =>
      catalog.overrides[p.id] ? { ...p, ...catalog.overrides[p.id] } : p
    );
    return clone([...catalog.custom, ...seed]);
  },

  getById(id) {
    return this.list().find((p) => p.id === id) || null;
  },

  create(payload) {
    const catalog = readCatalog();
    const product = {
      id: payload.id || `sp-adm-${Date.now()}`,
      name: payload.name,
      category: payload.category,
      subcategory: payload.subcategory,
      price: Number(payload.price) || 0,
      originalPrice: Number(payload.originalPrice) || Number(payload.price) || 0,
      rating: payload.rating ?? 5,
      reviewsCount: payload.reviewsCount ?? 0,
      isNew: Boolean(payload.isNew),
      isFeatured: Boolean(payload.isFeatured),
      isBestSeller: Boolean(payload.isBestSeller),
      description: payload.description || 'Sản phẩm mới thuộc bộ sưu tập NOIR ATELIER.',
      specifications: payload.specifications || {
        'Chất liệu': 'Chất liệu cao cấp chọn lọc',
        'Phom dáng': 'Regular-fit thanh lịch',
        'Xuất xứ': 'Sản xuất tại Việt Nam',
      },
      image: payload.image || payload.colors?.[0]?.image || '',
      colors: payload.colors?.length
        ? payload.colors
        : [
            {
              name: 'Tiêu chuẩn',
              hex: '#111111',
              image: payload.image || '/images/placeholder-product.svg',
              images: [payload.image || '/images/placeholder-product.svg'],
            },
          ],
      sizes: payload.sizes?.length ? payload.sizes : ['M', 'L', 'XL', '2XL'],
    };
    catalog.custom.unshift(product);
    writeCatalog(catalog);
    return clone(product);
  },

  update(id, payload) {
    const catalog = readCatalog();
    const customIndex = catalog.custom.findIndex((p) => p.id === id);
    if (customIndex >= 0) {
      catalog.custom[customIndex] = { ...catalog.custom[customIndex], ...payload, id };
      writeCatalog(catalog);
      return clone(catalog.custom[customIndex]);
    }

    const seed = PRODUCTS.find((p) => p.id === id);
    if (!seed || catalog.deletedIds.includes(id)) return null;

    catalog.overrides[id] = { ...(catalog.overrides[id] || {}), ...payload, id };
    writeCatalog(catalog);
    return clone({ ...seed, ...catalog.overrides[id] });
  },

  remove(id) {
    const catalog = readCatalog();
    const before = catalog.custom.length;
    catalog.custom = catalog.custom.filter((p) => p.id !== id);
    if (!catalog.deletedIds.includes(id)) catalog.deletedIds.push(id);
    delete catalog.overrides[id];
    writeCatalog(catalog);
    return before !== catalog.custom.length || PRODUCTS.some((p) => p.id === id);
  },
};
