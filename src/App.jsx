import { useState } from "react";
import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import QRScanner from "./Scanner";
import ManualInput from "./ManualInput";
import './App.css';

export default function App() {
  const [activeTab, setActiveTab] = useState("fridge");
  const [dropdownOpen, setDropdownOpen] = useState(false);

  return (
    <Router>
      <div className="screen">
        <div className="whiteScreen">
          <div className="header">
            <div className="button-group">
              <button className={activeTab === "fridge" ? "button-active" : "button-inactive"}>
                Fridge
              </button>
              <button className={activeTab === "pantry" ? "button-active" : "button-inactive"}>
                Pantry
              </button>
            </div>
            <h1 className="title">Scan Item</h1>
            <div style={{ position: "relative" }}>
              <button className="dropdown-button" onClick={() => setDropdownOpen(!dropdownOpen)}>
                Try Another Way ▾
              </button>
              {dropdownOpen && (
                <ul className="dropdown-menu">
                  <li><Link to="/" onClick={() => setDropdownOpen(false)}>Barcode</Link></li>
                  <li><Link to="/manual" onClick={() => setDropdownOpen(false)}>Manual Input</Link></li>
                </ul>
              )}
            </div>
          </div>

          <div className="camera-frame">
            <Routes>
              <Route path="/barcode" element={<QRScanner />} />
              <Route path="/manual" element={<ManualInput />} />
              {/* Default route */}
              <Route path="/" element={<QRScanner />} />
            </Routes>
          </div>
        </div>
      </div>
    </Router>
  );
}
