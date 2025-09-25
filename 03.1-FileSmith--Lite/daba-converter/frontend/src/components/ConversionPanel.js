import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import FileUpload from './FileUpload';
import ConversionResult from './ConversionResult';
import LoadingSpinner from './LoadingSpinner';
import { pdfApi } from '../utils/api';
import { 
  imageToPdf, 
  canvasToPdf, 
  htmlToPdf, 
  textToPdf, 
  mergePdfs, 
  splitPdf, 
  compressPdf,
  downloadFile 
} from '../utils/converterUtils';

const ConversionPanel = ({ conversionType }) => {
  const [files, setFiles] = useState([]);
  const [isConverting, setIsConverting] = useState(false);
  const [result, setResult] = useState(null);
  const [textContent, setTextContent] = useState('');
  const [htmlContent, setHtmlContent] = useState('');
  const [splitRange, setSplitRange] = useState({ start: 1, end: 1 });
  const canvasRef = useRef(null);

  const conversionConfigs = {
    'image-to-pdf': {
      title: 'Image to PDF',
      description: 'Convert images to PDF documents with auto-fitting',
      acceptedTypes: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
      multiple: false
    },
    'canvas-to-pdf': {
      title: 'Canvas to PDF',
      description: 'Convert HTML canvas elements to PDF',
      acceptedTypes: null,
      multiple: false
    },
    'html-to-pdf': {
      title: 'HTML to PDF',
      description: 'Convert HTML content to PDF documents',
      acceptedTypes: ['text/html'],
      multiple: false
    },
    'text-to-pdf': {
      title: 'Text to PDF',
      description: 'Convert plain text to formatted PDF documents',
      acceptedTypes: ['text/plain'],
      multiple: false
    },
    'merge-pdfs': {
      title: 'Merge PDFs',
      description: 'Combine multiple PDF files into one document',
      acceptedTypes: ['application/pdf'],
      multiple: true,
      maxFiles: 10
    },
    'split-pdf': {
      title: 'Split PDF',
      description: 'Extract specific pages from a PDF document',
      acceptedTypes: ['application/pdf'],
      multiple: false
    },
    'compress-pdf': {
      title: 'Compress PDF',
      description: 'Reduce PDF file size while maintaining quality',
      acceptedTypes: ['application/pdf'],
      multiple: false
    },
    'pdf-to-text': {
      title: 'PDF to Text',
      description: 'Extract text content from PDF documents',
      acceptedTypes: ['application/pdf'],
      multiple: false
    },
    'generate-pdf': {
      title: 'Generate PDF',
      description: 'Create a sample PDF programmatically',
      acceptedTypes: null,
      multiple: false
    }
  };

  const config = conversionConfigs[conversionType];
  const isBackendConversion = ['pdf-to-text', 'merge-pdfs', 'split-pdf', 'compress-pdf', 'generate-pdf'].includes(conversionType);

  const handleConvert = async () => {
    if (isBackendConversion && files.length === 0 && conversionType !== 'generate-pdf') {
      alert('Please select a file first');
      return;
    }

    if (!isBackendConversion && files.length === 0 && conversionType !== 'text-to-pdf' && conversionType !== 'html-to-pdf' && conversionType !== 'canvas-to-pdf') {
      alert('Please select a file first');
      return;
    }

    setIsConverting(true);
    setResult(null);

    try {
      let conversionResult;

      switch (conversionType) {
        case 'image-to-pdf':
          await imageToPdf(files[0]);
          conversionResult = { success: true, message: 'Image converted to PDF successfully' };
          break;

        case 'text-to-pdf':
          if (!textContent.trim()) {
            throw new Error('Please enter some text to convert');
          }
          await textToPdf(textContent);
          conversionResult = { success: true, message: 'Text converted to PDF successfully' };
          break;

        case 'html-to-pdf':
          let htmlElement;
          if (files.length > 0) {
            // If file is uploaded, read its content
            const text = await files[0].text();
            const tempDiv = document.createElement('div');
            tempDiv.innerHTML = text;
            htmlElement = tempDiv;
          } else if (htmlContent.trim()) {
            // Use textarea content
            const tempDiv = document.createElement('div');
            tempDiv.innerHTML = htmlContent;
            htmlElement = tempDiv;
          } else {
            throw new Error('Please provide HTML content or upload an HTML file');
          }
          await htmlToPdf(htmlElement);
          conversionResult = { success: true, message: 'HTML converted to PDF successfully' };
          break;

        case 'canvas-to-pdf':
          if (!canvasRef.current) {
            throw new Error('Please create a canvas element first');
          }
          await canvasToPdf(canvasRef.current);
          conversionResult = { success: true, message: 'Canvas converted to PDF successfully' };
          break;

        case 'merge-pdfs':
          if (files.length < 2) {
            throw new Error('Please select at least 2 PDF files to merge');
          }
          if (isBackendConversion) {
            const response = await pdfApi.merge(files);
            conversionResult = response.data;
          } else {
            await mergePdfs(files);
            conversionResult = { success: true, message: `Successfully merged ${files.length} PDFs` };
          }
          break;

        case 'split-pdf':
          if (isBackendConversion) {
            const response = await pdfApi.split(files[0], splitRange.start, splitRange.end);
            conversionResult = response.data;
          } else {
            await splitPdf(files[0], splitRange.start, splitRange.end);
            conversionResult = { success: true, message: `PDF split from page ${splitRange.start} to ${splitRange.end}` };
          }
          break;

        case 'compress-pdf':
          if (isBackendConversion) {
            const response = await pdfApi.compress(files[0]);
            conversionResult = response.data;
          } else {
            await compressPdf(files[0]);
            conversionResult = { success: true, message: 'PDF compressed successfully' };
          }
          break;

        case 'pdf-to-text':
          const textResponse = await pdfApi.toText(files[0]);
          conversionResult = textResponse.data;
          break;

        case 'generate-pdf':
          const generateResponse = await pdfApi.generateSample();
          conversionResult = generateResponse.data;
          break;

        default:
          throw new Error('Conversion type not supported');
      }

      setResult(conversionResult);
    } catch (error) {
      console.error('Conversion error:', error);
      setResult({ 
        success: false, 
        error: error.response?.data?.message || error.message || 'Conversion failed' 
      });
    } finally {
      setIsConverting(false);
    }
  };

  const handleDownload = (base64Data, fileName = 'converted.pdf') => {
    try {
      const byteCharacters = atob(base64Data);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      downloadFile(byteArray, fileName, 'application/pdf');
    } catch (error) {
      console.error('Download error:', error);
      alert('Error downloading file');
    }
  };

  const drawSampleCanvas = () => {
    if (!canvasRef.current) return;
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    
    // Set canvas size
    canvas.width = 400;
    canvas.height = 300;
    
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw background
    ctx.fillStyle = '#f0f9ff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw sample content
    ctx.fillStyle = '#0369a1';
    ctx.font = 'bold 24px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Sample Canvas', canvas.width / 2, 60);
    
    ctx.fillStyle = '#0ea5e9';
    ctx.font = '16px Arial';
    ctx.fillText('DABA Converter', canvas.width / 2, 100);
    
    // Draw shapes
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(100, 180, 40, 0, 2 * Math.PI);
    ctx.fill();
    
    ctx.fillStyle = '#10b981';
    ctx.fillRect(180, 140, 80, 80);
    
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.moveTo(300, 140);
    ctx.lineTo(340, 220);
    ctx.lineTo(260, 220);
    ctx.closePath();
    ctx.fill();
  };

  const renderAdditionalInputs = () => {
    switch (conversionType) {
      case 'text-to-pdf':
        return (
          <div className="space-y-3">
            <label className="block text-sm font-medium text-gray-700">Text Content</label>
            <textarea
              value={textContent}
              onChange={(e) => setTextContent(e.target.value)}
              placeholder="Enter text to convert to PDF..."
              className="input-field h-32 resize-none"
              rows={6}
            />
          </div>
        );

      case 'html-to-pdf':
        return (
          <div className="space-y-3">
            <label className="block text-sm font-medium text-gray-700">HTML Content</label>
            <textarea
              value={htmlContent}
              onChange={(e) => setHtmlContent(e.target.value)}
              placeholder="Enter HTML content or select an HTML file..."
              className="input-field h-32 resize-none font-mono text-sm"
              rows={6}
            />
            <p className="text-sm text-gray-500">Or use the file upload above for HTML files</p>
          </div>
        );

      case 'split-pdf':
        return (
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Start Page</label>
              <input
                type="number"
                min="1"
                value={splitRange.start}
                onChange={(e) => setSplitRange(prev => ({ ...prev, start: parseInt(e.target.value) || 1 }))}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">End Page</label>
              <input
                type="number"
                min="1"
                value={splitRange.end}
                onChange={(e) => setSplitRange(prev => ({ ...prev, end: parseInt(e.target.value) || 1 }))}
                className="input-field"
              />
            </div>
          </div>
        );

      case 'canvas-to-pdf':
        return (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <label className="block text-sm font-medium text-gray-700">Canvas Preview</label>
              <button
                type="button"
                onClick={drawSampleCanvas}
                className="btn-secondary text-sm px-3 py-1"
              >
                Draw Sample
              </button>
            </div>
            <canvas
              ref={canvasRef}
              className="w-full h-64 border border-gray-300 rounded-lg bg-gray-50"
            />
            <p className="text-sm text-gray-500">
              Click "Draw Sample" to create a sample canvas or draw your own content
            </p>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl mx-auto space-y-6"
    >
      <div className="text-center">
        <h2 className="text-3xl font-bold text-gray-900">{config.title}</h2>
        <p className="text-gray-600 mt-2">{config.description}</p>
      </div>

      <div className="card">
        {conversionType !== 'generate-pdf' && (
          <>
            <FileUpload
              onFilesSelect={setFiles}
              acceptedTypes={config.acceptedTypes}
              multiple={config.multiple}
              maxFiles={config.maxFiles}
            />
            {renderAdditionalInputs()}
          </>
        )}

        <div className="flex justify-center mt-6">
          <motion.button
            onClick={handleConvert}
            disabled={isConverting}
            className={`btn-primary ${isConverting ? 'opacity-50 cursor-not-allowed' : ''}`}
            whileHover={!isConverting ? { scale: 1.05 } : {}}
            whileTap={!isConverting ? { scale: 0.95 } : {}}
          >
            {isConverting ? (
              <div className="flex items-center">
                <LoadingSpinner size="small" text="" />
                <span className="ml-2">Converting...</span>
              </div>
            ) : (
              `Convert ${conversionType.includes('to-pdf') ? 'to PDF' : ''}`
            )}
          </motion.button>
        </div>
      </div>

      {result && (
        <ConversionResult
          result={result}
          type={isBackendConversion ? 'backend' : 'frontend'}
          onDownload={handleDownload}
        />
      )}

      {conversionType === 'pdf-to-text' && result?.success && (
        <div className="card">
          <h4 className="font-semibold text-gray-800 mb-3">Extracted Text:</h4>
          <div className="p-4 bg-gray-50 rounded-lg max-h-64 overflow-y-auto">
            <pre className="whitespace-pre-wrap text-sm text-gray-700">
              {result.text || 'No text content found'}
            </pre>
          </div>
          <p className="text-sm text-gray-500 mt-2">
            Pages processed: {result.pages || 1}
          </p>
        </div>
      )}
    </motion.div>
  );
};

export default ConversionPanel;