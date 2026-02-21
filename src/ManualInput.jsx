import './App.css'
import { useState } from "react";



export default function ManualInput() {
  const [activeTab, setActiveTab] = useState("fridge");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [inputValue, setInputValue] = useState('');

  return (
          
    <input
    type="text"
    value={inputValue} 
    onChange={(event) => setInputValue(event.target.value)} 
    />
        

  );
}
