import * as xlsx from 'xlsx';

const files = [
  '/Users/mamspag/repositorios_proyectos/jigott/productos.xlsm',
  '/Users/mamspag/repositorios_proyectos/cruzado de archivos excel/productos.xlsm',
  '/Users/mamspag/repositorios_proyectos/cruzado de archivos excel/productos web_updated.xlsm'
];

for (const file of files) {
  try {
    console.log(`\nInspecting ${file}`);
    const workbook = xlsx.readFile(file);
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const data: any[] = xlsx.utils.sheet_to_json(sheet);
    if (data.length > 0) {
      console.log('Columns:', Object.keys(data[0] as object));
      console.log('First row:', data[0]);
    } else {
      console.log('Sheet is empty');
    }
  } catch (e: any) {
    console.log(`Error reading ${file}: ${e.message}`);
  }
}
