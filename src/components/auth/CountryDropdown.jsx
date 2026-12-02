'use client';

import { useState, useRef, useEffect, useMemo, memo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// ✅ PERFORMANCE: Memoized component to prevent unnecessary re-renders
const CountryDropdown = memo(({ value, onChange, required = false }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const dropdownRef = useRef(null);
  const searchInputRef = useRef(null);

  // ✅ PERFORMANCE: Import countries dynamically only when needed
  const [countries, setCountries] = useState([]);

  useEffect(() => {
    // Lazy load countries list
    import('../../app/drafter/countries').then((module) => {
      // Filter out the "Select Region" placeholder
      const validCountries = module.countries.filter(c => c.code !== 'REGION');
      setCountries(validCountries);
    });
  }, []);

  // ✅ PERFORMANCE: Memoize filtered list to avoid recalculating on every render
  const filteredCountries = useMemo(() => {
    if (!searchTerm) return countries;
    return countries.filter(country =>
      country.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [searchTerm, countries]);

  // ✅ PERFORMANCE: Memoize selected country
  const selectedCountry = useMemo(() => 
    countries.find(c => c.name === value),
    [value, countries]
  );

  // Close dropdown when clicking outside
  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  // Focus search input when dropdown opens
  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      setTimeout(() => searchInputRef.current?.focus(), 0);
    }
  }, [isOpen]);

  const handleSelect = (country) => {
    onChange(country.name);
    setIsOpen(false);
    setSearchTerm('');
  };

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-4 py-3 bg-[#F9EBD7] border border-[#045A38]/15 hover:border-[#E34222] rounded-2xl text-[#045A38] text-sm text-left focus:outline-none focus:border-[#E34222] transition-all flex items-center justify-between"
      >
        <div className="flex items-center gap-2 min-w-0">
          {selectedCountry ? (
            <>
              <img 
                src={selectedCountry.flag} 
                alt=""
                className="w-5 h-3.5 object-cover rounded flex-shrink-0"
                loading="lazy"
              />
              <span className="truncate">{selectedCountry.name}</span>
            </>
          ) : (
            <span className="text-[#045A38]/40">Select Country</span>
          )}
        </div>
        <svg 
          className={`w-3.5 h-3.5 text-[#045A38]/60 transition-transform flex-shrink-0 ${isOpen ? 'rotate-180' : ''}`}
          fill="none" 
          stroke="currentColor" 
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* Dropdown Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 bottom-full mb-1.5 z-50 w-64 bg-[#F9EBD7] border border-[#045A38]/20 rounded-2xl shadow-2xl overflow-hidden"
          >
            {/* Search Input */}
            <div className="p-2 border-b border-[#045A38]/10 bg-[#F2E2C9]/70">
              <div className="relative">
                <svg 
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#045A38]/45"
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search..."
                  className="w-full pl-8 pr-3 py-2 bg-[#F9EBD7] border border-[#045A38]/15 rounded-xl text-[#045A38] text-xs placeholder-[#045A38]/40 focus:outline-none focus:border-[#E34222] transition-all"
                />
              </div>
            </div>

            {/* Country List */}
            <div className="max-h-56 overflow-y-auto overscroll-contain p-1.5 space-y-0.5">
              {filteredCountries.length > 0 ? (
                filteredCountries.map((country) => (
                  <button
                    key={country.code}
                    type="button"
                    onClick={() => handleSelect(country)}
                    className={`w-full px-3 py-2 text-left rounded-xl transition-colors flex items-center gap-2.5 text-xs sm:text-sm ${
                      value === country.name
                        ? 'bg-[#045A38] text-[#F9EBD7] font-semibold'
                        : 'text-[#045A38] hover:bg-[#F2E2C9]'
                    }`}
                  >
                    <img 
                      src={country.flag} 
                      alt=""
                      className="w-5 h-3.5 object-cover rounded flex-shrink-0"
                      loading="lazy"
                    />
                    <span className="truncate">{country.name}</span>
                    {value === country.name && (
                      <svg className="w-3.5 h-3.5 text-[#F9EBD7] ml-auto flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    )}
                  </button>
                ))
              ) : (
                <div className="px-3 py-6 text-center text-[#045A38]/55 text-xs">
                  No countries found
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
});

CountryDropdown.displayName = 'CountryDropdown';

export default CountryDropdown;