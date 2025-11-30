# Barcode Scanner & Printer

A full-stack application built with React and Node.js that allows you to scan barcodes and automatically generate PDF printouts every 10 scans.

## Features

- **Barcode Scanning**: Support for both physical barcode scanners and manual input
- **Automatic Printing**: Automatically triggers PDF generation after every 10 scans
- **Manual Controls**: Print last 10 barcodes, print all barcodes, or clear all
- **Real-time Tracking**: Live counter showing total scans and scans until next auto-print
- **PDF Generation**: Professional PDF documents with barcode images
- **Modern UI**: Clean, responsive interface with visual feedback

## Tech Stack

### Backend
- Node.js
- Express.js
- PDFKit (PDF generation)
- bwip-js (Barcode image generation)

### Frontend
- React 18
- Axios (HTTP client)
- react-barcode-reader (Barcode scanning)

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- A barcode scanner (optional - manual input also supported)

## Installation

### 1. Clone or navigate to the project directory

```bash
cd print-scan
```

### 2. Install Backend Dependencies

```bash
cd backend
npm install
```

### 3. Install Frontend Dependencies

```bash
cd ../frontend
npm install
```

## Running the Application

You'll need to run both the backend and frontend servers.

### Terminal 1 - Start the Backend Server

```bash
cd backend
npm start
```

The backend server will start on `http://localhost:5000`

### Terminal 2 - Start the Frontend Development Server

```bash
cd frontend
npm start
```

The frontend will start on `http://localhost:3000` and automatically open in your browser.

## Usage

### Scanning Barcodes

1. **Using a Physical Barcode Scanner**:
   - Simply scan any barcode with your scanner
   - The application will automatically detect and add it

2. **Manual Input**:
   - Click in the input field
   - Type or paste the barcode value
   - Press Enter or click "Add"

### Automatic Printing

- Every 10th scan will trigger an automatic print prompt
- A PDF will be generated containing the last 10 scanned barcodes
- The PDF will automatically download to your default download folder

### Manual Controls

- **Print Last 10**: Generate PDF with the most recent 10 barcodes
- **Print All**: Generate PDF with all scanned barcodes
- **Clear All**: Remove all scanned barcodes (with confirmation)

## API Endpoints

### GET `/api/barcodes`
Get all scanned barcodes
```json
{
  "barcodes": [
    {
      "code": "123456789",
      "timestamp": "2025-11-30T12:00:00.000Z"
    }
  ],
  "count": 1
}
```

### POST `/api/barcodes`
Add a new barcode
```json
{
  "barcode": "123456789"
}
```

Response:
```json
{
  "success": true,
  "count": 10,
  "shouldPrint": true,
  "message": "Print triggered!"
}
```

### POST `/api/print`
Generate PDF with barcodes
```json
{
  "barcodes": [
    {
      "code": "123456789",
      "timestamp": "2025-11-30T12:00:00.000Z"
    }
  ]
}
```

Returns: PDF file (application/pdf)

### DELETE `/api/barcodes`
Clear all barcodes
```json
{
  "success": true,
  "message": "All barcodes cleared"
}
```

## Project Structure

```
print-scan/
├── backend/
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── App.js
│   │   ├── App.css
│   │   ├── index.js
│   │   └── index.css
│   └── package.json
└── README.md
```

## Customization

### Change Print Interval

To change from every 10 scans to a different number, edit:

**Backend** (`backend/server.js:30`):
```javascript
const shouldPrint = scannedBarcodes.length % 10 === 0; // Change 10 to your desired number
```

**Frontend** (`frontend/src/App.js:76`):
```javascript
const remaining = 10 - (response.data.count % 10); // Change both 10s
```

### Barcode Format

The application uses Code 128 format by default. To change this, edit `backend/server.js:56`:
```javascript
bcid: 'code128', // Options: code39, ean13, upca, etc.
```

## Troubleshooting

### Barcode scanner not working
- Ensure your barcode scanner is configured as a keyboard input device
- Try using manual input to test the application first

### PDF not downloading
- Check browser popup/download blockers
- Ensure the backend server is running
- Check browser console for errors

### Connection refused
- Ensure both backend (port 5000) and frontend (port 3000) servers are running
- Check if ports are already in use by other applications

## Production Deployment

### Backend
```bash
cd backend
npm start
```

### Frontend
```bash
cd frontend
npm run build
```

Then serve the `build` folder with a static file server or configure your backend to serve it.

## License

MIT

## Support

For issues and questions, please open an issue in the project repository.
