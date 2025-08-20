
import React from 'react';

interface SymbolSelectorProps {
  symbols: string[];
  onSymbolSelect: (symbol: string) => void;
  disabled?: boolean;
}

export const SymbolSelector: React.FC<SymbolSelectorProps> = ({ symbols, onSymbolSelect, disabled }) => {
  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const symbol = e.target.value;
    if (symbol) {
      onSymbolSelect(symbol);
      e.target.value = ''; // Reset selector
    }
  };

  return (
    <select
      onChange={handleChange}
      disabled={disabled || symbols.length === 0}
      className="w-full h-10 bg-bg-dark border-2 border-gray-700 rounded-md text-sm font-semibold text-center text-base-200 hover:bg-gray-800 hover:border-brand-primary transition-colors focus:outline-none focus:ring-2 focus:ring-brand-primary cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
      title="Add a symbol to favorites"
      aria-label="Add a symbol to favorites"
    >
      <option value="">{symbols.length > 0 ? '+ Add Symbol from Font' : 'Upload Font to Browse'}</option>
      {symbols.map(symbol => (
        <option key={symbol} value={symbol}>
          {symbol}
        </option>
      ))}
    </select>
  );
};
