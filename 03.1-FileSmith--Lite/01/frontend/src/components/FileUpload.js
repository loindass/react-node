import React, { useState, useRef } from 'react';

const FileUpload = ({ conversion, onConvert, isProcessing }) => {
  const [files, setFiles] = useState([]);
  const [textInput, setTextInput] = useState('');
  const [options, setOptions] = useState({});
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files);
    setFiles(selectedFiles);
  };

  const handleTextChange = (e) => {
    setTextInput(e.target.value);
  };

  const handleOptionChange = (key, value) => {
    setOptions(prev => ({ ...prev, [key]: value }));
  };

  const handleConvert = () => {
    if (conversion.id === 'text-to-pdf' && textInput.trim()) {
      onConvert(textInput, options);
    } else if (files.length > 0) {
      onConvert(files, options);
    } else {
      alert('Please provide input for conversion');
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const droppedFiles = Array.from(e.dataTransfer.files);
    setFiles(droppedFiles);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const renderOptions = () => {
    switch (conversion.id) {
      case 'text-to-pdf':
        return (
          <div className="mt-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">Font Size</label>
            <select 
              className="w-full p-2 border border-gray-300 rounded-md"
              value={options.fontSize || 12}
              onChange={(e) => handleOptionChange('fontSize', parseInt(e.target.value))}
            >
              <option value={10}>10px</option>
              <option value={12}>12px</option>
              <option value={14}>14px</option>
              <option value={16}>16px</option>
              <option value={18}>18px</option>
            </select>
          </div>
        );
      
      case 'split-pdf':
        return (
          <div className="mt-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">Pages (e.g., 1-3,5,7-9)</label>
            <input 
              type="text"
              className="w-full p-2 border border-gray-300 rounded-md"
              placeholder="1-3,5,7-9"
              value={options.pages || ''}
              onChange={(e) => handleOptionChange('pages', e.target.value)}
            />
          </div>
        );
      
      case 'reorder-pdf':
        return (
          <div className="mt-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">New Order (e.g., 3,1,2)</label>
            <input 
              type="text"
              className="w-full p-2 border border-gray-300 rounded-md"
              placeholder="3,1,2"
              value={options.order || ''}
              onChange={(e) => handleOptionChange('order', e.target.value)}
            />
            
            <label className="block text-sm font-medium text-gray-700 mt-3 mb-1">Rotation</label>
            <select 
              className="w-full p-2 border border-gray-300 rounded-md"
              value={options.rotation || 0}
              onChange={(e) => handleOptionChange('rotation', parseInt(e.target.value))}
            >
              <option value={0}>No rotation</option>
              <option value={90}>90°</option>
              <option value={180}>180°</option>
              <option value={270}>270°</option>
            </select>
          </div>
        );
      
      default:
        return null;
    }
  };

  return (
    <div>
      {conversion.id !== 'text-to-pdf' && conversion.id !== 'generate-pdf' ? (
        <div 
          className="border-2 border-dashed border-gray-300 rounded-md p-6 text-center cursor-pointer hover:border-primary-500 transition-colors"
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onClick={() => fileInputRef.current?.click()}
        >
          <input
            type="file"
            ref={fileInputRef}
            className="hidden"
            multiple={conversion.id === 'merge-pdfs'}
            onChange={handleFileChange}
            accept={conversion.id.includes('pdf') ? '.pdf' : 'image/*'}
          />
          
          <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
          </svg>
          
          <p className="mt-2 text-sm text-gray-600">
            {files.length > 0 
              ? `${files.length} file(s) selected` 
              : `Click to upload or drag and drop${conversion.id === 'merge-pdfs' ? ' multiple files' : ''}`
            }
          </p>
          <p className="text-xs text-gray-500 mt-1">
            {conversion.id.includes('pdf') ? 'PDF files only' : 'Images only'}
          </p>
        </div>
      ) : conversion.id === 'text-to-pdf' ? (
        <div className="mt-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">Text Content</label>
          <textarea
            className="w-full p-3 border border-gray-300 rounded-md h-32"
            placeholder="Enter text to convert to PDF..."
            value={textInput}
            onChange={handleTextChange}
          />
        </div>
      ) : null}

      {renderOptions()}

      <button
        className={`w-full mt-4 py-2 px-4 rounded-md text-white font-medium ${
          isProcessing ? 'bg-gray-400' : 'bg-primary-600 hover:bg-primary-700'
        } transition-colors`}
        onClick={handleConvert}
        disabled={isProcessing || (conversion.id === 'text-to-pdf' ? !textInput.trim() : files.length === 0)}
      >
        {isProcessing ? 'Processing...' : `Convert to ${conversion.name.split(' ').pop()}`}
      </button>
    </div>
  );
};

export default FileUpload;