import React, { useState } from 'react';
import Header from './components/Header';
import ConversionCard from './components/ConversionCard';
import './App.css';

function App() {
  const [activeConversion, setActiveConversion] = useState(null);

  const conversions = [
    { id: 'image-to-pdf', name: 'Image to PDF', description: 'Convert images to PDF documents', frontend: true },
    { id: 'canvas-to-pdf', name: 'Canvas to PDF', description: 'Convert canvas elements to PDF', frontend: true },
    { id: 'html-to-pdf', name: 'HTML to PDF', description: 'Convert HTML content to PDF', frontend: true },
    { id: 'text-to-pdf', name: 'Text to PDF', description: 'Convert text content to PDF', frontend: true, backend: true },
    { id: 'merge-pdfs', name: 'Merge PDFs', description: 'Combine multiple PDF files into one', frontend: true, backend: true },
    { id: 'split-pdf', name: 'Split PDF', description: 'Extract specific pages from a PDF', frontend: true, backend: true },
    { id: 'reorder-pdf', name: 'Reorder PDF Pages', description: 'Change the order of pages in a PDF', frontend: true, backend: true },
    { id: 'compress-pdf', name: 'Compress PDF', description: 'Reduce the file size of a PDF', frontend: true, backend: true },
    { id: 'extract-text', name: 'Extract Text from PDF', description: 'Get text content from PDF files', frontend: true, backend: true },
    { id: 'generate-pdf', name: 'Generate PDF', description: 'Create PDFs programmatically', backend: true },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-800 mb-4">DABA Converter</h1>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            Convert files between different formats with our easy-to-use online tool. 
            All processing happens in your browser for maximum privacy and security.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {conversions.map(conversion => (
            <ConversionCard
              key={conversion.id}
              conversion={conversion}
              isActive={activeConversion === conversion.id}
              onSelect={() => setActiveConversion(
                activeConversion === conversion.id ? null : conversion.id
              )}
            />
          ))}
        </div>
      </main>
    </div>
  );
}

export default App;