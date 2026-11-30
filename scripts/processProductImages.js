import fs from 'fs';
import path from 'path';
import sharp from 'sharp';
import { PRODUCTS } from '../src/data/products.js';

function removeVietnameseTones(str) {
  str = str.replace(/à|á|ạ|ả|ã|â|ầ|ấ|ậ|ẩ|ẫ|ă|ằ|ắ|ặ|ẳ|ẵ/g, 'a');
  str = str.replace(/è|é|ẹ|ẻ|ẽ|ê|ề|ế|ệ|ể|ễ/g, 'e');
  str = str.replace(/ì|í|ị|ỉ|ĩ/g, 'i');
  str = str.replace(/ò|ó|ọ|ỏ|õ|ô|ồ|ố|ộ|ổ|ỗ|ơ|ờ|ớ|ợ|ở|ỡ/g, 'o');
  str = str.replace(/ù|ú|ụ|ủ|ũ|ư|ừ|ứ|ự|ử|ữ/g, 'u');
  str = str.replace(/ỳ|ý|ỵ|ỷ|ỹ/g, 'y');
  str = str.replace(/đ/g, 'd');
  str = str.replace(/À|Á|Ạ|Ả|Ã|Â|Ầ|Ấ|Ậ|Ẩ|Ẫ|Ă|Ằ|Ắ|Ặ|Ẳ|Ẵ/g, 'A');
  str = str.replace(/È|É|Ẹ|Ẻ|Ẽ|Ê|Ề|Ế|Ệ|Ể|Ễ/g, 'E');
  str = str.replace(/Ì|Í|Ị|Ỉ|Ĩ/g, 'I');
  str = str.replace(/Ò|Ó|Ọ|Ỏ|Õ|Ô|Ồ|Ố|Ộ|Ổ|Ỗ|Ơ|Ờ|Ớ|Ợ|Ở|Ỡ/g, 'O');
  str = str.replace(/Ù|Ú|Ụ|Ủ|Ũ|Ư|Ừ|Ứ|Ự|Ử|Ữ/g, 'U');
  str = str.replace(/Ỳ|Ý|Ỵ|Ỷ|Ỹ/g, 'Y');
  str = str.replace(/Đ/g, 'D');
  return str;
}

function toSlug(str) {
  return removeVietnameseTones(str)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

// Bảng ánh xạ các ảnh bị sai loại rõ ràng để thay bằng placeholder
function isInvalidImageForProduct(url, p, colorName) {
  if (!url) return true;
  // Quần lót nam không dùng ảnh áo phông
  if (p.subcategory === 'quan-lot' && (url.includes('1583743814966') || url.includes('1521572267360'))) return true;
  // Dây lưng nhưng dùng ảnh Balo/Túi
  if (p.subcategory === 'day-lung' && url.includes('1553062407')) return true;
  // Tank top không dùng ảnh áo phông đen ngắn tay
  if (p.subcategory === 'ao-tank-top' && url.includes('1521572267360')) return true;
  // Quần dùng ảnh áo phông
  if (p.subcategory.startsWith('quan-') && (url.includes('1521572267360') || url.includes('1581655353564'))) return true;
  return false;
}

const downloadedUrls = new Map(); // url -> localPath

async function downloadAndOptimize(url, targetPath) {
  if (downloadedUrls.has(url)) {
    const existing = downloadedUrls.get(url);
    fs.copyFileSync(existing, targetPath);
    return;
  }

  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} when fetching ${url}`);
  const arrayBuffer = await res.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  await sharp(buffer)
    .resize(800, null, { withoutEnlargement: true })
    .webp({ quality: 82 })
    .toFile(targetPath);

  downloadedUrls.set(url, targetPath);
}

async function main() {
  const needsManualReplacement = [];
  const updatedProducts = JSON.parse(JSON.stringify(PRODUCTS));

  console.log('Bắt đầu tải và tối ưu hóa ảnh cho 44 sản phẩm...');

  for (const p of updatedProducts) {
    const pDir = path.resolve(`public/images/products/${p.id}`);
    if (!fs.existsSync(pDir)) fs.mkdirSync(pDir, { recursive: true });

    let hasIssue = false;
    let colorIndex = 0;

    for (const c of p.colors) {
      colorIndex++;
      const colorSlug = toSlug(c.name);
      const prodSlug = toSlug(p.name);
      const isInvalid = isInvalidImageForProduct(c.image, p, c.name);

      if (isInvalid) {
        c.image = '/images/placeholder-product.svg';
        c.images = ['/images/placeholder-product.svg'];
        hasIssue = true;
        needsManualReplacement.push({
          id: p.id,
          name: p.name,
          subcategory: p.subcategory,
          color: c.name,
          reason: 'Ảnh cũ sai loại sản phẩm (ví dụ Quần lót/Dây lưng dùng ảnh áo hoặc balo)',
        });
        continue;
      }

      // Xử lý ảnh chính của màu
      const fileName = `${p.id}-${prodSlug.slice(0, 20)}-${colorSlug}-1.webp`;
      const filePath = path.join(pDir, fileName);
      const webPath = `/images/products/${p.id}/${fileName}`;

      try {
        await downloadAndOptimize(c.image, filePath);
        c.image = webPath;
      } catch (err) {
        console.warn(`Lỗi tải ${c.image} cho ${p.id}: ${err.message}`);
        c.image = '/images/placeholder-product.svg';
      }

      // Xử lý mảng images[]
      const newImages = [];
      let imgIdx = 0;
      for (const imgUrl of (c.images || [])) {
        imgIdx++;
        if (isInvalidImageForProduct(imgUrl, p, c.name)) {
          newImages.push('/images/placeholder-product.svg');
          continue;
        }
        const subFileName = `${p.id}-${prodSlug.slice(0, 20)}-${colorSlug}-${imgIdx}.webp`;
        const subFilePath = path.join(pDir, subFileName);
        const subWebPath = `/images/products/${p.id}/${subFileName}`;
        try {
          await downloadAndOptimize(imgUrl, subFilePath);
          newImages.push(subWebPath);
        } catch {
          newImages.push('/images/placeholder-product.svg');
        }
      }
      c.images = newImages.length > 0 ? newImages : [c.image];
    }

    // Cập nhật ảnh đại diện chính của sản phẩm
    p.image = p.colors[0]?.image || '/images/placeholder-product.svg';
  }

  // Ghi lại src/data/products.js
  const fileContent = `export const PRODUCTS = ${JSON.stringify(updatedProducts, null, 2)};\n`;
  fs.writeFileSync('src/data/products.js', fileContent, 'utf-8');
  console.log('✅ Đã cập nhật src/data/products.js với ảnh WebP cục bộ!');

  // Tạo báo cáo các sản phẩm cần tự thay ảnh
  let reportMd = '# DANH SÁCH SẢN PHẨM CẦN THAY ẢNH PHÙ HỢP (NHÓM 3)\n\n';
  reportMd += '> Các sản phẩm này trước đây dùng sai loại đồ (Quần lót/Dây lưng/Tanktop dùng ảnh Áo phông hoặc Balo) hoặc dùng chung ảnh không đúng. Hệ thống đã đặt placeholder trung tính SVG `/images/placeholder-product.svg` để không gây phản cảm hoặc sai lệch thông tin khi bán hàng. Quý khách vui lòng cung cấp ảnh thực tế hoặc thay thế trong `src/data/products.js`.\n\n';
  reportMd += '| STT | Mã SP | Tên sản phẩm | Danh mục | Biến thể màu | Lý do cần thay |\n';
  reportMd += '|:---:|:---:|:---|:---|:---|:---|\n';

  needsManualReplacement.forEach((item, idx) => {
    reportMd += `| ${idx + 1} | \`${item.id}\` | **${item.name}** | \`${item.subcategory}\` | ${item.color} | ${item.reason} |\n`;
  });

  fs.writeFileSync('MANUAL_IMAGE_REPLACEMENT.md', reportMd, 'utf-8');
  console.log(`✅ Đã ghi nhận ${needsManualReplacement.length} biến thể cần thay ảnh vào MANUAL_IMAGE_REPLACEMENT.md!`);
}

main().catch(console.error);
