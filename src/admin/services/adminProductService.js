function authHeaders() {
  const token = sessionStorage.getItem('noir_atelier_admin_console_token_v2');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export const adminProductService = {
  async getAll() {
    const res = await fetch('/api/admin/products', { headers: authHeaders() });
    const data = await res.json();
    if (!res.ok || !data.success) throw new Error(data.message || 'Không tải được sản phẩm.');
    return data.products;
  },

  async create(payload) {
    const res = await fetch('/api/admin/products', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok || !data.success) throw new Error(data.message || 'Không thêm được sản phẩm.');
    return data.product;
  },

  async update(id, payload) {
    const res = await fetch(`/api/admin/products/${id}`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok || !data.success) throw new Error(data.message || 'Không cập nhật được sản phẩm.');
    return data.product;
  },

  async remove(id) {
    const res = await fetch(`/api/admin/products/${id}`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    const data = await res.json();
    if (!res.ok || !data.success) throw new Error(data.message || 'Không xóa được sản phẩm.');
    return true;
  },
};
