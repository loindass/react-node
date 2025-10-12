import React, { useState } from 'react';
import { motion } from 'framer-motion';

const EmailForm = ({ onGenerate, isLoading }) => {
  const [prompt, setPrompt] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (prompt.trim() && !isLoading) {
      onGenerate(prompt);
    }
  };

  const examples = [
    "Write a professional leave request for next week",
    "Compose a follow-up email after a job interview",
    "Draft a project update for team members",
    "Create a meeting rescheduling request",
    "Write a client proposal email",
    "Draft a resignation letter"
  ];

  const handleExampleClick = (example) => {
    setPrompt(example);
  };

  return (
    <motion.div 
      className="email-form-container"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
    >
      <div className="form-header">
        <h2>What would you like to write?</h2>
        <p>Describe the email you need and AI will craft it for you</p>
      </div>

      <form onSubmit={handleSubmit} className="email-form">
        <div className="input-group">
          <div className="input-wrapper">
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Example: Write a professional email to my manager requesting 3 days off next week for personal reasons..."
              className="prompt-input"
              rows="5"
              disabled={isLoading}
            />
            <div className="input-footer">
              <span className="char-count">{prompt.length}/500</span>
            </div>
          </div>
        </div>

        <motion.button
          type="submit"
          className={`generate-btn ${isLoading ? 'loading' : ''}`}
          disabled={!prompt.trim() || isLoading || prompt.length > 500}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          {isLoading ? (
            <>
              <div className="spinner"></div>
              Crafting your email...
            </>
          ) : (
            <>
              <span>Generate Email</span>
              <span className="btn-icon">✨</span>
            </>
          )}
        </motion.button>
      </form>

      {/* Hide examples on mobile */}
      <div className="examples-section">
        <h3>Quick examples to get started:</h3>
        <div className="examples-grid">
          {examples.map((example, index) => (
            <motion.div
              key={index}
              className="example-chip"
              onClick={() => handleExampleClick(example)}
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
            >
              <span className="example-icon">💡</span>
              {example}
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
};

export default EmailForm;