import React, { useState, useRef } from 'react';
import { Upload, X, Check } from 'lucide-react';

interface ImageUploadProps {
  onImageSelect: (file: File) => void;
  preview?: string;
  disabled?: boolean;
  className?: string;
}

export function ImageUpload({ onImageSelect, preview, disabled, className = '' }: ImageUploadProps) {
  const [dragActive, setDragActive] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = (files: FileList | null) => {
    if (files && files.length > 0) {
      const file = files[0];
      if (file.type.startsWith('image/')) {
        onImageSelect(file);
      }
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (!disabled) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDragIn = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!disabled) {
      setDragActive(true);
    }
  };

  const handleDragOut = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
  };

  return (
    <div className={`relative ${className}`}>
      <div
        className={`
          border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-all
          ${dragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-gray-400'}
          ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
          ${preview ? 'border-green-500 bg-green-50' : ''}
        `}
        onDragEnter={handleDragIn}
        onDragLeave={handleDragOut}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => !disabled && inputRef.current?.click()}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          onChange={(e) => handleFiles(e.target.files)}
          disabled={disabled}
          className="hidden"
        />
        
        {preview ? (
          <div className="space-y-3">
            <div className="w-24 h-24 mx-auto rounded-lg overflow-hidden border-2 border-green-500">
              <img 
                src={preview} 
                alt="Preview" 
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex items-center justify-center text-green-600">
              <Check className="w-5 h-5 mr-2" />
              <span className="font-medium">Image uploaded successfully</span>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                // Reset the preview by calling onImageSelect with a new empty file
              }}
              className="text-sm text-blue-600 hover:text-blue-700"
            >
              Upload different image
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <Upload className="w-12 h-12 mx-auto text-gray-400" />
            <div>
              <p className="text-lg font-medium text-gray-700">
                {dragActive ? 'Drop your image here' : 'Upload your image'}
              </p>
              <p className="text-sm text-gray-500 mt-1">
                Drag & drop or click to select
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}