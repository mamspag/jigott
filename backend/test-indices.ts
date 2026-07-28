import * as xlsx from 'xlsx';
const file = '/Users/mamspag/repositorios_proyectos/jigott/productos.xlsm';
const workbook = xlsx.readFile(file);
const sheet = workbook.Sheets[workbook.SheetNames[0]];
const rows: any[][] = xlsx.utils.sheet_to_json(sheet, { header: 1 });
console.log("Headers row:", rows[1]);
