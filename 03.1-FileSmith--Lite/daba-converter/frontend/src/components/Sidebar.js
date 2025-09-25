import React from 'react';
import { motion } from 'framer-motion';
import { 
  Image, FileText, Merge, Scissors, Zip, Type, Code, Palette, Download 
} from 'lucide-react';

const Sidebar = ({ activeConversion, onConversionChange }) => {
  const conversionGroups = [
    {
      title: 'Frontend Conversions',
      items: [
        { id: 'image-to-pdf', name: 'Image to PDF', icon: Image, color: 'text-green-600' },
        { id: 'text-to-pdf', name: 'Text to PDF', icon: Type, color: 'text-blue-600' },
        { id: 'html-to-pdf', name: 'HTML to PDF', icon: Code, color: 'text-purple-600' },
        { id: 'canvas-to-pdf', name: 'Canvas to PDF', icon: Palette, color: 'text-orange-600' },
        { id: 'merge-pdfs', name: 'Merge PDFs', icon: Merge, color: 'text-indigo-600' },
        { id: 'split-pdf', name: 'Split PDF', icon: Scissors, color: 'text-red-600' },
        { id: 'compress-pdf', name: 'Compress PDF', icon: Zip, color: 'text-yellow-600' },
      ]
    },
    {
      title: 'Backend Conversions',
      items: [
        { id: 'pdf-to-text', name: 'PDF to Text', icon: FileText, color: 'text-green-600' },
        { id: 'generate-pdf', name: 'Generate PDF', icon: Download, color: 'text-blue-600' },
      ]
    }
  ];

  return (
    <motion.div
      initial={{ x: -100, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      className="w-full lg:w-64 bg-white rounded-2xl shadow-lg h-fit sticky top-6"
    >
      <div className="p-6 border-b border-gray-200">
        <h2 className="text-xl font-bold text-gray-900">Conversions</h2>
        <p className="text-sm text-gray-600 mt-1">Choose conversion type</p>
      </div>

      <div className="p-4 space-y-6">
        {conversionGroups.map((group, groupIndex) => (
          <div key={groupIndex}>
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
              {group.title}
            </h3>
            <div className="space-y-1">
              {group.items.map((item) => {
                const IconComponent = item.icon;
                const isActive = activeConversion === item.id;
                
                return (
                  <motion.button
                    key={item.id}
                    onClick={() => onConversionChange(item.id)}
                    className={`w-full flex items-center space-x-3 px-3 py-2 rounded-xl text-left transition-all duration-200 ${
                      isActive 
                        ? 'bg-gradient-to-r from-gradient-start to-gradient-end text-white shadow-lg' 
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <IconComponent className={`w-5 h-5 ${isActive ? 'text-white' : item.color}`} />
                    <span className="font-medium text-sm">{item.name}</span>
                  </motion.button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
};

export default Sidebar;