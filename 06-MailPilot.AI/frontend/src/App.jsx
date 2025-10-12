import React, { useState } from 'react';
import { motion } from 'framer-motion';
import EmailForm from './components/EmailForm';
import EmailResponse from './components/EmailResponse';
import LoadingAnimation from './components/LoadingAnimation';

function App() {
  const [emailData, setEmailData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const generateEmail = async (prompt) => {
    setIsLoading(true);
    setError(null);
    setEmailData(null);

    try {
      // Validate prompt
      if (!prompt.trim()) {
        throw new Error('Please enter a description for your email');
      }

      if (prompt.length > 500) {
        throw new Error('Prompt is too long. Please keep it under 500 characters.');
      }

      const response = await fetch('https://mailpilot-ai-backend.onrender.com/api/generateEmail', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ prompt }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        let errorMessage = 'Failed to generate email';
        
        try {
          const errorData = JSON.parse(errorText);
          errorMessage = errorData.error || errorData.message || errorMessage;
        } catch {
          errorMessage = errorText || `Server error: ${response.status}`;
        }
        
        throw new Error(errorMessage);
      }

      const data = await response.json();
      
      // Validate response format
      if (!data.subject || !data.body) {
        throw new Error('Invalid response from server. Missing subject or body.');
      }

      setEmailData(data);
    } catch (err) {
      setError(err.message);
      console.error('Email generation error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const clearError = () => {
    setError(null);
  };

  return (
    <div className="app">
      <div className="container">
        <header className="header">
          <div className="logo">
            <div className="logo-icon">🚀</div>
            <h1>MailPilot.AI</h1>
          </div>
          <p className="tagline">AI-powered email assistant that crafts perfect emails in seconds</p>
        </header>

        <div className="main-content">
          <div className="input-section">
            <EmailForm onGenerate={generateEmail} isLoading={isLoading} />
          </div>
          
          <div className="output-section">
            {isLoading && <LoadingAnimation />}
            
            {error && (
              <motion.div 
                className="error-message"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <div className="error-icon">⚠️</div>
                <div className="error-text">
                  <h3>Something went wrong</h3>
                  <p>{error}</p>
                </div>
                <button className="error-close-btn" onClick={clearError}>
                  ×
                </button>
              </motion.div>
            )}

            {emailData && <EmailResponse emailData={emailData} />}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;