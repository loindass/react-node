import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const EmailResponse = ({ emailData }) => {
  const [copied, setCopied] = useState(false);
  const [animatedText, setAnimatedText] = useState('');
  const [isAnimating, setIsAnimating] = useState(true);

  const copyToClipboard = async () => {
    const text = `Subject: ${emailData.subject}\n\n${emailData.body}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  const openEmailClient = () => {
    const subject = encodeURIComponent(emailData.subject);
    const body = encodeURIComponent(emailData.body);
    const mailtoLink = `mailto:?subject=${subject}&body=${body}`;
    window.location.href = mailtoLink;
  };

  useEffect(() => {
    if (emailData) {
      setAnimatedText('');
      setIsAnimating(true);
      
      const fullText = emailData.body;
      let currentIndex = 0;
      
      const typingInterval = setInterval(() => {
        if (currentIndex <= fullText.length) {
          setAnimatedText(fullText.slice(0, currentIndex));
          currentIndex++;
        } else {
          clearInterval(typingInterval);
          setIsAnimating(false);
        }
      }, 20);
      
      return () => clearInterval(typingInterval);
    }
  }, [emailData]);

  return (
    <motion.div
      className="email-response"
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
    >
      <div className="response-header">
        <div className="header-content">
          <h2>✨ Your AI-Generated Email</h2>
          <p>Ready to use! Copy or open directly in your email app.</p>
        </div>
        <div className="action-buttons">
          <motion.button
            className="copy-btn email-now-btn"
            onClick={openEmailClient}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            📧 Email Now
          </motion.button>
          <motion.button
            className={`copy-btn primary ${copied ? 'copied' : ''}`}
            onClick={copyToClipboard}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            {copied ? '✅ Copied!' : '📝 Copy All'}
          </motion.button>
        </div>
      </div>

      <div className="email-content">
        <div className="subject-section">
          <div className="section-header">
            <span className="section-icon">📬</span>
            <label className="section-label">Email Subject</label>
          </div>
          <motion.div
            className="subject-text"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            {emailData.subject}
          </motion.div>
        </div>

        <div className="body-section">
          <div className="section-header">
            <span className="section-icon">📄</span>
            <label className="section-label">Email Body</label>
            {isAnimating && (
              <div className="typing-cursor">|</div>
            )}
          </div>
          <div className="body-text">
            <pre className="email-body">
              {animatedText}
              {isAnimating && <span className="typing-cursor">|</span>}
            </pre>
          </div>
        </div>
      </div>

      <div className="response-footer">
        <p>💡 <strong>Pro tip:</strong> Use "Email Now" to open directly in your email app or "Copy All" to paste anywhere!</p>
      </div>
    </motion.div>
  );
};

export default EmailResponse;