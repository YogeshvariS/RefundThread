// Optional research probe. Only the repository's two-page synthetic handout is read.
// Supply a local eng.traineddata directory for OCR. See docs/research/technical-feasibility.md.
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const assert = require('node:assert/strict');

const rows = [
  ['A1', '15 Dec', '3,999', 'A15'], ['A2', '1 Dec', '4,999'],
  ['A3', '10 Dec', '4,999'], ['A4', '15 Dec', '3,999', 'A15'],
  ['A5', '16 Dec', '1,000'], ['C1', '8 Dec', '1,800'],
  ['C2', '11 Dec', '1,800'], ['C3', '13 Dec', '1,800']
];

function score(samples) {
  const result = { rows: samples.length, numericToken: 0, rupeeAmount: 0, date: 0,
    referencesExpected: 0, reference: 0, needsReview: [] };
  for (const { row: [id, date, amount, ref], text } of samples) {
    const numeric = new RegExp('(?<![0-9,])' + amount + '(?![0-9,])').test(text);
    const full = numeric && text.includes('₹' + amount);
    const day = text.match(/\b\d{1,2} Dec\b/)?.[0] === date;
    const reference = ref && text.match(/\bA\d{2}\b/)?.[0] === ref;
    if (numeric) result.numericToken++;
    if (full) result.rupeeAmount++;
    if (day) result.date++;
    if (ref) result.referencesExpected++;
    if (reference) result.reference++;
    if (!full || !day || (ref && !reference)) result.needsReview.push(id);
  }
  return result;
}

async function probe() {
  const pdfjs = await import(pathToFileURL(require.resolve('pdfjs-dist/legacy/build/pdf.mjs')));
  const directory = path.dirname(require.resolve('pdfjs-dist/package.json'));
  const task = pdfjs.getDocument({
    data: new Uint8Array(fs.readFileSync(path.join(__dirname, '../output/pdf/shopping-exercise.pdf'))),
    standardFontDataUrl: path.join(directory, 'standard_fonts') + '/',
    useSystemFonts: false, isEvalSupported: false
  });
  let worker;
  try {
    const pdf = await task.promise;
    assert.equal(pdf.numPages, 2);
    const pages = [await pdf.getPage(1), await pdf.getPage(2)];
    const digital = [];
    for (const [index, page] of pages.entries()) {
      const { items } = await page.getTextContent();
      const lines = items.map(item => item.str?.trim()).filter(Boolean);
      for (const row of rows.filter(([id]) => id.startsWith(index ? 'C' : 'A'))) {
        const start = lines.indexOf(row[0]);
        assert.ok(start >= 0, 'Missing label ' + row[0]);
        digital.push({ row, text: lines.slice(start, start + 4).join(' ') });
      }
    }
    const extracted = score(digital);
    console.log('Text layer', extracted);
    assert.deepEqual(extracted.needsReview, []);
    if (!process.argv[2]) return;

    const langPath = path.resolve(process.argv[2]);
    fs.accessSync(path.join(langPath, 'eng.traineddata'), fs.constants.R_OK);
    const { createCanvas } = require('@napi-rs/canvas');
    const { createWorker } = require('tesseract.js');
    const start = performance.now();
    worker = await createWorker('eng', 1, { langPath, gzip: false, cacheMethod: 'none' });
    console.log('Local worker startup ms', Math.round(performance.now() - start));
    // Known synthetic row positions isolate recognition from layout discovery.
    for (const scale of [3, 1]) {
      const samples = [];
      let elapsed = 0;
      for (const [index, page] of pages.entries()) {
        const viewport = page.getViewport({ scale });
        const sheet = createCanvas(viewport.width, viewport.height);
        await page.render({ canvasContext: sheet.getContext('2d'), viewport }).promise;
        const pageRows = rows.filter(([id]) => id.startsWith(index ? 'C' : 'A'));
        for (const [n, row] of pageRows.entries()) {
          const crop = createCanvas(380 * scale, 58 * scale);
          crop.getContext('2d').drawImage(sheet, -20 * scale, -(230 + n * 68) * scale);
          const png = crop.toBuffer('image/png');
          const started = performance.now();
          const { data } = await worker.recognize(png);
          elapsed += performance.now() - started;
          samples.push({ row, text: data.text.replace(/\s+/g, ' ') });
        }
      }
      console.log('Crop width', 380 * scale, 'total OCR ms', Math.round(elapsed), score(samples));
    }
  } finally {
    if (worker) await worker.terminate();
    await task.destroy();
  }
}

probe().catch(error => { console.error(error.message); process.exitCode = 1; });
