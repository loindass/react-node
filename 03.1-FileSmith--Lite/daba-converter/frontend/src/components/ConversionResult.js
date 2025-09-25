import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, Download, AlertCircle, Info } from 'lucide-react';

const ConversionResult = ({ result, type, onDownload }) => {
  if (!result) return null;

  const isSuccess = result.success;
  const isBackendConversion = type === 'backend';

  const handleDownload = (fileName = 'converted.pdf') => {
    if (isBackendConversion && result.pdf) {
      onDownload(result.pdf, fileName);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`card border-l-4 ${
        isSuccess ? 'border-green-500' : 'border-red-500'
      }`}
    >
      <div className="flex items-start space-x-4">
        <div className={`p-2 rounded-full ${
          isSuccess ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
        }`}>
          {isSuccess ? (
            <CheckCircle className="w-6 h-6" />
          ) : (
            <AlertCircle className="w-6 h-6" />
          )}
        </div>
        
        <div className="flex-1">
          <h3 className={`font-semibold text-lg ${
            isSuccess ? 'text-green-800' : 'text-red-800'
          }`}>
            {isSuccess ? 'Conversion Successful!' : 'Conversion Failed'}
          </h3>
          
          <p className={`mt-1 ${isSuccess ? 'text-green-600' : 'text-red-600'}`}>
            {result.message || (isSuccess ? 'Your file has been converted successfully.' : result.error)}
          </p>

          {isSuccess && isBackendConversion && result.pdf && (
            <div className="mt-4 p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Info className="w-4 h-4 text-blue-500" />
                  <span className="text-sm text-gray-600">Ready for download</span>
                </div>
                <button
                  onClick={() => handleDownload()}
                  className="btn-primary text-sm px-4 py-2"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Download PDF
                </button>
              </div>
            </div>
          )}

          {result.reduction !== undefined && (
            <div className="mt-3 p-2 bg-blue-50 rounded">
              <p className="text-sm text-blue-700">
                Size reduced by <strong>{result.reduction}%</strong>
                {result.originalSize && result.compressedSize && (
                  <> • From <strong>{result.originalSize}</strong> to <strong>{result.compressedSize}</strong></>
                )}
              </p>
            </div>
          )}

          {result.pages && result.originalPages && (
            <div className="mt-2 p-2 bg-green-50 rounded">
              <p className="text-sm text-green-700">
                Extracted <strong>{result.pages}</strong> pages from original <strong>{result.originalPages}</strong> pages
              </p>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default ConversionResult;