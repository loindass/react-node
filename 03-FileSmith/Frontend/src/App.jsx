import React, { useState, useRef, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import './App.css';

const App = () => {
  // State variables
  const [activeTab, setActiveTab] = useState('convert');
  const [convertedFileUrl, setConvertedFileUrl] = useState(null);
  const [progress, setProgress] = useState(0);
  const [isConverting, setIsConverting] = useState(false);
  const [notification, setNotification] = useState({ message: '', isError: false, show: false });
  const [mergeFiles, setMergeFiles] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);

  // Refs
  const progressIntervalRef = useRef(null);
  const fileInputRef = useRef(null);
  const mergeFileInputRef = useRef(null);
  const compressFileInputRef = useRef(null);

  // React Hook Form setup
  const { register, handleSubmit, watch, setValue, reset, control, formState: { errors } } = useForm({
    defaultValues: {
      operation: 'pdf-to-image',
      compressionLevel: 'low',
      htmlContent: '',
      file: null
    }
  });

  // Watch form values
  const watchedOperation = watch('operation');
  const watchedHtmlContent = watch('htmlContent');
  const watchedCompressionLevel = watch('compressionLevel');

  // Handle tab switching
  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    reset({
      operation: 'pdf-to-image',
      compressionLevel: 'low',
      htmlContent: '',
      file: null
    });
    setConvertedFileUrl(null);
    setProgress(0);
    setMergeFiles([]);
    setSelectedFile(null);
  };

  // Handle drag and drop
  const handleDragOver = (e) => {
    e.preventDefault();
    e.currentTarget.style.borderColor = 'var(--accent)';
    e.currentTarget.style.backgroundColor = '#f1fcff';
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.currentTarget.style.borderColor = '#ced4da';
    e.currentTarget.style.backgroundColor = 'var(--light)';
  };

  const handleDrop = (e, fieldName) => {
    e.preventDefault();
    e.currentTarget.style.borderColor = '#ced4da';
    e.currentTarget.style.backgroundColor = 'var(--light)';

    if (e.dataTransfer.files && e.dataTransfer.files.length) {
      if (fieldName === 'mergeFiles') {
        setMergeFiles(Array.from(e.dataTransfer.files));
      } else {
        const file = e.dataTransfer.files[0];
        setSelectedFile(file);
        setValue('file', file);
      }
    }
  };

  // Handle browse button click
  const handleBrowseClick = (inputRef) => {
    if (inputRef && inputRef.current) {
      inputRef.current.click();
    }
  };

  // Handle file input change
  const handleFileInputChange = (e, fieldName) => {
    if (e.target.files && e.target.files.length) {
      if (fieldName === 'mergeFiles') {
        setMergeFiles(Array.from(e.target.files));
      } else {
        const file = e.target.files[0];
        setSelectedFile(file);
        setValue('file', file);
      }
    }
  };

  // Handle download button click
  const handleDownloadClick = () => {
    if (convertedFileUrl) {
      const a = document.createElement('a');
      a.href = convertedFileUrl;
      a.download = `converted-file.${getFileExtension(watchedOperation)}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };

  // Helper functions
  const formatFileSize = (bytes) => {
    if (!bytes || bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileExtension = (operation) => {
    const extensionMap = {
      'pdf-to-image': 'zip',
      'pdf-to-docx': 'docx',
      'pdf-to-excel': 'xlsx',
      'pdf-to-text': 'txt',
      'pdf-to-html': 'html',
      'image-to-pdf': 'pdf',
      'docx-to-pdf': 'pdf',
      'excel-to-pdf': 'pdf',
      'text-to-pdf': 'pdf',
      'html-to-pdf': 'pdf',
      'canvas-to-pdf': 'pdf'
    };
    return extensionMap[operation] || 'pdf';
  };

  const simulateConversion = (data) => {
    setIsConverting(true);
    setProgress(0);

    progressIntervalRef.current = setInterval(() => {
      setProgress(prevProgress => {
        const newProgress = prevProgress + Math.random() * 5;
        if (newProgress >= 100) {
          clearInterval(progressIntervalRef.current);

          // Simulate a converted file URL (using the original file for demo)
          const file = data.file || data.htmlContent;
          setConvertedFileUrl(URL.createObjectURL(
            typeof file === 'string' ? new Blob([file], { type: 'text/html' }) : file
          ));

          // Show notification after a short delay
          setTimeout(() => {
            showNotification('Conversion completed successfully!');
          }, 500);

          setIsConverting(false);
          return 100;
        }
        return newProgress;
      });
    }, 200);
  };

  const simulateMerge = (files) => {
    setIsConverting(true);
    setProgress(0);

    progressIntervalRef.current = setInterval(() => {
      setProgress(prevProgress => {
        const newProgress = prevProgress + Math.random() * 5;
        if (newProgress >= 100) {
          clearInterval(progressIntervalRef.current);

          // Simulate a merged file URL (using the first file for demo)
          setConvertedFileUrl(URL.createObjectURL(files[0]));

          // Show notification after a short delay
          setTimeout(() => {
            showNotification('PDFs merged successfully!');
          }, 500);

          setIsConverting(false);
          return 100;
        }
        return newProgress;
      });
    }, 200);
  };

  const simulateCompression = (data) => {
    setIsConverting(true);
    setProgress(0);

    progressIntervalRef.current = setInterval(() => {
      setProgress(prevProgress => {
        const newProgress = prevProgress + Math.random() * 5;
        if (newProgress >= 100) {
          clearInterval(progressIntervalRef.current);

          // Simulate a compressed file URL
          setConvertedFileUrl(URL.createObjectURL(data.file));

          // Show notification after a short delay
          setTimeout(() => {
            showNotification(`PDF compressed with ${data.compressionLevel} compression!`);
          }, 500);

          setIsConverting(false);
          return 100;
        }
        return newProgress;
      });
    }, 200);
  };

  const showNotification = (message, isError = false) => {
    setNotification({ message, isError, show: true });

    setTimeout(() => {
      setNotification({ message: '', isError: false, show: false });
    }, 3000);
  };

  // Form submission handlers
  const onSubmitConvert = (data) => {
    if (data.operation === 'html-to-pdf' && !data.htmlContent.trim()) {
      showNotification('Please enter HTML content', true);
      return;
    }

    if (data.operation !== 'html-to-pdf' && !data.file) {
      showNotification('Please select a file', true);
      return;
    }

    simulateConversion(data);
  };

  const onSubmitMerge = () => {
    if (mergeFiles.length < 2) {
      showNotification('Please select at least 2 PDF files to merge', true);
      return;
    }

    simulateMerge(mergeFiles);
  };

  const onSubmitCompress = (data) => {
    if (!data.file) {
      showNotification('Please select a PDF file to compress', true);
      return;
    }

    simulateCompression(data);
  };

  // Clean up on unmount
  useEffect(() => {
    return () => {
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current);
      }
    };
  }, []);

  return (
    <div className="container">
      <header>
        <h1>File Converter Pro</h1>
        <p>Convert between PDF, images, documents, and more with our easy-to-use tool</p>
      </header>

      <div className="app-container">
        <div className="tabs-container">
          <div
            className={`tab ${activeTab === 'convert' ? 'active' : ''}`}
            onClick={() => handleTabChange('convert')}
          >
            <i className="fas fa-exchange-alt"></i>
            <span>Convert Files</span>
          </div>
          <div
            className={`tab ${activeTab === 'merge' ? 'active' : ''}`}
            onClick={() => handleTabChange('merge')}
          >
            <i className="fas fa-object-group"></i>
            <span>Merge PDFs</span>
          </div>
          <div
            className={`tab ${activeTab === 'compress' ? 'active' : ''}`}
            onClick={() => handleTabChange('compress')}
          >
            <i className="fas fa-compress-arrows-alt"></i>
            <span>Compress PDF</span>
          </div>
        </div>

        {/* Convert Section */}
        {activeTab === 'convert' && (
          <div className="conversion-area">
            <form onSubmit={handleSubmit(onSubmitConvert)}>
              {watchedOperation !== 'html-to-pdf' ? (
                <div
                  className="upload-area"
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={(e) => handleDrop(e, 'file')}
                  onClick={() => handleBrowseClick(fileInputRef)}
                >
                  <i className="fas fa-cloud-upload-alt"></i>
                  <h3>Upload Your File</h3>
                  <p>Drag & drop your file here or click to browse</p>
                  <button 
                    type="button" 
                    className="btn" 
                    onClick={(e) => { e.stopPropagation(); handleBrowseClick(fileInputRef); }}
                  >
                    <i className="fas fa-file-upload"></i>
                    Select File
                  </button>
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={(e) => handleFileInputChange(e, 'file')}
                    style={{ display: 'none' }}
                  />
                  <Controller
                    name="file"
                    control={control}
                    rules={{ required: watchedOperation !== 'html-to-pdf' ? 'File is required' : false }}
                    render={({ field }) => (
                      <input type="hidden" {...field} value={field.value || ''} />
                    )}
                  />
                </div>
              ) : (
                <div className="html-input-area">
                  <h3>Enter HTML Content</h3>
                  <Controller
                    name="htmlContent"
                    control={control}
                    rules={{ required: 'HTML content is required' }}
                    render={({ field }) => (
                      <textarea
                        {...field}
                        placeholder="Paste your HTML content here..."
                        rows="10"
                        value={field.value || ''}
                      />
                    )}
                  />
                  {errors.htmlContent && <span className="error-message">{errors.htmlContent.message}</span>}
                </div>
              )}

              {selectedFile && watchedOperation !== 'html-to-pdf' && (
                <div className="file-info" style={{ display: 'block' }}>
                  <i className="fas fa-file"></i>
                  <p>{selectedFile.name}</p>
                  <p>Size: {formatFileSize(selectedFile.size)}</p>
                </div>
              )}

              <div className="format-selection">
                <h3>Convert to:</h3>
                <div className="operations-grid">
                  {[
                    { id: 'pdf-to-image', icon: 'file-image', title: 'PDF to Image', desc: 'Convert PDF to JPG, PNG or WEBP' },
                    { id: 'pdf-to-docx', icon: 'file-word', title: 'PDF to DOCX', desc: 'Convert PDF to Word document' },
                    { id: 'pdf-to-excel', icon: 'file-excel', title: 'PDF to Excel', desc: 'Convert PDF to Excel spreadsheet' },
                    { id: 'pdf-to-text', icon: 'file-alt', title: 'PDF to Text', desc: 'Extract text from PDF' },
                    { id: 'pdf-to-html', icon: 'code', title: 'PDF to HTML', desc: 'Convert PDF to HTML web page' },
                    { id: 'image-to-pdf', icon: 'file-pdf', title: 'Image to PDF', desc: 'Convert JPG, PNG to PDF' },
                    { id: 'docx-to-pdf', icon: 'file-pdf', title: 'DOCX to PDF', desc: 'Convert Word to PDF' },
                    { id: 'excel-to-pdf', icon: 'file-pdf', title: 'Excel to PDF', desc: 'Convert Excel to PDF' },
                    { id: 'text-to-pdf', icon: 'file-pdf', title: 'Text to PDF', desc: 'Convert text file to PDF' },
                    { id: 'html-to-pdf', icon: 'file-pdf', title: 'HTML to PDF', desc: 'Convert HTML to PDF' },
                    { id: 'canvas-to-pdf', icon: 'file-pdf', title: 'Canvas to PDF', desc: 'Convert canvas to PDF' }
                  ].map(operation => (
                    <div
                      key={operation.id}
                      className="operation-card"
                      onClick={() => setValue('operation', operation.id)}
                      style={{ border: watchedOperation === operation.id ? '2px solid var(--accent)' : 'none' }}
                    >
                      <i className={`fas fa-${operation.icon}`}></i>
                      <h3>{operation.title}</h3>
                      <p>{operation.desc}</p>
                    </div>
                  ))}
                </div>
                <Controller
                  name="operation"
                  control={control}
                  render={({ field }) => (
                    <input type="hidden" {...field} value={field.value || 'pdf-to-image'} />
                  )}
                />
              </div>

              {isConverting && (
                <div className="progress-area" style={{ display: 'block' }}>
                  <div className="progress-bar">
                    <div className="progress" style={{ width: `${progress}%` }}></div>
                  </div>
                  <div className="status">Converting... {Math.round(progress)}%</div>
                </div>
              )}

              <button
                type="submit"
                className="btn btn-convert"
                disabled={isConverting}
              >
                <i className="fas fa-bolt"></i>
                Convert Now
              </button>
            </form>

            {convertedFileUrl && (
              <div className="download-area" style={{ display: 'block' }}>
                <h3>Your file is ready!</h3>
                <button className="btn" onClick={handleDownloadClick}>
                  <i className="fas fa-download"></i>
                  Download Converted File
                </button>
              </div>
            )}
          </div>
        )}

        {/* Merge Section */}
        {activeTab === 'merge' && (
          <div className="conversion-area">
            <h2>Merge Multiple PDFs</h2>
            <div 
              className="upload-area" 
              onClick={() => handleBrowseClick(mergeFileInputRef)}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDrop(e, 'mergeFiles')}
            >
              <i className="fas fa-copy"></i>
              <h3>Upload PDF Files to Merge</h3>
              <p>Drag & drop your PDF files here or click to browse</p>
              <button 
                type="button" 
                className="btn"
                onClick={(e) => { e.stopPropagation(); handleBrowseClick(mergeFileInputRef); }}
              >
                <i className="fas fa-file-upload"></i>
                Select Files
              </button>
              <input
                type="file"
                ref={mergeFileInputRef}
                multiple
                accept=".pdf"
                onChange={(e) => handleFileInputChange(e, 'mergeFiles')}
                style={{ display: 'none' }}
              />
            </div>

            {mergeFiles.length > 0 && (
              <div className="file-info" style={{ display: 'block' }}>
                <h4>Selected Files:</h4>
                <ul>
                  {mergeFiles.map((file, index) => (
                    <li key={index}>{file.name} - {formatFileSize(file.size)}</li>
                  ))}
                </ul>
              </div>
            )}

            <button 
              className="btn btn-convert" 
              onClick={onSubmitMerge}
              disabled={mergeFiles.length < 2 || isConverting}
            >
              <i className="fas fa-object-group"></i>
              Merge PDFs
            </button>

            {isConverting && (
              <div className="progress-area" style={{ display: 'block' }}>
                <div className="progress-bar">
                  <div className="progress" style={{ width: `${progress}%` }}></div>
                </div>
                <div className="status">Merging... {Math.round(progress)}%</div>
              </div>
            )}

            {convertedFileUrl && (
              <div className="download-area" style={{ display: 'block' }}>
                <h3>Your merged PDF is ready!</h3>
                <button className="btn" onClick={handleDownloadClick}>
                  <i className="fas fa-download"></i>
                  Download Merged PDF
                </button>
              </div>
            )}
          </div>
        )}

        {/* Compress Section */}
        {activeTab === 'compress' && (
          <div className="conversion-area">
            <form onSubmit={handleSubmit(onSubmitCompress)}>
              <h2>Compress PDF File</h2>
              <div 
                className="upload-area" 
                onClick={() => handleBrowseClick(compressFileInputRef)}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, 'file')}
              >
                <i className="fas fa-compress-arrows-alt"></i>
                <h3>Upload PDF to Compress</h3>
                <p>Drag & drop your PDF file here or click to browse</p>
                <button 
                  type="button" 
                  className="btn"
                  onClick={(e) => { e.stopPropagation(); handleBrowseClick(compressFileInputRef); }}
                >
                  <i className="fas fa-file-upload"></i>
                  Select File
                </button>
                <input
                  type="file"
                  ref={compressFileInputRef}
                  accept=".pdf"
                  onChange={(e) => handleFileInputChange(e, 'file')}
                  style={{ display: 'none' }}
                />
                <Controller
                  name="file"
                  control={control}
                  rules={{ required: 'PDF file is required' }}
                  render={({ field }) => (
                    <input type="hidden" {...field} value={field.value || ''} />
                  )}
                />
              </div>

              {errors.file && <span className="error-message">{errors.file.message}</span>}

              {selectedFile && (
                <div className="file-info" style={{ display: 'block' }}>
                  <i className="fas fa-file"></i>
                  <p>{selectedFile.name}</p>
                  <p>Size: {formatFileSize(selectedFile.size)}</p>
                </div>
              )}

              <div className="compression-levels">
                <label>
                  <Controller
                    name="compressionLevel"
                    control={control}
                    render={({ field }) => (
                      <input
                        type="radio"
                        value="low"
                        checked={field.value === 'low'}
                        onChange={() => field.onChange('low')}
                      />
                    )}
                  />
                  <span>Low (Better Quality)</span>
                </label>
                <label>
                  <Controller
                    name="compressionLevel"
                    control={control}
                    render={({ field }) => (
                      <input
                        type="radio"
                        value="medium"
                        checked={field.value === 'medium'}
                        onChange={() => field.onChange('medium')}
                      />
                    )}
                  />
                  <span>Medium</span>
                </label>
                <label>
                  <Controller
                    name="compressionLevel"
                    control={control}
                    render={({ field }) => (
                      <input
                        type="radio"
                        value="high"
                        checked={field.value === 'high'}
                        onChange={() => field.onChange('high')}
                      />
                    )}
                  />
                  <span>High (Smaller Size)</span>
                </label>
              </div>

              <button 
                type="submit"
                className="btn btn-convert"
                disabled={isConverting}
              >
                <i className="fas fa-compress-arrows-alt"></i>
                Compress PDF
              </button>

              {isConverting && (
                <div className="progress-area" style={{ display: 'block' }}>
                  <div className="progress-bar">
                    <div className="progress" style={{ width: `${progress}%` }}></div>
                  </div>
                  <div className="status">Compressing... {Math.round(progress)}%</div>
                </div>
              )}

              {convertedFileUrl && (
                <div className="download-area" style={{ display: 'block' }}>
                  <h3>Your compressed PDF is ready!</h3>
                  <button className="btn" onClick={handleDownloadClick}>
                    <i className="fas fa-download"></i>
                    Download Compressed PDF
                  </button>
                </div>
              )}
            </form>
          </div>
        )}
      </div>

      <footer>
        <p>© 2023 File Converter Pro. All rights reserved.</p>
      </footer>

      {/* Notification */}
      <div className={`notification ${notification.show ? 'show' : ''} ${notification.isError ? 'error' : ''}`}>
        {notification.message}
      </div>
    </div>
  );
};

export default App;