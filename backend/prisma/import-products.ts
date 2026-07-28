import { PrismaClient } from '@prisma/client';
import xlsx from 'xlsx';
import axios from 'axios';
import fs from 'fs';
import path from 'path';

const prisma = new PrismaClient();
const UPLOADS_DIR = path.join(process.cwd(), 'uploads');

if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

function extractFileId(url: string): string | null {
  if (!url) return null;
  const match = url.match(/[-\w]{25,}/);
  return match ? match[0] : null;
}

async function downloadFile(url: string, prefix: string, extension: string): Promise<string | null> {
  const fileId = extractFileId(url);
  if (!fileId) return null;

  const downloadUrl = `https://drive.google.com/uc?export=download&id=${fileId}`;
  const fileName = `${prefix}_${fileId}${extension}`;
  const filePath = path.join(UPLOADS_DIR, fileName);

  if (fs.existsSync(filePath)) {
    return `/uploads/${fileName}`;
  }

  try {
    const response = await axios({
      method: 'GET',
      url: downloadUrl,
      responseType: 'stream',
    });

    return new Promise((resolve, reject) => {
      const writer = fs.createWriteStream(filePath);
      response.data.pipe(writer);
      writer.on('finish', () => resolve(`/uploads/${fileName}`));
      writer.on('error', reject);
    });
  } catch (error: any) {
    console.error(`Failed to download ${url}:`, error.message);
    return null;
  }
}

function generateSlug(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
}

async function main() {
  console.log('Clearing existing products...');
  await prisma.product.deleteMany({});
  console.log('Existing products cleared.');

  const excelPath = '/Users/mamspag/repositorios_proyectos/jigott/productos.xlsm';
  console.log(`Reading Excel file: ${excelPath}`);
  
  const workbook = xlsx.readFile(excelPath);
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];
  const rows: any[][] = xlsx.utils.sheet_to_json(sheet, { header: 1 });

  // Data starts at index 2
  for (let i = 2; i < rows.length; i++) {
    const row = rows[i];
    if (!row || row.length === 0 || !row[0]) continue; // Skip empty rows

    const sku = row[0] ? String(row[0]) : '';
    const title = row[1] ? String(row[1]) : 'Producto sin título';
    const priceStr = String(row[2] || '0').replace(/[^0-9.]/g, '');
    const price = parseFloat(priceStr) || 0;
    const stock = parseInt(row[3] || '0', 10);
    const description = row[5] ? String(row[5]) : '';
    const mainImageUrl = row[8] ? String(row[8]) : '';
    const additionalImagesStr = row[9] ? String(row[9]) : '';
    const skinType = row[10] ? String(row[10]) : 'General';
    const videoUrl = row[11] ? String(row[11]) : '';
    const modoDeUso = row[12] ? String(row[12]) : '';

    console.log(`Processing product: ${title} (SKU: ${sku})`);

    let fullDescription = description;
    if (modoDeUso) {
      fullDescription += `\n\n**Modo de Uso:**\n${modoDeUso}`;
    }

    // Download Main Image
    let localMainImage: string | null = null;
    if (mainImageUrl) {
      localMainImage = await downloadFile(mainImageUrl, `main_${sku}`, '.jpg');
    }

    // Download Video
    let localVideo: string | null = null;
    if (videoUrl) {
      localVideo = await downloadFile(videoUrl, `video_${sku}`, '.mp4');
    }

    // Additional images (could be comma separated or newline separated)
    const localAdditionalImages: string[] = [];
    if (additionalImagesStr) {
      const urls = additionalImagesStr.split(/[\n, ]+/).filter(u => u.includes('drive.google.com'));
      for (let j = 0; j < urls.length; j++) {
        const localImg = await downloadFile(urls[j], `add_${sku}_${j}`, '.jpg');
        if (localImg) {
          localAdditionalImages.push(localImg);
        }
      }
    }

    const imagesData = {
      additional: localAdditionalImages,
      video: localVideo
    };

    const slug = generateSlug(title) + '-' + sku.toLowerCase();

    // Create product
    const product = await prisma.product.create({
      data: {
        name: title,
        description: fullDescription,
        slug: slug,
        category: skinType,
        images: JSON.stringify(imagesData),
        variants: {
          create: {
            sku: sku,
            title: title,
            price: price,
            stock: stock,
            imageUrl: localMainImage,
          }
        }
      }
    });

    console.log(`=> Created product ID: ${product.id}`);
  }

  console.log('Import completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
