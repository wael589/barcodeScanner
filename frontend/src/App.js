import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import BarcodeReader from 'react-barcode-reader';
import './App.css';

const API_URL = 'http://localhost:5000/api';

function App() {
  const [barcodes, setBarcodes] = useState([]);
  const [barcodeInput, setBarcodeInput] = useState('');
  const [message, setMessage] = useState({ text: '', type: '' });
  const [isLoading, setIsLoading] = useState(false);
  const [autoPrintEnabled, setAutoPrintEnabled] = useState(true);
  const inputRef = useRef(null);

  useEffect(() => {
    fetchBarcodes();
  }, []);

  const fetchBarcodes = async () => {
    try {
      const response = await axios.get(`${API_URL}/barcodes`);
      setBarcodes(response.data.barcodes);
    } catch (error) {
      console.error('Error fetching barcodes:', error);
      showMessage('Failed to fetch barcodes', 'error');
    }
  };

  const handleScan = async (data) => {
    if (data) {
      await addBarcode(data);
    }
  };

  const handleError = (err) => {
    console.error('Barcode scan error:', err);
  };

  const handleManualSubmit = (e) => {
    e.preventDefault();
    if (barcodeInput.trim()) {
      addBarcode(barcodeInput.trim());
      setBarcodeInput('');
    }
  };

  const addBarcode = async (code) => {
    try {
      setIsLoading(true);
      const response = await axios.post(`${API_URL}/barcodes`, {
        barcode: code
      });

      setBarcodes(prev => [...prev, { code, timestamp: new Date().toISOString() }]);

      if (response.data.shouldPrint) {
        showMessage(`Barcode #${response.data.count} added! ${autoPrintEnabled ? 'Printing' : 'Generating PDF for'} last 10 barcodes...`, 'warning');
        await printBarcodes(autoPrintEnabled);
      } else {
        const remaining = 10 - (response.data.count % 10);
        showMessage(
          `Barcode added! (${response.data.count} total, ${remaining} until next print)`,
          'success'
        );
      }
    } catch (error) {
      console.error('Error adding barcode:', error);
      showMessage('Failed to add barcode', 'error');
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  };

  const printBarcodes = async (autoPrint = true) => {
    try {
      setIsLoading(true);
      const lastTen = barcodes.slice(-10);

      const response = await axios.post(`${API_URL}/print`, {
        barcodes: lastTen
      }, {
        responseType: 'blob'
      });

      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);

      if (autoPrint) {
        // Open PDF in new window and trigger print dialog
        const printWindow = window.open(url, '_blank');
        if (printWindow) {
          printWindow.onload = function() {
            printWindow.print();
          };
          showMessage('Print dialog opened! Print job sent to printer.', 'success');
        } else {
          showMessage('Popup blocked. Please allow popups to auto-print.', 'warning');
        }
      } else {
        // Download instead of printing
        const link = document.createElement('a');
        link.href = url;
        link.download = `barcodes-${new Date().getTime()}.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        showMessage('PDF downloaded successfully!', 'success');
      }

      // Clean up after a delay
      setTimeout(() => window.URL.revokeObjectURL(url), 10000);
    } catch (error) {
      console.error('Error printing barcodes:', error);
      showMessage('Failed to generate PDF', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const printAllBarcodes = async (autoPrint = true) => {
    if (barcodes.length === 0) {
      showMessage('No barcodes to print', 'error');
      return;
    }

    try {
      setIsLoading(true);
      const response = await axios.post(`${API_URL}/print`, {
        barcodes: barcodes
      }, {
        responseType: 'blob'
      });

      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);

      if (autoPrint) {
        // Open PDF in new window and trigger print dialog
        const printWindow = window.open(url, '_blank');
        if (printWindow) {
          printWindow.onload = function() {
            printWindow.print();
          };
          showMessage('Print dialog opened! Print job sent to printer.', 'success');
        } else {
          showMessage('Popup blocked. Please allow popups to auto-print.', 'warning');
        }
      } else {
        // Download instead of printing
        const link = document.createElement('a');
        link.href = url;
        link.download = `all-barcodes-${new Date().getTime()}.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        showMessage('PDF downloaded successfully!', 'success');
      }

      // Clean up after a delay
      setTimeout(() => window.URL.revokeObjectURL(url), 10000);
    } catch (error) {
      console.error('Error printing all barcodes:', error);
      showMessage('Failed to generate PDF', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const clearAllBarcodes = async () => {
    if (!window.confirm('Are you sure you want to clear all barcodes?')) {
      return;
    }

    try {
      await axios.delete(`${API_URL}/barcodes`);
      setBarcodes([]);
      showMessage('All barcodes cleared', 'success');
    } catch (error) {
      console.error('Error clearing barcodes:', error);
      showMessage('Failed to clear barcodes', 'error');
    }
  };

  const showMessage = (text, type) => {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: '', type: '' }), 5000);
  };

  const nextPrintCount = barcodes.length === 0 ? 10 : 10 - (barcodes.length % 10);
  const shouldShowPrintTrigger = barcodes.length > 0 && barcodes.length % 10 === 0;

  return (
    <div className="App">
      <BarcodeReader onScan={handleScan} onError={handleError} />

      <div className="container">
        <div className="header">
          <h1>Barcode Scanner & Printer</h1>
          <p>Scan barcodes and automatically print every 10 scans</p>
        </div>

        {message.text && (
          <div className={`message ${message.type}`}>
            {message.text}
          </div>
        )}

        {shouldShowPrintTrigger && (
          <div className="print-trigger">
            <h3>Print Milestone Reached!</h3>
            <p>You've scanned {barcodes.length} barcodes. Click below to print the last 10.</p>
          </div>
        )}

        <div className="main-content">
          <div className="card">
            <h2>Scan Barcode</h2>
            <div className="scanner-section">
              <form onSubmit={handleManualSubmit}>
                <div className="input-group">
                  <input
                    ref={inputRef}
                    type="text"
                    className="barcode-input"
                    placeholder="Scan or enter barcode manually..."
                    value={barcodeInput}
                    onChange={(e) => setBarcodeInput(e.target.value)}
                    disabled={isLoading}
                    autoFocus
                  />
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={isLoading || !barcodeInput.trim()}
                  >
                    Add
                  </button>
                </div>
              </form>

              <div className="stats">
                <div className="stat-box">
                  <h3>Total Scanned</h3>
                  <p>{barcodes.length}</p>
                </div>
                <div className="stat-box">
                  <h3>Until Next Print</h3>
                  <p>{nextPrintCount}</p>
                </div>
              </div>

              <div className="setting-row">
                <label className="toggle-label">
                  <input
                    type="checkbox"
                    checked={autoPrintEnabled}
                    onChange={(e) => setAutoPrintEnabled(e.target.checked)}
                  />
                  <span className="toggle-text">
                    {autoPrintEnabled ? 'Auto-Print Enabled (Opens Print Dialog)' : 'Auto-Print Disabled (Downloads PDF)'}
                  </span>
                </label>
              </div>

              <div className="actions">
                <button
                  className="btn btn-secondary"
                  onClick={() => printBarcodes(autoPrintEnabled)}
                  disabled={isLoading || barcodes.length < 10}
                >
                  {autoPrintEnabled ? 'Print Last 10' : 'Download Last 10'}
                </button>
                <button
                  className="btn btn-secondary"
                  onClick={() => printAllBarcodes(autoPrintEnabled)}
                  disabled={isLoading || barcodes.length === 0}
                >
                  {autoPrintEnabled ? 'Print All' : 'Download All'}
                </button>
                <button
                  className="btn btn-danger"
                  onClick={clearAllBarcodes}
                  disabled={isLoading || barcodes.length === 0}
                >
                  Clear All
                </button>
              </div>
            </div>
          </div>

          <div className="card">
            <h2>Scanned Barcodes ({barcodes.length})</h2>
            {barcodes.length === 0 ? (
              <div className="empty-state">
                <p>No barcodes scanned yet</p>
                <p>Start scanning to see them here</p>
              </div>
            ) : (
              <div className="barcode-list">
                {[...barcodes].reverse().map((item, index) => (
                  <div key={barcodes.length - index} className="barcode-item">
                    <div>
                      <div className="code">#{barcodes.length - index}: {item.code}</div>
                      <div className="timestamp">
                        {new Date(item.timestamp).toLocaleString()}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
