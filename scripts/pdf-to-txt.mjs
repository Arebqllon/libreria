// scripts/pdf-to-txt.mjs
import fs from 'node:fs/promises';
import path from 'node:path';
import * as pdfParseModule from 'pdf-parse';

const INPUT_DIR = path.resolve(process.cwd(), 'pdfs-entrada');
const OUTPUT_DIR = path.resolve(process.cwd(), 'public', 'books-txt');

function cleanExtractedPdfText(rawText) {
  return rawText
    .replace(/\r\n/g, '\n')
    .replace(/\f/g, '\n\n')
    // Une líneas cortadas dentro del mismo párrafo cuando no terminan en punto/signo
    .replace(/([^\n.!?…:”"»])\n(?=[a-záéíóúñü(«“])/g, '$1 ')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

async function parsePdfBuffer(buffer) {
  const mod = pdfParseModule;
  if (typeof mod.default === 'function') {
    return mod.default(buffer);
  }
  if (typeof mod.PDFParse === 'function') {
    const parser = new mod.PDFParse({ data: buffer });
    if (typeof parser.getText === 'function') {
      return parser.getText();
    }
  }
  throw new Error('No se encontró una función compatible en pdf-parse.');
}

async function run() {
  await fs.mkdir(INPUT_DIR, { recursive: true });
  await fs.mkdir(OUTPUT_DIR, { recursive: true });

  const entries = await fs.readdir(INPUT_DIR, { withFileTypes: true });
  const pdfFiles = entries
    .filter((e) => e.isFile() && e.name.toLowerCase().endsWith('.pdf'))
    .map((e) => e.name);

  if (pdfFiles.length === 0) {
    console.log('No hay archivos .pdf en pdfs-entrada/. Coloca tus PDFs ahí y vuelve a ejecutar.');
    return;
  }

  for (const file of pdfFiles) {
    const inputPath = path.join(INPUT_DIR, file);
    const buffer = await fs.readFile(inputPath);
    const parsed = await parsePdfBuffer(buffer);
    const rawText = typeof parsed === 'string' ? parsed : parsed?.text ?? '';
    const cleanedText = cleanExtractedPdfText(rawText);

    const baseName = path.basename(file, path.extname(file));
    const outputPath = path.join(OUTPUT_DIR, `${baseName}.txt`);

    await fs.writeFile(outputPath, cleanedText, 'utf8');
    console.log(`Listo: ${file} -> public/books-txt/${baseName}.txt (${cleanedText.length} caracteres)`);
  }
}

run().catch((err) => {
  console.error('Error convirtiendo PDF a TXT:', err);
  process.exitCode = 1;
});