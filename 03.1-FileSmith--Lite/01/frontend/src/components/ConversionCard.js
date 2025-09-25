import React, { useState } from 'react';
import FileUpload from './FileUpload';
import ResultDisplay from './ResultDisplay';

const ConversionCard = ({ conversion, isActive, onSelect }) => {
  const [result, setResult] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState(null);

  const handleConversion = async (files, options = {}) => {
    setIsProcessing(true);
    setError(null);
    
    try {
      // Import and execute the appropriate conversion utility
      const utility = await import(`../utils/${conversion.id}`);
      const result = await utility.default(files, options);
      setResult(result);
    } catch (err) {
      console.error(`Error during ${conversion.name}:`, err);
      setError(err.message || 'An error occurred during conversion');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className={`bg-white rounded-lg shadow-md overflow-hidden transition-all duration-300 ${
      isActive ? 'ring-2 ring-primary-500' : 'hover:shadow-lg'
    }`}>
      <div 
        className="p-6 cursor-pointer" 
        onClick={onSelect}
      >
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-2">{conversion.name}</h3>
            <p className="text-gray-600 text-sm">{conversion.description}</p>
          </div>
          <div className="flex space-x-1">
            {conversion.frontend && (
              <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">Frontend</span>
            )}
            {conversion.backend && (
              <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full">Backend</span>
            )}
          </div>
        </div>
      </div>
      
      {isActive && (
        <div className="px-6 pb-6">
          <hr className="mb-4" />
          <FileUpload 
            conversion={conversion}
            onConvert={handleConversion}
            isProcessing={isProcessing}
          />
          {(result || error) && (
            <ResultDisplay 
              result={result}
              error={error}
              conversionType={conversion.id}
            />
          )}
        </div>
      )}
    </div>
  );
};

export default ConversionCard;