import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

async function run() {
  const file = path.resolve('public/images/blazer_noir_luxury.jpg');
  const inputBuffer = fs.readFileSync(file);
  const webpBuffer = await sharp(inputBuffer)
    .resize(800, null, { withoutEnlargement: true })
    .webp({ quality: 82 })
    .toBuffer();
  
  const jpgBuffer = await sharp(inputBuffer)
    .resize(800, null, { withoutEnlargement: true })
    .jpeg({ quality: 80, mozjpeg: true })
    .toBuffer();

  fs.writeFileSync(file, jpgBuffer);
  fs.writeFileSync(path.resolve('public/images/blazer_noir_luxury.webp'), webpBuffer);
  console.log('Original: 648KB -> JPG compressed:', Math.round(jpgBuffer.length / 1024), 'KB, WebP:', Math.round(webpBuffer.length / 1024), 'KB');
}

run().catch(console.error);
