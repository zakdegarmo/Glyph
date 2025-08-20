
import React, { useCallback, useState } from 'react';
import { UploadIcon } from './icons';

interface FontUploaderProps {
  onFontFileChange: (file: File) => void;
  fontFileName: string | null;
}

export const FontUploader: React.FC<FontUploaderProps> = ({ onFontFileChange, fontFileName }) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = (files: FileList | null) => {
    if (files && files.length > 0) {
      onFontFileChange(files[0]);
    }
  };

  const handleDragEnter = useCallback((e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);
  
  const handleDragOver = useCallback((e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback((e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    handleFileChange(e.dataTransfer.files);
  }, [onFontFileChange]);

  if (fontFileName) {
    return (
      <div className="space-y-2">
        <label className="block text-sm font-medium text-base-200">
          Loaded Font
        </label>
        <div className="flex items-center justify-between bg-bg-dark p-3 rounded-lg border-2 border-gray-700">
            <span className="text-brand-secondary truncate">{fontFileName}</span>
            <label htmlFor="font-input" className="text-sm text-brand-primary hover:underline cursor-pointer ml-4 flex-shrink-0">
                Change
                <input
                    id="font-input"
                    type="file"
                    accept=".ttf,.otf"
                    onChange={(e) => handleFileChange(e.target.files)}
                    className="hidden"
                />
            </label>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2">
       <label className="block text-sm font-medium text-base-200">
        Step 1: Upload a Font
      </label>
      <label
        htmlFor="font-input"
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        className={`flex flex-col items-center justify-center w-full h-32 px-4 text-center bg-bg-dark border-2 border-dashed rounded-lg cursor-pointer transition-colors duration-200 ${isDragging ? 'border-brand-primary bg-brand-primary/10' : 'border-gray-700 hover:border-gray-500'}`}
      >
        <UploadIcon />
        <p className="mt-2 text-sm text-gray-400">
          <span className="font-semibold text-brand-secondary">Click to upload</span> or drag and drop
        </p>
        <p className="text-xs text-gray-500">TTF or OTF files</p>
        <input
          id="font-input"
          type="file"
          accept=".ttf,.otf"
          onChange={(e) => handleFileChange(e.target.files)}
          className="hidden"
        />
      </label>
    </div>
  );
};
