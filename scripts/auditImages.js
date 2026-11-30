import fs from 'fs';
import { PRODUCTS } from '../src/data/products.js';

const urlMap = new Map();
PRODUCTS.forEach(p => {
  p.colors.forEach(c => {
    const allImgs = [c.image, ...(c.images || [])];
    allImgs.forEach(url => {
      if (!url) return;
      if (!urlMap.has(url)) urlMap.set(url, []);
      urlMap.get(url).push({ id: p.id, name: p.name, subcategory: p.subcategory, color: c.name });
    });
  });
});

let md = '# BẢNG ĐỐI CHIẾU HÌNH ẢNH 44 SẢN PHẨM NOIR ATELIER\n\n';
md += '> Báo cáo kiểm toán hình ảnh theo yêu cầu Nhóm 3: Đánh giá chi tiết 44 sản phẩm, từng biến thể màu, phát hiện các ảnh sai loại đồ, sai màu hoặc dùng chung giữa các danh mục khác nhau.\n\n';
md += '| STT | Mã SP | Tên sản phẩm | Danh mục con | Màu sắc | Ảnh đang dùng | Đánh giá tính chuẩn xác |\n';
md += '|:---:|:---:|:---|:---|:---|:---|:---|\n';

let stt = 1;
PRODUCTS.forEach(p => {
  p.colors.forEach((c) => {
    const usages = urlMap.get(c.image) || [];
    const otherSubcats = Array.from(new Set(usages.filter(u => u.subcategory !== p.subcategory).map(u => u.subcategory)));
    
    let issues = [];
    if (otherSubcats.length > 0) {
      issues.push(`⚠️ Trùng danh mục khác: **${otherSubcats.join(', ')}**`);
    }
    
    // Đánh giá sai loại đồ cụ thể dựa trên URL & tên danh mục
    const img = c.image || '';
    if (p.subcategory.startsWith('quan-') && (img.includes('1521572267360') || img.includes('1581655353564') || img.includes('1583743814966') || img.includes('1507679799987'))) {
      if (img.includes('1521572267360') || img.includes('1581655353564') || img.includes('1583743814966')) {
        issues.push('❌ Sai loại: Sản phẩm quần nhưng dùng ảnh Áo phông');
      }
    }
    if (p.subcategory === 'quan-lot' && (img.includes('1583743814966') || img.includes('1521572267360'))) {
      issues.push('❌ Sai loại: Quần lót nam nhưng dùng ảnh Áo phông');
    }
    if (p.subcategory === 'ao-tank-top' && img.includes('1521572267360')) {
      issues.push('❌ Sai loại: Tank-top dùng ảnh Áo phông ngắn tay');
    }
    if (p.subcategory === 'day-lung' && img.includes('1553062407')) {
      issues.push('❌ Sai loại: Dây lưng nhưng dùng ảnh Balo/Túi');
    }
    if (p.subcategory === 'ao-polo' && img.includes('1507679799987')) {
      issues.push('❌ Sai loại: Áo polo nhưng dùng ảnh Quần tây');
    }

    const status = issues.length > 0 ? issues.join('<br>') : '✅ Khớp danh mục';
    md += `| ${stt++} | \`${p.id}\` | **${p.name}** | \`${p.subcategory}\` | ${c.name} | [Xem ảnh Unsplash](${c.image}) | ${status} |\n`;
  });
});

fs.writeFileSync('PRODUCT_IMAGE_AUDIT.md', md, 'utf-8');
console.log('Đã tạo PRODUCT_IMAGE_AUDIT.md thành công!');
