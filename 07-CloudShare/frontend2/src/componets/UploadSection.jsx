// components/UploadSection.jsx
import { useState, useRef } from 'react'
import QRCode from './QRCode'

const UploadSection = () => {
  const [file, setFile] = useState(null)
  const [uploadStatus, setUploadStatus] = useState('idle')
  const [uploadResult, setUploadResult] = useState(null)
  const fileInputRef = useRef(null)

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0]
    if (selectedFile) {
      setFile(selectedFile)
    }
  }

  const handleUpload = async () => {
    if (!file) {
      alert('Please select a file first')
      return
    }

    setUploadStatus('uploading')
    
    // Simulating API call - in a real app, you'd use the actual endpoint
    try {
      // This would be the actual API call in production:
      // const formData = new FormData()
      // formData.append('file', file)
      // const response = await fetch('http://localhost:5000/api/upload', {
      //   method: 'POST',
      //   body: formData
      // })
      // const result = await response.json()
      
      // Simulating API response
      setTimeout(() => {
        const mockResult = {
          success: true,
          id: Math.random().toString(36).substring(2, 8).toUpperCase(),
          url: `https://res.cloudinary.com/demo/image/upload/v1758131748/${Math.random().toString(36).substring(2, 8)}.jpg`
        }
        
        setUploadResult(mockResult)
        setUploadStatus('success')
      }, 1500)
    } catch (error) {
      setUploadStatus('error')
      console.error('Upload error:', error)
    }
  }

  const resetUpload = () => {
    setFile(null)
    setUploadStatus('idle')
    setUploadResult(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  return (
    <div className="section upload-section">
      <div className="section-header">
        <h2>Upload File</h2>
        <p>Select a file to generate a shareable link</p>
      </div>

      <div className="upload-area">
        {uploadStatus === 'idle' && (
          <>
            <div className="file-input-container">
              <input
                type="file"
                id="file-upload"
                ref={fileInputRef}
                onChange={handleFileChange}
                className="file-input"
              />
              <label htmlFor="file-upload" className="file-input-label">
                Choose File
              </label>
            </div>
            {file && (
              <div className="file-info">
                <p>Selected file: <strong>{file.name}</strong></p>
                <p>Size: {(file.size / 1024 / 1024).toFixed(2)} MB</p>
              </div>
            )}
            <button 
              onClick={handleUpload}
              className="btn btn-primary"
              disabled={!file}
            >
              Upload File
            </button>
          </>
        )}

        {uploadStatus === 'uploading' && (
          <div className="upload-status">
            <div className="spinner"></div>
            <p>Uploading your file...</p>
          </div>
        )}

        {uploadStatus === 'success' && uploadResult && (
          <div className="upload-success">
            <div className="success-icon">✓</div>
            <h3>Upload Successful!</h3>
            <p>Your file is now available for 24 hours</p>
            
            <div className="share-info">
              <div className="share-id">
                <label>Share this ID:</label>
                <div className="id-display">{uploadResult.id}</div>
              </div>
              
              <div className="qrcode-container">
                <p>Scan to download:</p>
                <QRCode value={uploadResult.url} size={150} />
              </div>
            </div>
            
            <button onClick={resetUpload} className="btn btn-secondary">
              Upload Another File
            </button>
          </div>
        )}

        {uploadStatus === 'error' && (
          <div className="upload-error">
            <div className="error-icon">⚠️</div>
            <h3>Upload Failed</h3>
            <p>Please try again later</p>
            <button onClick={resetUpload} className="btn btn-secondary">
              Try Again
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default UploadSection