"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const xlsx_1 = __importDefault(require("xlsx"));
const prisma = new client_1.PrismaClient();
function generateSlug(name) {
    return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
}
async function main() {
    console.log('Clearing existing products...');
    await prisma.product.deleteMany({});
    console.log('Existing products cleared.');
    const excelPath = '/Users/mamspag/repositorios_proyectos/jigott/jigott correctos.xlsm';
    console.log(`Reading Excel file: ${excelPath}`);
    const workbook = xlsx_1.default.readFile(excelPath);
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const rows = xlsx_1.default.utils.sheet_to_json(sheet, { header: 1 });
    // Data starts at index 2 (row 3 in Excel)
    for (let i = 2; i < rows.length; i++) {
        const row = rows[i];
        if (!row || row.length === 0 || !row[2])
            continue; // Skip if no title
        const skuRaw = row[1] ? String(row[1]).trim() : '';
        const title = row[2] ? String(row[2]).trim() : 'Producto sin título';
        const priceStr = String(row[3] || '0').replace(/[^0-9.]/g, '');
        const price = parseFloat(priceStr) || 0;
        const stock = parseInt(row[4] || '0', 10) || 0; // Col 4 is INV ACTUAL
        const description = row[6] ? String(row[6]).trim() : ''; // Col 6 is DESCRIPCION
        // We are skipping images and videos
        const mainImageUrl = null;
        const imagesData = {
            additional: [],
            video: null
        };
        console.log(`Processing product: ${title} (SKU: ${skuRaw})`);
        const slug = generateSlug(title) + (skuRaw ? '-' + skuRaw.toLowerCase().replace(/[^a-z0-9]+/g, '') : '');
        // Create product
        const product = await prisma.product.create({
            data: {
                name: title,
                description: description,
                slug: slug,
                category: 'General', // Default since there is no category column identified
                images: JSON.stringify(imagesData),
                variants: {
                    create: {
                        sku: skuRaw || `SKU-${Date.now()}-${i}`,
                        title: title,
                        price: price,
                        stock: stock,
                        imageUrl: mainImageUrl,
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
})
    .finally(async () => {
    await prisma.$disconnect();
});
