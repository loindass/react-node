import React, { useCallback, useState } from 'react';
import { motion } from 'framer-motion';
import { Upload, File, X, CloudUpload } from 'lucide-react';

const FileUpload = ({ onFilesSelect, acceptedTypes, multiple = false, maxFiles = 5, maxSizeMB = 50 }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [files, setFiles] = useState([]);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const validateFiles = (fileList) => {
    const newFiles = Array.from(fileList);
    const validFiles = [];
    const errors = [];

    newFiles.forEach(file => {
      if (acceptedTypes && !acceptedTypes.includes(file.type)) {
        errors.push(`"${file.name}" - Invalid file type`);
        return;
      }

      if (file.size > maxSizeMB * 1024 * 1024) {
        errors.push(`"${file.name}" - File too large (max ${maxSizeMB}MB)`);
        return;
      }

      if (files.length + validFiles.length >= maxFiles) {
        errors.push(`Maximum ${maxFiles} files allowed`);
        return;
      }

      validFiles.push(file);
    });

    if (errors.length > 0) {
      alert(errors.join('\n'));
    }

    return validFiles;
  };

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
    
    const validFiles = validateFiles(e.dataTransfer.files);
    if (validFiles.length > 0) {
      const updatedFiles = multiple ? [...files, ...validFiles] : validFiles;
      setFiles(updatedFiles);
      onFilesSelect(updatedFiles);
    }
  }, [files, multiple, onFilesSelect, acceptedTypes, maxFiles, maxSizeMB]);

  const handleFileSelect = (e) => {
    const validFiles = validateFiles(e.target.files);
    if (validFiles.length > 0) {
      const updatedFiles = multiple ? [...files, ...validFiles] : validFiles;
      setFiles(updatedFiles);
      onFilesSelect(updatedFiles);
    }
    e.target.value = '';
  };

  const removeFile = (index) => {
    const updatedFiles = files.filter((_, i) => i !== index);
    setFiles(updatedFiles);
    onFilesSelect(updatedFiles);
  };

  return (
    <div className="space-y-4">
      <motion.div
        className={`drop-zone ${isDragging ? 'border-primary-500 bg-blue-100' : ''}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
      >
        <input
          type="file"
          multiple={multiple}
          accept={acceptedTypes?.join(',')}
          onChange={handleFileSelect}
          className="hidden"
          id="file-upload"
        />
        <label htmlFor="file-upload" className="cursor-pointer">
          <CloudUpload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-lg font-semibold text-gray-700 mb-2">
            Drag & drop files here
          </p>
          <p className="text-gray-500 text-sm">
            or <span className="text-primary-600 font-medium">browse files</span>
          </p>
          <p className="text-gray-400 text-xs mt-2">
            {acceptedTypes ? `Supported: ${acceptedTypes.map(t => t.split('/')[1]).join(', ')}` : 'All files'} • Max {maxSizeMB}MB per file
          </p>
        </label>
      </motion.div>

      {files.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-2"
        >
          <h4 className="font-medium text-gray-700">Selected files:</h4>
          {files.map((file, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
            >
              <div className="flex items-center space-x-3">
                <File className="w-5 h-5 text-primary-500" />
                <div>
                  <p className="font-medium text-gray-800">{file.name}</p>
                  <p className="text-sm text-gray-500">
                    {(file.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
              </div>
              <button
                onClick={() => removeFile(index)}
                className="p-1 hover:bg-gray-200 rounded-full transition-colors"
              >
                <X className="w-4 h-4 text-gray-500" />
              </button>
            </motion.div>
          ))}
        </motion.div>
      )}
    </div>
  );
};

export default FileUpload;