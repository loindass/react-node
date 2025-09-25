import React, { useState, useRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';

const CloudShare = () => {
  // State management
  const [activeTab, setActiveTab] = useState('upload');
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadStatus, setUploadStatus] = useState('');
  const [downloadId, setDownloadId] = useState('');
  const [downloadStatus, setDownloadStatus] = useState('');
  const [fileInfo, setFileInfo] = useState(null);
  const [uniqueKey, setUniqueKey] = useState('');
  const [downloadUrl, setDownloadUrl] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  
  // Refs
  const fileInputRef = useRef(null);
  const dropAreaRef = useRef(null);

  // Handle file selection
  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Check file size (limit to 10MB)
      if (file.size > 10 * 1024 * 1024) {
        setUploadStatus('error');
        return;
      }
      setSelectedFile(file);
      setUploadStatus('');
    }
  };

  // Drag and drop handlers
  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = e.dataTransfer.files;
    if (files.length) {
      const file = files[0];
      if (file.size > 10 * 1024 * 1024) {
        setUploadStatus('error');
        return;
      }
      setSelectedFile(file);
      setUploadStatus('');
    }
  };

  // Handle upload
  const handleUpload = async () => {
    if (!selectedFile) {
      setUploadStatus('Please select a file first');
      return;
    }

    setIsUploading(true);
    setUploadStatus('uploading');
    
    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      
      const response = await fetch('https://cloudshare-backend-yb6q.onrender.com/api/upload', {
        method: 'POST',
        body: formData
      });
      
      const data = await response.json();
      
      if (data.success) {
        setUploadStatus('success');
        setUniqueKey(data.id);
        // Use the URL from the response for QR code and download
        setDownloadUrl(data.url);
      } else {
        setUploadStatus('Upload failed. Please try again.');
      }
    } catch (error) {
      setUploadStatus('Upload error. Please try again.');
      console.error('Upload error:', error);
    } finally {
      setIsUploading(false);
    }
  };

  // Handle download search
  const handleDownloadSearch = async () => {
    if (!downloadId) {
      setDownloadStatus('Please enter a file ID');
      return;
    }

    setIsSearching(true);
    setDownloadStatus('searching');
    
    try {
      const response = await fetch(`https://cloudshare-backend-yb6q.onrender.com/api/download/${downloadId}`);
      
      if (response.status === 404) {
        setFileInfo(null);
        setDownloadStatus('not_found');
        return;
      }
      
      if (!response.ok) {
        throw new Error('File not found');
      }
      
      // For this implementation, we'll simulate the response format
      // since the actual API might not return JSON but the file itself
      const data = await response.json();
      
      if (data.success) {
        const fileData = {
          exists: true,
          name: `File_${downloadId}`,
          size: 'Unknown size', // You might need to adjust this based on actual API
          url: data.url // Use the URL from the response
        };
        
        setFileInfo(fileData);
        setDownloadUrl(data.url);
        setDownloadStatus('found');
      } else {
        setDownloadStatus('not_found');
      }
    } catch (error) {
      // If the response is not JSON (likely the actual file), handle accordingly
      try {
        // Get filename from Content-Disposition header if available
        const contentDisposition = response.headers.get('Content-Disposition');
        let filename = 'download';
        if (contentDisposition) {
          const filenameMatch = contentDisposition.match(/filename="?(.+)"?/);
          if (filenameMatch.length === 2) {
            filename = filenameMatch[1];
          }
        }
        
        // Create a blob from the response
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        
        const fileData = {
          exists: true,
          name: filename,
          size: formatFileSize(blob.size),
          url: url,
          blob: blob
        };
        
        setFileInfo(fileData);
        setDownloadUrl(url);
        setDownloadStatus('found');
      } catch (err) {
        setDownloadStatus('not_found');
        console.error('Download error:', err);
      }
    } finally {
      setIsSearching(false);
    }
  };

  // Handle download
  const handleDownload = () => {
    if (downloadUrl) {
      // Create a temporary anchor element to trigger download
      const a = document.createElement('a');
      a.href = downloadUrl;
      a.download = fileInfo?.name || 'download';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };

  // Format file size
  const formatFileSize = (bytes) => {
    if (!bytes) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // Reset upload form
  const resetUpload = () => {
    setSelectedFile(null);
    setUploadStatus('');
    setUniqueKey('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="cloudshare-app">
      <header className="app-header">
        <div className="logo">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 4.5L4.5 9.5L12 14.5L19.5 9.5L12 4.5Z" fill="currentColor"/>
            <path d="M4.5 14.5L12 19.5L19.5 14.5" stroke="currentColor" strokeWidth="2"/>
            <path d="M4.5 9.5L12 14.5L19.5 9.5" stroke="currentColor" strokeWidth="2"/>
          </svg>
          <h1>CloudShare</h1>
        </div>
        <p>Secure file sharing with 24-hour access</p>
      </header>

      <div className="tab-container">
        <button 
          className={`tab-button ${activeTab === 'upload' ? 'active' : ''}`}
          onClick={() => setActiveTab('upload')}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M14 2H6C4.9 2 4.01 2.9 4.01 4L4 20C4 21.1 4.89 22 5.99 22H18C19.1 22 20 21.1 20 20V8L14 2ZM16 18H8V16H16V18ZM16 14H8V12H16V14ZM13 9V3.5L18.5 9H13Z" fill="currentColor"/>
          </svg>
          Upload
        </button>
        <button 
          className={`tab-button ${activeTab === 'download' ? 'active' : ''}`}
          onClick={() => setActiveTab('download')}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M19 9H15V3H9V9H5L12 16L19 9ZM5 18V20H19V18H5Z" fill="currentColor"/>
          </svg>
          Download
        </button>
      </div>

      <main className="main-content">
        {activeTab === 'upload' ? (
          <div className="upload-section">
            {uploadStatus !== 'success' ? (
              <>
                <div 
                  className={`file-dropzone ${isDragging ? 'dragging' : ''} ${uploadStatus === 'uploading' ? 'uploading' : ''} ${selectedFile ? 'has-file' : ''}`}
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  ref={dropAreaRef}
                >
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileSelect}
                    style={{ display: 'none' }}
                  />
                  
                  {uploadStatus === 'uploading' ? (
                    <div className="upload-progress">
                      <div className="spinner"></div>
                      <p>Uploading your file...</p>
                    </div>
                  ) : selectedFile ? (
                    <div className="file-info">
                      <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M14 2H6C4.9 2 4.01 2.9 4.01 4L4 20C4 21.1 4.89 22 5.99 22H18C19.1 22 20 21.1 20 20V8L14 2ZM16 18H8V16H16V18ZM16 14H8V12H16V14ZM13 9V3.5L18.5 9H13Z" fill="currentColor"/>
                      </svg>
                      <div className="file-details">
                        <h3>{selectedFile.name}</h3>
                        <p>{formatFileSize(selectedFile.size)}</p>
                      </div>
                    </div>
                  ) : (
                    <div className="dropzone-content">
                      <svg width="64" height="64" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M19.35 10.04C18.67 6.59 15.64 4 12 4C9.11 4 6.6 5.64 5.35 8.04C2.34 8.36 0 10.91 0 14C0 17.31 2.69 20 6 20H19C21.76 20 24 17.76 24 15C24 12.36 21.95 10.22 19.35 10.04ZM14 13V17H10V13H7L12 8L17 13H14Z" fill="currentColor"/>
                      </svg>
                      <p>Click to select a file or drag it here</p>
                      <span className="dropzone-subtext">Max file size: 10MB</span>
                    </div>
                  )}
                </div>

                <button 
                  className="upload-button"
                  onClick={handleUpload}
                  disabled={!selectedFile || isUploading}
                >
                  {isUploading ? (
                    <>
                      <div className="button-spinner"></div>
                      Uploading...
                    </>
                  ) : (
                    'Upload File'
                  )}
                </button>

                {uploadStatus === 'error' && (
                  <div className="error-message">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z" fill="currentColor"/>
                    </svg>
                    <p>File is too large. Maximum size is 10MB.</p>
                  </div>
                )}
              </>
            ) : (
              <div className="upload-success">
                <div className="success-message">
                  <div className="success-icon">
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" fill="currentColor"/>
                    </svg>
                  </div>
                  <h3>Upload Successful!</h3>
                  <p>Your file is available for 24 hours</p>
                  
                  <div className="unique-key">
                    <label>Share this ID:</label>
                    <div className="key-value">{uniqueKey}</div>
                    <button className="copy-button" onClick={() => navigator.clipboard.writeText(uniqueKey)}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z" fill="currentColor"/>
                      </svg>
                      Copy
                    </button>
                  </div>
                  
                  <div className="qr-code">
                    {/* Generate QR code from the URL in the response */}
                    <QRCodeSVG value={downloadUrl} size={180} level="H" includeMargin />
                    <p>Scan to download</p>
                  </div>

                  <button className="new-upload-button" onClick={resetUpload}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z" fill="currentColor"/>
                    </svg>
                    Upload Another File
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="download-section">
            <div className="download-input">
              <label>Enter File ID:</label>
              <div className="input-group">
                <input
                  type="text"
                  value={downloadId}
                  onChange={(e) => setDownloadId(e.target.value)}
                  placeholder="e.g. LXIJ7A"
                  maxLength={6}
                />
                <button 
                  onClick={handleDownloadSearch}
                  disabled={isSearching || !downloadId}
                >
                  {isSearching ? (
                    <div className="button-spinner"></div>
                  ) : (
                    'Search File'
                  )}
                </button>
              </div>
            </div>

            {downloadStatus === 'not_found' && (
              <div className="error-message">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z" fill="currentColor"/>
                </svg>
                <p>File not found. Please check the ID and try again.</p>
              </div>
            )}

            {downloadStatus === 'found' && fileInfo && (
              <div className="file-found">
                <div className="file-details">
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M14 2H6C4.9 2 4.01 2.9 4.01 4L4 20C4 21.1 4.89 22 5.99 22H18C19.1 22 20 21.1 20 20V8L14 2ZM16 18H8V16H16V18ZM16 14H8V12H16V14ZM13 9V3.5L18.5 9H13Z" fill="currentColor"/>
                  </svg>
                  <div className="details">
                    <h3>{fileInfo.name}</h3>
                    <p>{fileInfo.size}</p>
                    <p className="expiry-notice">Expires in 24 hours</p>
                  </div>
                </div>
                
                {/* Download button that triggers the URL from the response */}
                <button className="download-button" onClick={handleDownload}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M19 9H15V3H9V9H5L12 16L19 9ZM5 18V20H19V18H5Z" fill="currentColor"/>
                  </svg>
                  Download File
                </button>
                
                <div className="qr-code">
                  {/* Generate QR code from the URL in the response */}
                  <QRCodeSVG value={downloadUrl} size={180} level="H" includeMargin />
                  <p>Scan to download</p>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      <footer className="app-footer">
        <p>Files are automatically deleted after 24 hours</p>
      </footer>

      <style jsx>{`
        :root {
          --primary: #4361ee;
          --primary-light: #4895ef;
          --secondary: #3a0ca3;
          --success: #4cc9f0;
          --error: #f72585;
          --warning: #fca311;
          --background: #f8f9fa;
          --card: #ffffff;
          --text: #333333;
          --text-light: #6c757d;
          --border: #e9ecef;
          --radius: 16px;
          --radius-sm: 8px;
          --shadow: 0 10px 25px rgba(0, 0, 0, 0.05);
          --transition: all 0.3s ease;
        }
        
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif;
          background-color: var(--background);
          color: var(--text);
          line-height: 1.6;
          -webkit-font-smoothing: antialiased;
        }
        
        .cloudshare-app {
          max-width: 100%;
          min-height: 100vh;
          padding: 1rem;
          display: flex;
          flex-direction: column;
        }
        
        .app-header {
          text-align: center;
          margin-bottom: 1.5rem;
          padding: 1rem;
        }
        
        .logo {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.75rem;
          margin-bottom: 0.5rem;
        }
        
        .logo svg {
          color: var(--primary);
        }
        
        .app-header h1 {
          font-size: 2rem;
          font-weight: 800;
          background: linear-gradient(135deg, var(--primary), var(--primary-light));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        
        .app-header p {
          color: var(--text-light);
          font-size: 1rem;
        }
        
        .tab-container {
          display: flex;
          background-color: var(--border);
          border-radius: var(--radius);
          margin-bottom: 1.5rem;
          overflow: hidden;
          box-shadow: var(--shadow);
        }
        
        .tab-button {
          flex: 1;
          padding: 1rem;
          border: none;
          background: none;
          font-weight: 600;
          color: var(--text-light);
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          cursor: pointer;
          transition: var(--transition);
          font-size: 0.95rem;
        }
        
        .tab-button.active {
          background-color: var(--primary);
          color: white;
          box-shadow: 0 4px 12px rgba(67, 97, 238, 0.25);
        }
        
        .main-content {
          flex: 1;
        }
        
        /* Upload Section */
        .file-dropzone {
          border: 2px dashed var(--border);
          border-radius: var(--radius);
          padding: 2.5rem 1.5rem;
          text-align: center;
          margin-bottom: 1.5rem;
          cursor: pointer;
          transition: var(--transition);
          background-color: var(--card);
          box-shadow: var(--shadow);
        }
        
        .file-dropzone:hover, .file-dropzone.dragging {
          border-color: var(--primary);
          background-color: rgba(67, 97, 238, 0.03);
        }
        
        .file-dropzone.uploading {
          border-color: var(--primary);
          border-style: solid;
        }
        
        .file-dropzone.has-file {
          border-color: var(--success);
          border-style: solid;
        }
        
        .dropzone-content {
          color: var(--text-light);
        }
        
        .dropzone-content svg {
          color: #adb5bd;
          margin-bottom: 1rem;
        }
        
        .dropzone-subtext {
          font-size: 0.8rem;
          margin-top: 0.5rem;
          display: block;
          color: #adb5bd;
        }
        
        .file-info {
          display: flex;
          align-items: center;
          gap: 1rem;
        }
        
        .file-info svg {
          color: var(--primary);
          flex-shrink: 0;
        }
        
        .file-details h3 {
          margin-bottom: 0.25rem;
          word-break: break-all;
          text-align: left;
        }
        
        .file-details p {
          color: var(--text-light);
          font-size: 0.9rem;
        }
        
        .upload-progress {
          display: flex;
          flex-direction: column;
          align-items: center;
        }
        
        .spinner {
          width: 50px;
          height: 50px;
          border: 3px solid rgba(67, 97, 238, 0.2);
          border-radius: 50%;
          border-top-color: var(--primary);
          animation: spin 1s ease-in-out infinite;
          margin-bottom: 1.5rem;
        }
        
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        
        .upload-button {
          width: 100%;
          padding: 1.2rem;
          background: linear-gradient(135deg, var(--primary), var(--primary-light));
          color: white;
          border: none;
          border-radius: var(--radius);
          font-weight: 600;
          font-size: 1.1rem;
          cursor: pointer;
          transition: var(--transition);
          margin-bottom: 1.5rem;
          box-shadow: 0 4px 12px rgba(67, 97, 238, 0.25);
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
        }
        
        .upload-button:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 6px 16px rgba(67, 97, 238, 0.35);
        }
        
        .upload-button:disabled {
          background: #ced4da;
          cursor: not-allowed;
          transform: none;
          box-shadow: none;
        }
        
        .button-spinner {
          width: 20px;
          height: 20px;
          border: 2px solid rgba(255, 255, 255, 0.3);
          border-radius: 50%;
          border-top-color: white;
          animation: spin 1s ease-in-out infinite;
        }
        
        .upload-success {
          background-color: var(--card);
          border-radius: var(--radius);
          padding: 2rem;
          box-shadow: var(--shadow);
          text-align: center;
          animation: fadeIn 0.5s ease;
        }
        
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        .success-icon {
          width: 80px;
          height: 80px;
          background: linear-gradient(135deg, var(--success), #3a9ec0);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 1.5rem;
        }
        
        .success-icon svg {
          color: white;
        }
        
        .success-message h3 {
          margin-bottom: 0.5rem;
          color: var(--success);
          font-size: 1.5rem;
        }
        
        .success-message > p {
          color: var(--text-light);
          margin-bottom: 2rem;
        }
        
        .unique-key {
          margin: 2rem 0;
          background: #f8f9fa;
          padding: 1.5rem;
          border-radius: var(--radius);
        }
        
        .unique-key label {
          display: block;
          margin-bottom: 0.75rem;
          color: var(--text-light);
          font-weight: 500;
        }
        
        .key-value {
          background-color: white;
          padding: 1rem;
          border-radius: var(--radius-sm);
          font-family: 'Fira Code', monospace;
          font-size: 1.5rem;
          letter-spacing: 2px;
          font-weight: bold;
          color: var(--primary);
          margin-bottom: 1rem;
          border: 1px solid var(--border);
        }
        
        .copy-button {
          padding: 0.75rem 1.25rem;
          background: var(--primary);
          color: white;
          border: none;
          border-radius: var(--radius-sm);
          font-weight: 500;
          cursor: pointer;
          transition: var(--transition);
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
        }
        
        .copy-button:hover {
          background: var(--secondary);
        }
        
        .qr-code {
          margin: 2rem 0;
          padding: 1.5rem;
          background-color: white;
          border-radius: var(--radius);
          display: inline-block;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        }
        
        .qr-code p {
          margin-top: 1rem;
          font-size: 0.9rem;
          color: var(--text-light);
        }
        
        .new-upload-button {
          padding: 1rem 1.5rem;
          background: white;
          color: var(--primary);
          border: 1px solid var(--primary);
          border-radius: var(--radius);
          font-weight: 600;
          cursor: pointer;
          transition: var(--transition);
          margin-top: 1rem;
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
        }
        
        .new-upload-button:hover {
          background: var(--primary);
          color: white;
        }
        
        /* Download Section */
        .download-input {
          margin-bottom: 1.5rem;
        }
        
        .download-input label {
          display: block;
          margin-bottom: 0.75rem;
          font-weight: 600;
          color: var(--text);
        }
        
        .input-group {
          display: flex;
          gap: 0.75rem;
        }
        
        .input-group input {
          flex: 1;
          padding: 1rem;
          border: 1px solid var(--border);
          border-radius: var(--radius);
          font-size: 1rem;
          transition: var(--transition);
        }
        
        .input-group input:focus {
          outline: none;
          border-color: var(--primary);
          box-shadow: 0 0 0 3px rgba(67, 97, 238, 0.1);
        }
        
        .input-group button {
          padding: 0 1.5rem;
          background: linear-gradient(135deg, var(--primary), var(--primary-light));
          color: white;
          border: none;
          border-radius: var(--radius);
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 600;
          transition: var(--transition);
          min-width: 120px;
        }
        
        .input-group button:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(67, 97, 238, 0.25);
        }
        
        .input-group button:disabled {
          background: #ced4da;
          cursor: not-allowed;
          transform: none;
          box-shadow: none;
        }
        
        .file-found {
          background-color: var(--card);
          border-radius: var(--radius);
          padding: 2rem;
          box-shadow: var(--shadow);
          animation: fadeIn 0.5s ease;
        }
        
        .file-details {
          display: flex;
          align-items: center;
          gap: 1.25rem;
          margin-bottom: 2rem;
          padding-bottom: 1.5rem;
          border-bottom: 1px solid var(--border);
        }
        
        .file-details svg {
          color: var(--primary);
          flex-shrink: 0;
        }
        
        .details h3 {
          margin-bottom: 0.5rem;
          font-size: 1.2rem;
        }
        
        .details p {
          color: var(--text-light);
          font-size: 0.9rem;
          margin-bottom: 0.25rem;
        }
        
        .expiry-notice {
          color: var(--warning) !important;
          font-weight: 500;
        }
        
        .download-button {
          width: 100%;
          padding: 1.2rem;
          background: linear-gradient(135deg, var(--success), #3a9ec0);
          color: white;
          border: none;
          border-radius: var(--radius);
          font-weight: 600;
          font-size: 1.1rem;
          cursor: pointer;
          transition: var(--transition);
          margin-bottom: 2rem;
          box-shadow: 0 4px 12px rgba(76, 201, 240, 0.25);
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
        }
        
        .download-button:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 16px rgba(76, 201, 240, 0.35);
        }
        
        /* Messages */
        .error-message {
          background-color: #ffeaea;
          color: var(--error);
          padding: 1rem 1.25rem;
          border-radius: var(--radius);
          display: flex;
          align-items: center;
          gap: 0.75rem;
          margin-bottom: 1.5rem;
          font-weight: 500;
        }
        
        .app-footer {
          text-align: center;
          margin-top: 2rem;
          padding-top: 1.5rem;
          border-top: 1px solid var(--border);
          color: var(--text-light);
          font-size: 0.9rem;
        }
        
        /* Responsive adjustments */
        @media (min-width: 768px) {
          .cloudshare-app {
            max-width: 500px;
            margin: 0 auto;
            padding: 2rem;
          }
          
          .app-header h1 {
            font-size: 2.5rem;
          }
        }
        
        @media (max-width: 480px) {
          .input-group {
            flex-direction: column;
          }
          
          .input-group button {
            width: 100%;
            padding: 1rem;
          }
          
          .file-details {
            flex-direction: column;
            text-align: center;
          }
        }
      `}</style>
    </div>
  );
};

export default CloudShare;