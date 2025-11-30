const express = require('express');
const cors = require('cors');
const PDFDocument = require('pdfkit');
const bwipjs = require('bwip-js');

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

// Store scanned barcodes
let scannedBarcodes = [];

// Get all scanned barcodes
app.get('/api/barcodes', (req, res) => {
  res.json({ barcodes: scannedBarcodes, count: scannedBarcodes.length });
});

// Add a scanned barcode
app.post('/api/barcodes', (req, res) => {
  const { barcode } = req.body;

  if (!barcode) {
    return res.status(400).json({ error: 'Barcode is required' });
  }

  scannedBarcodes.push({
    code: barcode,
    timestamp: new Date().toISOString()
  });

  const shouldPrint = scannedBarcodes.length % 10 === 0;

  res.json({
    success: true,
    count: scannedBarcodes.length,
    shouldPrint: shouldPrint,
    message: shouldPrint ? 'Print triggered!' : 'Barcode added'
  });
});

// Generate PDF with barcodes
app.post('/api/print', async (req, res) => {
  try {
    const { barcodes } = req.body;

    if (!barcodes || !Array.isArray(barcodes)) {
      return res.status(400).json({ error: 'Barcodes array is required' });
    }

    // Create a new PDF document
    const doc = new PDFDocument({ margin: 50 });

    // Set response headers
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=barcodes.pdf');

    // Pipe the PDF to the response
    doc.pipe(res);

    // Add title
    doc.fontSize(20).text('Scanned Barcodes Report', { align: 'center' });
    doc.moveDown();
    doc.fontSize(12).text(`Generated: ${new Date().toLocaleString()}`, { align: 'center' });
    doc.moveDown(2);

    // Add each barcode
    for (let i = 0; i < barcodes.length; i++) {
      const item = barcodes[i];

      try {
        // Generate barcode image as PNG buffer
        const png = await bwipjs.toBuffer({
          bcid: 'code128',
          text: item.code,
          scale: 3,
          height: 10,
          includetext: true,
          textxalign: 'center'
        });

        // Add barcode number
        doc.fontSize(10).text(`${i + 1}. Code: ${item.code}`, { continued: false });

        // Add barcode image
        doc.image(png, { fit: [250, 100], align: 'left' });

        // Add timestamp
        if (item.timestamp) {
          doc.fontSize(8).fillColor('gray').text(`Scanned: ${new Date(item.timestamp).toLocaleString()}`, { align: 'left' });
          doc.fillColor('black');
        }

        doc.moveDown(1.5);

        // Add page break if needed
        if ((i + 1) % 5 === 0 && i < barcodes.length - 1) {
          doc.addPage();
        }
      } catch (error) {
        console.error(`Error generating barcode for ${item.code}:`, error);
        doc.fontSize(10).text(`${i + 1}. Code: ${item.code} (Error generating barcode image)`);
        doc.moveDown();
      }
    }

    // Finalize the PDF
    doc.end();
  } catch (error) {
    console.error('Error generating PDF:', error);
    res.status(500).json({ error: 'Failed to generate PDF' });
  }
});

// Clear all barcodes
app.delete('/api/barcodes', (req, res) => {
  scannedBarcodes = [];
  res.json({ success: true, message: 'All barcodes cleared' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
