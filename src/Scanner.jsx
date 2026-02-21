import { Html5QrcodeScanner } from "html5-qrcode";
import { useEffect, useRef, useState } from "react";
import './Scanner.css';

export default function QRScanner() {
  const [barcode, setBarcode] = useState(null);
  const [productName, setProductName] = useState(null);
  const [error, setError] = useState(null);
  const [showExpiryPrompt, setShowExpiryPrompt] = useState(false);
  const [expiryDate, setExpiryDate] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const fileInputRef = useRef(null);

  const API_KEY = "AIzaSyCExzw3enp-BYYjQaKbFqwU8rt9A4R4Zbg";

  useEffect(() => {
    const scanner = new Html5QrcodeScanner("reader", {
      fps: 10,
      qrbox: 250,
    });

    scanner.render(
      async (decodedText) => {
        console.log(`Scanned: ${decodedText}`);
        setBarcode(decodedText);
        await scanner.clear();

        try {
          const res = await fetch(`https://world.openfoodfacts.org/api/v0/product/${decodedText}.json`);
          const data = await res.json();
          setProductName(data.status === 1 ? data.product.product_name || "Unnamed Product" : "Product not found.");
          setShowExpiryPrompt(true);
        } catch (err) {
          setError("Failed to fetch product info.");
        }
      },
      (err) => console.warn("Scan error:", err)
    );

    return () => {
      scanner.clear().catch(() => {});
    };
  }, []);

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64 = reader.result.split(',')[1];
      setImagePreview(reader.result);

      try {
        const response = await fetch(
          `https://vision.googleapis.com/v1/images:annotate?key=${API_KEY}`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              requests: [
                {
                  image: {
                    content: base64,
                  },
                  features: [{ type: "TEXT_DETECTION" }],
                },
              ],
            }),
          }
        );

        const data = await response.json();
        const fullText = data.responses[0]?.fullTextAnnotation?.text || "";

        const cleaned = fullText.replace(/[Il|]/g, '1').replace(/,/g, ' ');

        const monthMap = {
          JAN: "01", FEB: "02", MAR: "03", APR: "04",
          MAY: "05", JUN: "06", JUL: "07", AUG: "08",
          SEP: "09", OCT: "10", NOV: "11", DEC: "12"
        };

        // Matches formats like: "SEP 14 2025", "SEP-14-2025", "SEP142025", "SEP,14,2025"
        const regex = /\b(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)[A-Z]*[ ,\-]+(\d{1,2})[ ,\-]+(\d{4})\b/i;

        const match = cleaned.match(regex);

        if (match) {
          const month = monthMap[match[1].toUpperCase()];
          const day = match[2].padStart(2, '0');
          const year = match[3];
          setExpiryDate(`${month}/${day}/${year}`);
        } else {
          // Fallback: show whole text
          setExpiryDate(fullText);
        }

      } catch (err) {
        console.error(err);
        setError("Vision API request failed.");
      }
    };

    reader.readAsDataURL(file);
  };

  return (
    <div>
      <div className="scanner" id="reader" />
      {productName && (
        <div className="productText" style={{ marginTop: "16px", textAlign: "center" }}>
          <p><strong>Name:</strong> {productName}</p>
        </div>
      )}
      {error && <p style={{ color: "red" }}>{error}</p>}

      {showExpiryPrompt && !expiryDate && (
        <div style={{ marginTop: "16px", textAlign: "center" }}>
          <button className="scanButton" onClick={() => fileInputRef.current.click()}>
            Upload Expiry Date Image
          </button>
          <input
            type="file"
            accept="image/*"
            style={{ display: "none" }}
            ref={fileInputRef}
            onChange={handleFileChange}
          />
        </div>
      )}

      {imagePreview && (
        <div style={{ marginTop: "16px", textAlign: "center" }}>
          <img
            src={imagePreview}
            alt="Preview"
            style={{ width: "300px", borderRadius: "8px" }}
          />
        </div>
      )}

      {productName && expiryDate && (
        <div className="productText" style={{ marginTop: "16px", textAlign: "center" }}>
          <p><strong>Product Name:</strong> {productName}</p>
          <p><strong>Expiry Date:</strong> {expiryDate}</p>
          <button className="confirmButton" style={{ marginTop: "12px" }}>
            Confirm
          </button>
          <button className="confirmButton" style={{ marginTop: "12px" }}>
            Retry
          </button>
        </div>
      )}
    </div>
  );
}
