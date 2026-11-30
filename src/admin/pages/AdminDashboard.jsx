import React, { useState, useEffect } from 'react';
import {
  PlusCircle,
  Package,
  Trash2,
  Search,
  CheckCircle2,
  Eye,
  Tag,
  SlidersHorizontal,
  Layers,
  Image as ImageIcon,
  ShieldCheck,
  LogOut,
  X,
  RefreshCw,
} from 'lucide-react';
import { useAdminAuth } from '../context/AdminAuthContext';
import { adminProductService } from '../services/adminProductService';
import { PRESET_SAMPLE_IMAGES } from '../data/presetImages';
import { formatCurrency } from '../../utils/format';

// Danh mục – dùng trực tiếp để tránh dependency vào src/data
const ADMIN_CATEGORIES = [
  {
    id: 'ao', slug: 'ao-xuan-he', name: 'Áo Xuân Hè',
    subcategories: [
      { id: 'ao-phong', name: 'Áo Phông' },
      { id: 'ao-so-mi', name: 'Áo Sơ Mi' },
      { id: 'ao-polo', name: 'Áo Polo' },
      { id: 'ao-khoac', name: 'Áo Khoác' },
      { id: 'ao-vest', name: 'Áo Vest / Blazer' },
      { id: 'ao-thun', name: 'Áo Thun Ba Lỗ' },
    ],
  },
  {
    id: 'quan', slug: 'quan', name: 'Quần',
    subcategories: [
      { id: 'quan-tay', name: 'Quần Tây' },
      { id: 'quan-jean', name: 'Quần Jeans' },
      { id: 'quan-kaki', name: 'Quần Khaki / Chino' },
      { id: 'quan-short', name: 'Quần Short' },
      { id: 'quan-lot', name: 'Quần Lót / Boxer' },
      { id: 'quan-the-thao', name: 'Quần Thể Thao' },
    ],
  },
  {
    id: 'phu-kien', slug: 'phu-kien', name: 'Phụ Kiện',
    subcategories: [
      { id: 'that-lung', name: 'Thắt Lưng' },
      { id: 'giay-dep', name: 'Giày & Dép' },
      { id: 'vi-tui', name: 'Ví & Túi' },
      { id: 'dong-ho', name: 'Đồng Hồ' },
      { id: 'non-mu', name: 'Nón & Mũ' },
    ],
  },
];

const DEFAULT_FORM = {
  name: '',
  category: 'ao-xuan-he',
  subcategory: 'ao-phong',
  price: '',
  originalPrice: '',
  description: '',
  material: '100% Cotton tự nhiên cao cấp',
  fit: 'Regular-fit thanh lịch',
  origin: 'Xưởng may thủ công NOIR ATELIER Việt Nam',
  isNew: true,
  isFeatured: true,
  isBestSeller: false,
  selectedSizes: ['M', 'L', 'XL', '2XL'],
  colors: [{ name: 'Đen Noir', hex: '#111111', image: '/images/blazer_noir_luxury.jpg' }],
};

export default function AdminDashboard() {
  const { adminUser, logout } = useAdminAuth();

  const [activeTab, setActiveTab] = useState('add');
  const [allProducts, setAllProducts] = useState([]);
  const [loadError, setLoadError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [notification, setNotification] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState(DEFAULT_FORM);

  const loadProducts = async () => {
    try {
      const products = await adminProductService.getAll();
      setAllProducts(products);
      setLoadError('');
    } catch (err) {
      setLoadError(err.message);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const currentCategoryObj = ADMIN_CATEGORIES.find((c) => c.slug === formData.category) || ADMIN_CATEGORIES[0];
  const availableSubcategories = currentCategoryObj.subcategories || [];

  const handleCategoryChange = (e) => {
    const newCat = e.target.value;
    const catObj = ADMIN_CATEGORIES.find((c) => c.slug === newCat);
    const firstSub = catObj?.subcategories[0]?.id || '';
    setFormData((prev) => ({ ...prev, category: newCat, subcategory: firstSub }));
  };

  const handleAddColor = () => {
    setFormData((prev) => ({
      ...prev,
      colors: [...prev.colors, { name: 'Màu mới', hex: '#8C8D8E', image: PRESET_SAMPLE_IMAGES[0].url }],
    }));
  };

  const handleColorChange = (index, field, value) => {
    setFormData((prev) => {
      const updated = [...prev.colors];
      updated[index] = { ...updated[index], [field]: value };
      return { ...prev, colors: updated };
    });
  };

  const handleRemoveColor = (index) => {
    if (formData.colors.length <= 1) return;
    setFormData((prev) => ({ ...prev, colors: prev.colors.filter((_, idx) => idx !== index) }));
  };

  const handleToggleSize = (size) => {
    setFormData((prev) => {
      const exists = prev.selectedSizes.includes(size);
      const updated = exists ? prev.selectedSizes.filter((s) => s !== size) : [...prev.selectedSizes, size];
      return { ...prev, selectedSizes: updated };
    });
  };

  const handleSubmitProduct = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) { alert('Vui lòng nhập tên sản phẩm.'); return; }
    if (!formData.price || Number(formData.price) <= 0) { alert('Vui lòng nhập giá bán hợp lệ.'); return; }
    if (!formData.colors[0]?.image) { alert('Vui lòng thêm ít nhất một biến thể màu có hình ảnh.'); return; }

    setIsSubmitting(true);
    const payload = {
      name: formData.name.trim(),
      category: formData.category,
      subcategory: formData.subcategory,
      price: Number(formData.price),
      originalPrice: Number(formData.originalPrice) || Number(formData.price),
      description: formData.description.trim() || 'Thiết kế mới thuộc bộ sưu tập đương đại NOIR ATELIER.',
      specifications: {
        'Chất liệu': formData.material.trim(),
        'Phom dáng': formData.fit.trim(),
        'Xuất xứ': formData.origin.trim(),
      },
      isNew: formData.isNew,
      isFeatured: formData.isFeatured,
      isBestSeller: formData.isBestSeller,
      image: formData.colors[0].image,
      colors: formData.colors.map((c) => ({ name: c.name, hex: c.hex, image: c.image, images: [c.image] })),
      sizes: formData.selectedSizes.length > 0 ? formData.selectedSizes : ['M', 'L', 'XL'],
    };

    try {
      const created = await adminProductService.create(payload);
      setNotification({ type: 'success', text: `Đã thêm thành công: "${created.name}"` });
      setFormData(DEFAULT_FORM);
      await loadProducts();
      setTimeout(() => setNotification(null), 5000);
    } catch (err) {
      alert('Lỗi khi thêm sản phẩm: ' + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteProduct = async (id, name) => {
    if (!window.confirm(`Xóa sản phẩm "${name}"?`)) return;
    try {
      await adminProductService.remove(id);
      await loadProducts();
      setNotification({ type: 'info', text: `Đã xóa: "${name}"` });
      setTimeout(() => setNotification(null), 3000);
    } catch (err) {
      alert('Lỗi xóa: ' + err.message);
    }
  };

  const filteredProducts = allProducts.filter((p) => {
    const matchCat = categoryFilter === 'all' || p.category === categoryFilter;
    const q = searchQuery.toLowerCase().trim();
    const matchQ = !q || p.name.toLowerCase().includes(q) || p.id.toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  return (
    <div className="min-h-screen bg-[#0d0d0d] text-neutral-100">
      {/* HEADER */}
      <header className="bg-[#111] border-b border-neutral-800 px-6 py-3 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center space-x-3">
          <ShieldCheck size={20} className="text-emerald-400" />
          <div>
            <p className="text-[9px] tracking-[0.3em] uppercase text-neutral-500">NOIR ATELIER</p>
            <h1 className="text-sm font-serif font-medium leading-tight">Quản Trị Hàng Hóa</h1>
          </div>
        </div>
        <div className="flex items-center space-x-3">
          <div className="text-right hidden sm:block">
            <p className="text-[10px] text-neutral-500 uppercase tracking-wider">Đang đăng nhập</p>
            <p className="text-xs font-semibold text-emerald-400">{adminUser?.name || 'Admin'}</p>
          </div>
          <button
            onClick={logout}
            className="flex items-center space-x-1.5 px-3 py-1.5 bg-neutral-800 hover:bg-red-950/60 text-neutral-300 hover:text-red-300 border border-neutral-700 hover:border-red-800/60 rounded-lg text-[11px] font-bold uppercase transition-all cursor-pointer"
          >
            <LogOut size={12} />
            <span>Đăng xuất</span>
          </button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8">
        {/* STATS */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
          {[
            { label: 'Tổng sản phẩm', value: allProducts.length, color: 'text-white' },
            { label: 'Danh mục', value: ADMIN_CATEGORIES.length, color: 'text-white' },
            { label: 'Sản phẩm mới', value: allProducts.filter((p) => p.isNew).length, color: 'text-emerald-400' },
            { label: 'Bán chạy', value: allProducts.filter((p) => p.isBestSeller).length, color: 'text-amber-400' },
          ].map((s) => (
            <div key={s.label} className="bg-[#1a1a1a] border border-neutral-800 rounded-2xl p-4">
              <p className="text-[10px] text-neutral-500 uppercase tracking-wider font-bold">{s.label}</p>
              <p className={`text-2xl font-bold mt-1 ${s.color}`}>{s.value}</p>
            </div>
          ))}
        </div>

        {/* NOTIFICATION */}
        {notification && (
          <div
            className={`mb-6 p-3.5 rounded-xl border text-xs font-semibold flex items-center justify-between ${
              notification.type === 'success'
                ? 'bg-emerald-950/40 border-emerald-800/50 text-emerald-300'
                : 'bg-neutral-800/70 border-neutral-700 text-neutral-200'
            }`}
          >
            <div className="flex items-center space-x-2">
              <CheckCircle2 size={15} />
              <span>{notification.text}</span>
            </div>
            <button onClick={() => setNotification(null)} className="text-neutral-400 hover:text-white">
              <X size={14} />
            </button>
          </div>
        )}

        {/* TABS */}
        <div className="flex bg-neutral-800/50 p-1 rounded-xl mb-6 max-w-sm border border-neutral-700/50">
          {[
            { id: 'add', label: 'Thêm sản phẩm', icon: <PlusCircle size={13} /> },
            { id: 'list', label: `Kho (${allProducts.length})`, icon: <Layers size={13} /> },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`flex-1 py-2.5 px-3 rounded-lg text-[11px] font-bold uppercase tracking-wider flex items-center justify-center space-x-1.5 transition-all cursor-pointer ${
                activeTab === t.id ? 'bg-neutral-100 text-neutral-900' : 'text-neutral-400 hover:text-white'
              }`}
            >
              {t.icon}
              <span>{t.label}</span>
            </button>
          ))}
        </div>

        {/* TAB: ADD PRODUCT */}
        {activeTab === 'add' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form onSubmit={handleSubmitProduct} className="lg:col-span-8 space-y-5">
              <div className="bg-[#1a1a1a] border border-neutral-800 rounded-2xl p-6 space-y-5">
                <div className="pb-4 border-b border-neutral-800">
                  <h2 className="text-xs font-bold uppercase tracking-widest text-neutral-200">Thông tin sản phẩm</h2>
                </div>

                {/* Tên */}
                <div>
                  <label className="block text-[11px] font-bold text-neutral-400 uppercase tracking-wider mb-1.5">Tên sản phẩm *</label>
                  <input
                    type="text" required
                    placeholder="Ví dụ: Áo Blazer May Đo Wool Blend Ý Signature"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full bg-[#111] border border-neutral-700 text-neutral-100 text-xs px-3.5 py-3 rounded-xl focus:outline-none focus:border-neutral-500 placeholder-neutral-600"
                  />
                </div>

                {/* Category + Subcategory */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-neutral-400 uppercase tracking-wider mb-1.5">Danh mục *</label>
                    <select
                      value={formData.category}
                      onChange={handleCategoryChange}
                      className="w-full bg-[#111] border border-neutral-700 text-neutral-100 text-xs px-3.5 py-3 rounded-xl focus:outline-none"
                    >
                      {ADMIN_CATEGORIES.map((c) => (
                        <option key={c.id} value={c.slug}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-neutral-400 uppercase tracking-wider mb-1.5">Danh mục con *</label>
                    <select
                      value={formData.subcategory}
                      onChange={(e) => setFormData({ ...formData, subcategory: e.target.value })}
                      className="w-full bg-[#111] border border-neutral-700 text-neutral-100 text-xs px-3.5 py-3 rounded-xl focus:outline-none"
                    >
                      {availableSubcategories.map((s) => (
                        <option key={s.id} value={s.id}>{s.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Price */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-neutral-400 uppercase tracking-wider mb-1.5">Giá bán (VNĐ) *</label>
                    <input
                      type="number" required min="1000" step="1000"
                      placeholder="490000"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                      className="w-full bg-[#111] border border-neutral-700 text-neutral-100 text-xs px-3.5 py-3 rounded-xl focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-neutral-400 uppercase tracking-wider mb-1.5">Giá gốc (VNĐ)</label>
                    <input
                      type="number" min="1000" step="1000"
                      placeholder="650000"
                      value={formData.originalPrice}
                      onChange={(e) => setFormData({ ...formData, originalPrice: e.target.value })}
                      className="w-full bg-[#111] border border-neutral-700 text-neutral-500 text-xs px-3.5 py-3 rounded-xl focus:outline-none"
                    />
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="block text-[11px] font-bold text-neutral-400 uppercase tracking-wider mb-1.5">Mô tả sản phẩm</label>
                  <textarea
                    rows="3"
                    placeholder="Mô tả phong cách, chất liệu, phom dáng..."
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full bg-[#111] border border-neutral-700 text-neutral-100 text-xs px-3.5 py-3 rounded-xl focus:outline-none placeholder-neutral-600 leading-relaxed"
                  />
                </div>

                {/* Specs */}
                <div className="grid grid-cols-3 gap-3 p-3.5 bg-[#111] rounded-xl border border-neutral-800">
                  {[
                    { label: 'Chất liệu', key: 'material' },
                    { label: 'Phom dáng', key: 'fit' },
                    { label: 'Xuất xứ', key: 'origin' },
                  ].map(({ label, key }) => (
                    <div key={key}>
                      <label className="block text-[10px] font-bold text-neutral-500 uppercase mb-1">{label}</label>
                      <input
                        type="text"
                        value={formData[key]}
                        onChange={(e) => setFormData({ ...formData, [key]: e.target.value })}
                        className="w-full bg-[#1a1a1a] border border-neutral-700 text-neutral-300 text-[11px] px-2.5 py-2 rounded-lg focus:outline-none"
                      />
                    </div>
                  ))}
                </div>

                {/* Sizes */}
                <div>
                  <label className="block text-[11px] font-bold text-neutral-400 uppercase tracking-wider mb-2">Kích thước</label>
                  <div className="flex flex-wrap gap-2">
                    {['S', 'M', 'L', 'XL', '2XL', '3XL', '39', '40', '41', '42', '43', 'Free Size'].map((size) => {
                      const sel = formData.selectedSizes.includes(size);
                      return (
                        <button
                          key={size} type="button"
                          onClick={() => handleToggleSize(size)}
                          className={`px-3 py-1.5 rounded-lg text-[11px] font-bold border transition-all cursor-pointer ${
                            sel ? 'bg-neutral-100 text-neutral-900 border-neutral-100' : 'bg-transparent text-neutral-500 border-neutral-700 hover:border-neutral-500'
                          }`}
                        >
                          {size}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Badges */}
                <div>
                  <label className="block text-[11px] font-bold text-neutral-400 uppercase tracking-wider mb-2">Nhãn hiệu ứng</label>
                  <div className="flex flex-wrap gap-3">
                    {[
                      { label: 'Mẫu mới (NEW)', key: 'isNew' },
                      { label: 'Nổi bật (FEATURED)', key: 'isFeatured' },
                      { label: 'Bán chạy (BEST)', key: 'isBestSeller' },
                    ].map(({ label, key }) => (
                      <label key={key} className="flex items-center space-x-2 cursor-pointer text-xs text-neutral-300">
                        <input
                          type="checkbox"
                          checked={formData[key]}
                          onChange={(e) => setFormData({ ...formData, [key]: e.target.checked })}
                          className="rounded"
                        />
                        <span>{label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Colors */}
                <div className="pt-4 border-t border-neutral-800">
                  <div className="flex items-center justify-between mb-3">
                    <label className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider">
                      Biến thể màu sắc ({formData.colors.length})
                    </label>
                    <button
                      type="button" onClick={handleAddColor}
                      className="text-[11px] font-bold text-neutral-300 hover:text-white flex items-center space-x-1 px-2.5 py-1 bg-neutral-800 rounded-lg transition-all cursor-pointer"
                    >
                      <PlusCircle size={12} />
                      <span>Thêm màu</span>
                    </button>
                  </div>
                  <div className="space-y-3">
                    {formData.colors.map((color, idx) => (
                      <div key={idx} className="p-3.5 bg-[#111] border border-neutral-800 rounded-xl space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-neutral-400">Màu #{idx + 1}</span>
                          {formData.colors.length > 1 && (
                            <button
                              type="button" onClick={() => handleRemoveColor(idx)}
                              className="text-neutral-600 hover:text-red-400 text-[11px] flex items-center space-x-1 cursor-pointer"
                            >
                              <Trash2 size={12} />
                              <span>Xóa</span>
                            </button>
                          )}
                        </div>
                        <div className="grid grid-cols-12 gap-2 items-center">
                          <div className="col-span-5">
                            <input
                              type="text" value={color.name}
                              onChange={(e) => handleColorChange(idx, 'name', e.target.value)}
                              placeholder="Tên màu"
                              className="w-full bg-[#1a1a1a] border border-neutral-700 text-neutral-200 text-[11px] px-2.5 py-2 rounded-lg"
                            />
                          </div>
                          <div className="col-span-3 flex items-center space-x-2">
                            <input
                              type="color" value={color.hex}
                              onChange={(e) => handleColorChange(idx, 'hex', e.target.value)}
                              className="w-8 h-8 rounded cursor-pointer border border-neutral-700 p-0"
                            />
                            <input
                              type="text" value={color.hex}
                              onChange={(e) => handleColorChange(idx, 'hex', e.target.value)}
                              className="w-full bg-[#1a1a1a] border border-neutral-700 text-neutral-400 text-[10px] px-2 py-2 rounded-lg font-mono"
                            />
                          </div>
                          <div className="col-span-4">
                            <select
                              onChange={(e) => handleColorChange(idx, 'image', e.target.value)}
                              defaultValue=""
                              className="w-full bg-[#1a1a1a] border border-neutral-700 text-neutral-400 text-[10px] px-2 py-2 rounded-lg"
                            >
                              <option value="" disabled>-- Chọn ảnh mẫu --</option>
                              {PRESET_SAMPLE_IMAGES.map((p, pi) => (
                                <option key={pi} value={p.url}>{p.label}</option>
                              ))}
                            </select>
                          </div>
                        </div>
                        <div>
                          <label className="block text-[10px] text-neutral-600 mb-1">Hoặc dán URL ảnh</label>
                          <input
                            type="url" value={color.image}
                            onChange={(e) => handleColorChange(idx, 'image', e.target.value)}
                            placeholder="https://..."
                            className="w-full bg-[#1a1a1a] border border-neutral-700 text-neutral-400 text-[11px] px-2.5 py-2 rounded-lg font-mono"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Submit */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3.5 bg-neutral-100 hover:bg-white disabled:opacity-50 text-neutral-900 font-bold text-xs uppercase tracking-[0.2em] rounded-xl transition-all flex items-center justify-center space-x-2 cursor-pointer"
                >
                  <PlusCircle size={15} />
                  <span>{isSubmitting ? 'Đang lưu...' : 'Lưu & Đăng bán sản phẩm'}</span>
                </button>
              </div>
            </form>

            {/* LIVE PREVIEW */}
            <div className="lg:col-span-4 sticky top-20">
              <div className="bg-[#1a1a1a] border border-neutral-800 rounded-2xl p-5">
                <div className="flex items-center justify-between pb-3 mb-4 border-b border-neutral-800">
                  <div className="flex items-center space-x-2">
                    <Eye size={14} className="text-neutral-400" />
                    <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-300">Xem trước</span>
                  </div>
                  <span className="text-[9px] uppercase font-bold px-2 py-0.5 rounded-full bg-neutral-800 text-neutral-500">Live</span>
                </div>
                <div className="border border-neutral-800 rounded-xl overflow-hidden">
                  <div className="relative aspect-[4/5] bg-neutral-900">
                    <img
                      src={formData.colors[0]?.image || PRESET_SAMPLE_IMAGES[0].url}
                      alt="Preview"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-2 left-2 flex flex-col gap-1">
                      {formData.isNew && <span className="bg-black/90 text-white text-[8px] font-bold tracking-wider px-2 py-0.5 uppercase rounded-full">Mới</span>}
                      {formData.isBestSeller && <span className="bg-amber-600/90 text-white text-[8px] font-bold tracking-wider px-2 py-0.5 uppercase rounded-full">Hot</span>}
                    </div>
                  </div>
                  <div className="p-3 bg-[#111]">
                    <p className="text-[9px] uppercase font-bold text-neutral-600 tracking-wider">{formData.subcategory}</p>
                    <h4 className="text-xs font-bold text-neutral-200 mt-0.5 line-clamp-1">
                      {formData.name || 'Tên sản phẩm'}
                    </h4>
                    <div className="flex items-baseline space-x-2 mt-1">
                      <span className="text-xs font-extrabold text-neutral-100">
                        {formData.price ? formatCurrency(Number(formData.price)) : '—'}
                      </span>
                      {formData.originalPrice && Number(formData.originalPrice) > Number(formData.price) && (
                        <span className="text-[10px] text-neutral-600 line-through">
                          {formatCurrency(Number(formData.originalPrice))}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center space-x-1 mt-2">
                      {formData.colors.map((c, ci) => (
                        <span
                          key={ci}
                          className="w-3 h-3 rounded-full border border-neutral-700"
                          style={{ backgroundColor: c.hex }}
                          title={c.name}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB: PRODUCT LIST */}
        {activeTab === 'list' && (
          <div className="bg-[#1a1a1a] border border-neutral-800 rounded-2xl p-6 space-y-5">
            <div className="flex flex-col sm:flex-row gap-3 pb-5 border-b border-neutral-800">
              <div className="relative flex-1 max-w-md">
                <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-600" />
                <input
                  type="text"
                  placeholder="Tìm theo tên hoặc mã sản phẩm..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-[#111] border border-neutral-700 text-neutral-200 text-xs pl-9 pr-4 py-2.5 rounded-xl focus:outline-none"
                />
              </div>
              <div className="flex items-center space-x-2">
                <SlidersHorizontal size={13} className="text-neutral-600" />
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="bg-[#111] border border-neutral-700 text-neutral-300 text-xs px-3 py-2.5 rounded-xl"
                >
                  <option value="all">Tất cả ({allProducts.length})</option>
                  {ADMIN_CATEGORIES.map((c) => (
                    <option key={c.id} value={c.slug}>{c.name}</option>
                  ))}
                </select>
                <button
                  onClick={loadProducts}
                  className="p-2.5 bg-neutral-800 hover:bg-neutral-700 border border-neutral-700 rounded-xl text-neutral-400 hover:text-white transition-colors cursor-pointer"
                  title="Tải lại"
                >
                  <RefreshCw size={13} />
                </button>
              </div>
            </div>

            {loadError && (
              <div className="p-3 bg-red-950/30 border border-red-900/50 rounded-xl text-red-400 text-xs">
                Lỗi tải sản phẩm: {loadError}. Hãy kiểm tra server đang chạy.
              </div>
            )}

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-neutral-800 text-neutral-600 uppercase text-[9px] tracking-wider font-bold">
                    <th className="py-3 px-2">Sản phẩm</th>
                    <th className="py-3 px-2">Danh mục</th>
                    <th className="py-3 px-2">Giá bán</th>
                    <th className="py-3 px-2 text-center">Màu</th>
                    <th className="py-3 px-2 text-center">Nhãn</th>
                    <th className="py-3 px-2 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-800/50">
                  {filteredProducts.map((p) => (
                    <tr key={p.id} className="hover:bg-neutral-800/30 transition-colors">
                      <td className="py-3 px-2">
                        <div className="flex items-center space-x-3">
                          <img
                            src={p.image || p.colors?.[0]?.image || PRESET_SAMPLE_IMAGES[0].url}
                            alt={p.name}
                            className="w-10 h-12 object-cover rounded-lg bg-neutral-800 flex-shrink-0"
                            loading="lazy"
                            onError={(e) => { e.currentTarget.src = PRESET_SAMPLE_IMAGES[0].url; }}
                          />
                          <div>
                            <p className="font-bold text-neutral-200 line-clamp-1">{p.name}</p>
                            <span className="text-[9px] text-neutral-600 font-mono">{p.id}</span>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-2">
                        <span className="px-2 py-0.5 bg-neutral-800 rounded text-[10px] font-semibold text-neutral-400 capitalize">
                          {p.subcategory?.replace(/-/g, ' ')}
                        </span>
                      </td>
                      <td className="py-3 px-2 font-bold text-neutral-200">{formatCurrency(p.price)}</td>
                      <td className="py-3 px-2 text-center">
                        <div className="flex items-center justify-center space-x-1">
                          {p.colors?.map((c, i) => (
                            <span
                              key={i}
                              className="w-3 h-3 rounded-full border border-neutral-700"
                              style={{ backgroundColor: c.hex }}
                              title={c.name}
                            />
                          ))}
                        </div>
                      </td>
                      <td className="py-3 px-2 text-center">
                        <div className="flex items-center justify-center gap-1">
                          {p.isNew && <span className="px-1.5 py-0.5 bg-neutral-700 text-neutral-200 text-[8px] font-bold rounded">MỚI</span>}
                          {p.isBestSeller && <span className="px-1.5 py-0.5 bg-amber-800/60 text-amber-300 text-[8px] font-bold rounded">HOT</span>}
                        </div>
                      </td>
                      <td className="py-3 px-2 text-right">
                        <button
                          onClick={() => handleDeleteProduct(p.id, p.name)}
                          className="p-1.5 text-neutral-600 hover:text-red-400 hover:bg-red-950/30 rounded-lg transition-colors cursor-pointer"
                          title="Xóa sản phẩm"
                        >
                          <Trash2 size={13} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filteredProducts.length === 0 && (
                <div className="py-12 text-center text-xs text-neutral-600">
                  {loadError ? 'Không thể tải dữ liệu.' : 'Không tìm thấy sản phẩm nào.'}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
