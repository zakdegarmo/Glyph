
import React from 'react';
import { SymbolSelector } from '../components/SymbolSelector';

interface FavoritesPanelProps {
  favorites: string[];
  onWordSelect: (word: string) => void;
  onAddFavorite: (symbol: string) => void;
  isLoading: boolean;
  availableGlyphs: string[];
}

export const FavoritesPanel: React.FC<FavoritesPanelProps> = ({ favorites, onWordSelect, onAddFavorite, isLoading, availableGlyphs }) => {
  return (
    <div className="pt-4">
      <h3 className="text-sm font-medium text-base-200 mb-3 text-center opacity-80">Favorite Glyphs & Words</h3>
      <div className="grid grid-cols-3 gap-2">
        {favorites.map(word => (
          <button
            key={word}
            onClick={() => onWordSelect(word)}
            className="h-10 bg-bg-dark border-2 border-gray-700 rounded-md text-sm font-semibold flex items-center justify-center hover:bg-gray-800 hover:border-brand-primary transition-colors focus:outline-none focus:ring-2 focus:ring-brand-primary truncate px-2"
            title={`Generate ${word}`}
            disabled={isLoading}
          >
            {word}
          </button>
        ))}
      </div>
      <div className="mt-3">
        <SymbolSelector symbols={availableGlyphs} onSymbolSelect={onAddFavorite} disabled={isLoading} />
      </div>
    </div>
  );
};
