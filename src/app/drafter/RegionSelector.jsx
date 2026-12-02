'use client';

import React, { useState, useRef, useEffect } from "react";
import { countries } from "./countries";

export default function RegionSelector({ value, onSelect }) {
  const defaultOption = countries.find((c) => c.code === "REGION") || countries[0];
  const [selected, setSelected] = useState(
    value ? countries.find((c) => c.name === value) || defaultOption : defaultOption
  );
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const dropdownRef = useRef(null);

  const filteredCountries = countries.filter((country) =>
    country.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelect = (country) => {
    setSelected(country);
    setIsOpen(false);
    setSearchTerm('');

    if (country.code === "REGION") {
      onSelect?.(null);
      return;
    }

    onSelect?.(country.name);
  };

  return (
    <div ref={dropdownRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex items-center justify-between gap-2 px-4 py-2.5 rounded-full bg-[#F9EBD7] border border-[#045A38]/20 hover:border-[#E34222] text-[#045A38] text-xs sm:text-sm font-semibold transition-colors min-w-[175px]"
      >
        <span className="truncate">
          {selected?.code === 'REGION' ? 'Select Region' : selected?.name}
        </span>
        <svg
          className={`w-3.5 h-3.5 text-[#045A38]/70 transition-transform ${isOpen ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isOpen && (
        <div className="absolute left-0 bottom-full mb-2 w-72 rounded-2xl bg-[#F9EBD7] border border-[#045A38]/20 shadow-2xl z-50 overflow-hidden">
          <div className="p-2.5 border-b border-[#045A38]/10 bg-[#F2E2C9]/60">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search country or region..."
              className="w-full px-3 py-2 rounded-xl bg-[#F9EBD7] border border-[#045A38]/15 text-xs text-[#045A38] placeholder-[#045A38]/45 focus:outline-none focus:border-[#E34222]"
              autoFocus
            />
          </div>

          <div className="max-h-56 overflow-y-auto p-1.5 space-y-0.5">
            {filteredCountries.length === 0 ? (
              <p className="text-xs text-[#045A38]/55 text-center py-4">No region found</p>
            ) : (
              filteredCountries.map((country) => {
                const isSelected = selected?.code === country.code;
                return (
                  <button
                    key={country.code}
                    type="button"
                    onClick={() => handleSelect(country)}
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs sm:text-sm transition-colors flex items-center justify-between ${
                      isSelected
                        ? 'bg-[#045A38] text-[#F9EBD7] font-semibold'
                        : 'text-[#045A38] hover:bg-[#F2E2C9]'
                    }`}
                  >
                    <span className="truncate">{country.name}</span>
                    {isSelected && <span className="text-[10px]">✓</span>}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
