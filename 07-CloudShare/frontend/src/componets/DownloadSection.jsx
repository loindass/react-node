// components/DownloadSection.jsx
import { useState } from 'react'

const DownloadSection = () => {
  const [fileId, setFileId] = useState('')
  const [searchStatus, setSearchStatus] = useState('idle')
  const [fileInfo, setFileInfo] = useState(null)

  const handleSearch = async () => {
    if (!fileId.trim()) {
      alert('Please enter a file ID')
      return
    }

    setSearchStatus('searching')
    
    // Simulating API call
    try {
      // This would be the actual API call in production:
      // const response = await fetch(`http://localhost:5000/api/files/${fileId}`)
      // const result = await response.json()
      
      // Simulating API response
      setTimeout(() => {
        // Randomly decide if file exists (simulation)
        const fileExists = Math.random() > 0.3
        
        if (fileExists) {
          const mockResult = {
            exists: true,
            name: `file-${fileId}.jpg`,
            url: `https://res.cloudinary.com/demo/image/upload/v1758131748/${fileId}.jpg`,
            uploadedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
            expiresAt: new Date(Date.now() + 22 * 60 * 60 * 1000).toISOString() // 22 hours from now
          }
          setFileInfo(mockResult)
          setSearchStatus('found')
        } else {
          setFileInfo(null)
          setSearchStatus('notfound')
        }
      }, 1000)
    } catch (error) {
      setSearchStatus('error')
      console.error('Search error:', error)
    }
  }

  const handleDownload = () => {
    if (fileInfo && fileInfo.url) {
      // Create a temporary anchor element to trigger download
      const a = document.createElement('a')
      a.href = fileInfo.url
      a.download = fileInfo.name || 'download'
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
    }
  }

  const resetSearch = () => {
    setFileId('')
    setSearchStatus('idle')
    setFileInfo(null)
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString()
  }

  return (
    <div className="section download-section">
      <div className="section-header">
        <h2>Download File</h2>
        <p>Enter a file ID to download</p>
      </div>

      <div className="download-area">
        {searchStatus === 'idle' || searchStatus === 'found' || searchStatus === 'notfound' ? (
          <div className="download-input">
            <div className="input-group">
              <input
                type="text"
                placeholder="Enter file ID"
                value={fileId}
                onChange={(e) => setFileId(e.target.value)}
                className="text-input"
              />
              <button 
                onClick={handleSearch}
                className="btn btn-primary"
                disabled={searchStatus === 'found'}
              >
                {searchStatus === 'found' ? 'Searched' : 'Search File'}
              </button>
            </div>
          </div>
        ) : null}

        {searchStatus === 'searching' && (
          <div className="search-status">
            <div className="spinner"></div>
            <p>Searching for file...</p>
          </div>
        )}

        {searchStatus === 'found' && fileInfo && (
          <div className="file-found">
            <div className="success-icon">✓</div>
            <h3>File Found!</h3>
            
            <div className="file-details">
              <p><strong>File ID:</strong> {fileId}</p>
              <p><strong>Uploaded:</strong> {formatDate(fileInfo.uploadedAt)}</p>
              <p><strong>Expires:</strong> {formatDate(fileInfo.expiresAt)}</p>
            </div>
            
            <button 
              onClick={handleDownload}
              className="btn btn-download"
            >
              Download File
            </button>
            
            <button onClick={resetSearch} className="btn btn-secondary">
              Search Another ID
            </button>
          </div>
        )}

        {searchStatus === 'notfound' && (
          <div className="file-not-found">
            <div className="error-icon">⚠️</div>
            <h3>File Not Found</h3>
            <p>The file ID may be incorrect or the file may have expired.</p>
            <button onClick={resetSearch} className="btn btn-secondary">
              Try Again
            </button>
          </div>
        )}

        {searchStatus === 'error' && (
          <div className="search-error">
            <div className="error-icon">⚠️</div>
            <h3>Search Failed</h3>
            <p>Please try again later</p>
            <button onClick={resetSearch} className="btn btn-secondary">
              Try Again
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default DownloadSection