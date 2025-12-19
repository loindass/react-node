import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import './App.css';

// Import your logo - you can replace this with your actual logo
import xynthLogo from './assets/xynth-logo.png';

const XynthAi = () => {
  const [activeTab, setActiveTab] = useState('chat');
  const [prompt, setPrompt] = useState('');
  const [generatedImage, setGeneratedImage] = useState('');
  const [generatedText, setGeneratedText] = useState('');
  const [chatMessages, setChatMessages] = useState([]);
  const [userInput, setUserInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [quality, setQuality] = useState('medium');
  const [theme, setTheme] = useState('cyber');
  const [showThemeMenu, setShowThemeMenu] = useState(false);
  const [model, setModel] = useState('gpt-5-nano');
  const [isInitialized, setIsInitialized] = useState(false);
  const chatEndRef = useRef(null);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatMessages]);

  // Initialize theme from localStorage
  useEffect(() => {
    const savedTheme = localStorage.getItem('xynth-theme');
    if (savedTheme) {
      setTheme(savedTheme);
    }
    document.documentElement.setAttribute('data-theme', savedTheme || 'cyber');
    
    // Set initialized after a small delay to ensure smooth initial render
    const timer = setTimeout(() => {
      setIsInitialized(true);
    }, 100);
    
    return () => clearTimeout(timer);
  }, []);

  const changeTheme = (newTheme) => {
    setTheme(newTheme);
    localStorage.setItem('xynth-theme', newTheme);
    document.documentElement.setAttribute('data-theme', newTheme);
    setShowThemeMenu(false);
  };

  // Check if Puter.ai is loaded and available
  const isPuterLoaded = () => {
    return window.puter && window.puter.ai;
  };

  // Fixed helper function to extract text from Puter.ai response
  const extractTextFromResponse = (response) => {
    console.log('Raw response:', response);
    
    // Handle Puter.ai error response
    if (response && response.success === false) {
      throw new Error(response.error?.message || 'API request failed');
    }
    
    // If the response has a toString method, call it
    if (response && typeof response.toString === 'function') {
      try {
        const stringValue = response.toString();
        if (stringValue && typeof stringValue === 'string') {
          return stringValue;
        }
      } catch (err) {
        console.warn('toString method failed:', err);
      }
    }
    
    // If it's already a string, return it
    if (typeof response === 'string') {
      return response;
    }
    
    // If it's an object with a message property
    if (response && typeof response === 'object') {
      // Try to access message.content directly
      if (response.message && response.message.content) {
        return response.message.content;
      }
      
      // Try different possible response formats
      if (response.content) {
        return response.content;
      }
      if (response.text) {
        return response.text;
      }
      if (response.response) {
        return response.response;
      }
      if (response.choices && Array.isArray(response.choices) && response.choices[0] && response.choices[0].message) {
        return response.choices[0].message.content;
      }
      if (response.result) {
        return response.result;
      }
      
      // Last resort: return a friendly message
      return 'Received response in unexpected format.';
    }
    
    // Fallback
    return 'Unable to process the response from the AI service.';
  };

  // Image Generation
  const handleGenerateImage = async (e) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    if (!isPuterLoaded()) {
      setError('Puter.ai is not loaded. Please check your internet connection and try again.');
      return;
    }

    setIsLoading(true);
    setError('');
    setGeneratedImage('');
    
    try {
      const imageElement = await window.puter.ai.txt2img(prompt.trim(), { 
        model: "gpt-image-1", 
        quality: quality
      });

      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      canvas.width = imageElement.width;
      canvas.height = imageElement.height;
      ctx.drawImage(imageElement, 0, 0);
      
      const base64Image = canvas.toDataURL('image/png').split(',')[1];
      setGeneratedImage(base64Image);
      
    } catch (err) {
      console.error('Puter.ai Error:', err);
      if (err.message?.includes('insufficient_funds') || err.message?.includes('funding')) {
        setError('Insufficient funds. Please add credits to your Puter.ai account to continue.');
      } else {
        setError('Failed to generate image. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Text Generation using Puter.ai chat
  const handleGenerateText = async (e) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    if (!isPuterLoaded()) {
      setError('Puter.ai is not loaded. Please check your internet connection and try again.');
      return;
    }

    setIsLoading(true);
    setError('');
    setGeneratedText('');
    
    try {
      const response = await window.puter.ai.chat(
        prompt.trim(), 
        false,
        { model: model }
      );
      
      const textContent = extractTextFromResponse(response);
      setGeneratedText(textContent);
      
    } catch (err) {
      console.error('Puter.ai Chat Error:', err);
      if (err.message?.includes('insufficient_funds') || err.message?.includes('funding')) {
        setError('Insufficient funds. Please add credits to your Puter.ai account to continue.');
      } else {
        setError('Failed to generate text. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Chat Functionality using Puter.ai chat
  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!userInput.trim()) return;

    if (!isPuterLoaded()) {
      setError('Puter.ai is not loaded. Please check your internet connection and try again.');
      return;
    }

    const newMessage = {
      id: Date.now(),
      role: 'user',
      content: userInput.trim(),
      timestamp: new Date()
    };

    setChatMessages(prev => [...prev, newMessage]);
    setUserInput('');
    setIsLoading(true);

    try {
      // Convert chat messages to Puter.ai format
      const puterMessages = chatMessages.map(msg => ({
        role: msg.role,
        content: msg.content
      }));

      puterMessages.push({
        role: 'user',
        content: userInput.trim()
      });

      const response = await window.puter.ai.chat(
        puterMessages,
        false,
        { model: model }
      );

      const aiResponse = extractTextFromResponse(response);

      const aiMessage = {
        id: Date.now() + 1,
        role: 'assistant',
        content: aiResponse,
        timestamp: new Date()
      };

      setChatMessages(prev => [...prev, aiMessage]);
    } catch (err) {
      console.error('Puter.ai Chat Error:', err);
      let errorMessage = 'Failed to get AI response. Please try again.';
      
      if (err.message?.includes('insufficient_funds') || err.message?.includes('funding')) {
        errorMessage = 'Insufficient funds. Please add credits to your Puter.ai account to continue.';
      }
      
      setError(errorMessage);
      
      const fallbackMessage = {
        id: Date.now() + 1,
        role: 'assistant',
        content: errorMessage,
        timestamp: new Date()
      };
      setChatMessages(prev => [...prev, fallbackMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const clearChat = () => {
    setChatMessages([]);
  };

  const clearError = () => {
    setError('');
  };

  const themes = [
    { id: 'cyber', name: 'Cyber', color: '#00ff88' },
    { id: 'neon', name: 'Neon', color: '#ff0088' },
    { id: 'ocean', name: 'Ocean', color: '#0088ff' },
    { id: 'sunset', name: 'Sunset', color: '#ff8800' },
    { id: 'forest', name: 'Forest', color: '#88ff00' },
    { id: 'light', name: 'Light', color: '#6666ff' },
    { id: 'dark', name: 'Dark', color: '#888888' }
  ];

  const availableModels = [
    'gpt-5-nano',
    'gpt-4o',
    'gpt-4-turbo',
    'claude-3-opus',
    'claude-3-sonnet',
    'gemini-pro',
    'llama-3-70b'
  ];

  // Smooth animation variants
  const pageVariants = {
    initial: { opacity: 0 },
    in: { opacity: 1 },
    out: { opacity: 0 }
  };

  const pageTransition = {
    type: "tween",
    ease: "easeInOut",
    duration: 0.3
  };

  const headerVariants = {
    initial: { y: -60, opacity: 0 },
    animate: { 
      y: 0, 
      opacity: 1,
      transition: {
        type: "spring",
        stiffness: 100,
        damping: 20,
        mass: 1
      }
    }
  };

  const navVariants = {
    initial: { y: 20, opacity: 0 },
    animate: { 
      y: 0, 
      opacity: 1,
      transition: {
        delay: 0.2,
        duration: 0.4,
        ease: "easeOut"
      }
    }
  };

  const contentVariants = {
    initial: { opacity: 0, x: 10 },
    animate: { 
      opacity: 1, 
      x: 0,
      transition: {
        duration: 0.3,
        ease: "easeOut"
      }
    },
    exit: { 
      opacity: 0, 
      x: -10,
      transition: {
        duration: 0.2,
        ease: "easeIn"
      }
    }
  };

  const messageVariants = {
    initial: { opacity: 0, y: 10, scale: 0.95 },
    animate: { 
      opacity: 1, 
      y: 0, 
      scale: 1,
      transition: {
        type: "spring",
        stiffness: 500,
        damping: 30
      }
    }
  };

  if (!isInitialized) {
    return (
      <div className="app-loading">
        <motion.div
          className="loading-spinner"
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 20 }}
        >
          <div className="spinner"></div>
          <p>Loading Xynth.ai...</p>
        </motion.div>
      </div>
    );
  }

  return (
    <motion.div 
      className="app"
      initial="initial"
      animate="in"
      variants={pageVariants}
      transition={pageTransition}
    >
      {/* Error Banner */}
      <AnimatePresence>
        {error && (
          <motion.div
            className="error-banner"
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
          >
            <div className="error-content">
              <span>{error}</span>
              <button onClick={clearError} className="error-close">
                ×
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <motion.header 
        className="header"
        variants={headerVariants}
        initial="initial"
        animate="animate"
      >
        <div className="header-content">
          <div className="logo-section">
            <motion.div 
              className="logo-container"
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ 
                type: "spring", 
                stiffness: 200, 
                damping: 20,
                delay: 0.1
              }}
            >
              <img src={xynthLogo} alt="Xynth.ai" className="logo-image" />
            </motion.div>
            <motion.div 
              className="logo-text"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2, duration: 0.4 }}
            >
              <h1 className="logo">Xynth<span className="ai-accent">.ai</span></h1>
              <p className="tagline">Next Generation AI Platform</p>
            </motion.div>
          </div>

          <motion.div 
            className="header-controls"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3, duration: 0.4 }}
          >
            {/* Model Selector */}
            <div className="model-selector-wrapper">
              <select 
                value={model}
                onChange={(e) => setModel(e.target.value)}
                className="model-selector"
              >
                {availableModels.map(model => (
                  <option key={model} value={model}>{model}</option>
                ))}
              </select>
            </div>

            {/* Theme Selector */}
            <div className="theme-selector">
              <motion.button
                className="theme-trigger"
                onClick={() => setShowThemeMenu(!showThemeMenu)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                transition={{ type: "spring", stiffness: 400, damping: 17 }}
              >
                <div className="theme-indicator" style={{ background: themes.find(t => t.id === theme)?.color }} />
                <span>Theme</span>
              </motion.button>

              <AnimatePresence>
                {showThemeMenu && (
                  <motion.div
                    className="theme-menu"
                    initial={{ opacity: 0, scale: 0.8, y: -10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.8, y: -10 }}
                    transition={{ type: "spring", stiffness: 500, damping: 30 }}
                  >
                    {themes.map((themeOption) => (
                      <motion.button
                        key={themeOption.id}
                        className={`theme-option ${theme === themeOption.id ? 'active' : ''}`}
                        onClick={() => changeTheme(themeOption.id)}
                        whileHover={{ scale: 1.05, x: 2 }}
                        whileTap={{ scale: 0.95 }}
                        transition={{ type: "spring", stiffness: 400, damping: 17 }}
                      >
                        <div className="theme-color" style={{ background: themeOption.color }} />
                        <span>{themeOption.name}</span>
                      </motion.button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      </motion.header>

      {/* Main Content */}
      <main className="main-content">
        <div className="container">
          {/* Navigation Cards */}
          <motion.nav 
            className="nav-cards"
            variants={navVariants}
            initial="initial"
            animate="animate"
          >
            {[
              { id: 'chat', label: 'AI Chat', icon: '💬', description: 'Talk with AI' },
              { id: 'image', label: 'Create Art', icon: '🎨', description: 'Generate Images' },
              { id: 'text', label: 'Write Content', icon: '📝', description: 'Generate Text' }
            ].map((tab, index) => (
              <motion.button
                key={tab.id}
                className={`nav-card ${activeTab === tab.id ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
                whileHover={{ scale: 1.02, y: -2 }}
                whileTap={{ scale: 0.98 }}
                transition={{ type: "spring", stiffness: 400, damping: 17 }}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + index * 0.1, duration: 0.4 }}
              >
                <div className="nav-card-icon">{tab.icon}</div>
                <div className="nav-card-content">
                  <h3>{tab.label}</h3>
                  <p>{tab.description}</p>
                </div>
                <div className="nav-card-glow"></div>
              </motion.button>
            ))}
          </motion.nav>

          <AnimatePresence mode="wait">
            {/* Chat Tab */}
            {activeTab === 'chat' && (
              <motion.div
                key="chat"
                className="tab-content"
                variants={contentVariants}
                initial="initial"
                animate="animate"
                exit="exit"
              >
                <div className="chat-interface">
                  <div className="chat-header">
                    <h2>AI Conversation</h2>
                    <div className="chat-controls">
                      {chatMessages.length > 0 && (
                        <motion.button
                          className="clear-chat"
                          onClick={clearChat}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          transition={{ type: "spring", stiffness: 400, damping: 17 }}
                        >
                          Clear Chat
                        </motion.button>
                      )}
                    </div>
                  </div>

                  <div className="chat-messages-container">
                    {chatMessages.length === 0 ? (
                      <motion.div
                        className="welcome-message"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.4, ease: "easeOut" }}
                      >
                        <div className="welcome-icon">🤖</div>
                        <h3>Welcome to Xynth.ai</h3>
                        <p>Start a conversation with our AI assistant</p>
                        <div className="model-info">
                          Current model: <strong>{model}</strong>
                        </div>
                      </motion.div>
                    ) : (
                      <div className="chat-messages">
                        <AnimatePresence>
                          {chatMessages.map((message) => (
                            <motion.div
                              key={message.id}
                              className={`message ${message.role}`}
                              variants={messageVariants}
                              initial="initial"
                              animate="animate"
                              exit="initial"
                              layout
                              transition={{
                                type: "spring",
                                stiffness: 500,
                                damping: 30,
                                layout: { duration: 0.3 }
                              }}
                            >
                              <div className="message-avatar">
                                {message.role === 'user' ? '👤' : '🤖'}
                              </div>
                              <div className="message-content">
                                <div className="message-text">
                                  {message.content}
                                </div>
                                <div className="message-time">
                                  {message.timestamp.toLocaleTimeString()}
                                </div>
                              </div>
                              <div className="message-glow"></div>
                            </motion.div>
                          ))}
                        </AnimatePresence>
                        <div ref={chatEndRef} />
                      </div>
                    )}
                  </div>

                  <form onSubmit={handleSendMessage} className="chat-input-container">
                    <div className="input-group">
                      <input
                        type="text"
                        value={userInput}
                        onChange={(e) => setUserInput(e.target.value)}
                        placeholder="Type your message..."
                        className="chat-input"
                        disabled={isLoading}
                      />
                      <motion.button
                        type="submit"
                        className="send-button"
                        disabled={isLoading || !userInput.trim()}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        transition={{ type: "spring", stiffness: 400, damping: 17 }}
                      >
                        {isLoading ? (
                          <div className="loading-dots">
                            <span></span>
                            <span></span>
                            <span></span>
                          </div>
                        ) : (
                          'Send'
                        )}
                      </motion.button>
                    </div>
                  </form>
                </div>
              </motion.div>
            )}

            {/* Image Generation Tab */}
            {activeTab === 'image' && (
              <motion.div
                key="image"
                className="tab-content"
                variants={contentVariants}
                initial="initial"
                animate="animate"
                exit="exit"
              >
                <div className="creation-interface">
                  <div className="creation-header">
                    <h2>Create AI Art</h2>
                    <p>Transform your ideas into stunning visuals</p>
                  </div>

                  <form onSubmit={handleGenerateImage} className="creation-form">
                    <div className="input-group">
                      <textarea
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        placeholder="Describe your vision..."
                        className="prompt-input"
                        disabled={isLoading}
                        rows="3"
                      />
                    </div>

                    <div className="settings-panel">
                      <label>Image Quality</label>
                      <div className="quality-options">
                        {['low', 'medium', 'high'].map((level) => (
                          <motion.button
                            key={level}
                            type="button"
                            className={`quality-option ${quality === level ? 'active' : ''}`}
                            onClick={() => setQuality(level)}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            transition={{ type: "spring", stiffness: 400, damping: 17 }}
                            disabled={isLoading}
                          >
                            {level}
                          </motion.button>
                        ))}
                      </div>
                    </div>

                    <motion.button
                      type="submit"
                      className="generate-button"
                      disabled={isLoading || !prompt.trim()}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      transition={{ type: "spring", stiffness: 400, damping: 17 }}
                    >
                      {isLoading ? 'Creating...' : 'Generate Image'}
                    </motion.button>
                  </form>

                  {generatedImage && (
                    <motion.div
                      className="result-preview"
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ type: "spring", stiffness: 300, damping: 25 }}
                    >
                      <img
                        src={`data:image/png;base64,${generatedImage}`}
                        alt="Generated AI art"
                        className="generated-image"
                      />
                      <div className="result-actions">
                        <motion.button
                          className="download-btn"
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          transition={{ type: "spring", stiffness: 400, damping: 17 }}
                          onClick={() => {
                            const link = document.createElement('a');
                            link.href = `data:image/png;base64,${generatedImage}`;
                            link.download = `xynth-ai-${Date.now()}.png`;
                            link.click();
                          }}
                        >
                          Download
                        </motion.button>
                      </div>
                    </motion.div>
                  )}
                </div>
              </motion.div>
            )}

            {/* Text Generation Tab */}
            {activeTab === 'text' && (
              <motion.div
                key="text"
                className="tab-content"
                variants={contentVariants}
                initial="initial"
                animate="animate"
                exit="exit"
              >
                <div className="creation-interface">
                  <div className="creation-header">
                    <h2>Generate Content</h2>
                    <p>Create text with AI assistance</p>
                  </div>

                  <form onSubmit={handleGenerateText} className="creation-form">
                    <div className="input-group">
                      <textarea
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        placeholder="What would you like to create?"
                        className="prompt-input"
                        disabled={isLoading}
                        rows="3"
                      />
                    </div>

                    <motion.button
                      type="submit"
                      className="generate-button"
                      disabled={isLoading || !prompt.trim()}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      transition={{ type: "spring", stiffness: 400, damping: 17 }}
                    >
                      {isLoading ? 'Generating...' : 'Generate Text'}
                    </motion.button>
                  </form>

                  {generatedText && (
                    <motion.div
                      className="text-result"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ type: "spring", stiffness: 300, damping: 25 }}
                    >
                      <div className="text-content">
                        {generatedText}
                      </div>
                      <div className="result-actions">
                        <motion.button
                          className="copy-btn"
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          transition={{ type: "spring", stiffness: 400, damping: 17 }}
                          onClick={() => navigator.clipboard.writeText(generatedText)}
                        >
                          Copy Text
                        </motion.button>
                      </div>
                    </motion.div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Footer */}
      <motion.footer 
        className="footer"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8, duration: 0.5, ease: "easeOut" }}
      >
        <div className="footer-content">
          <p>Xynth.ai — Advanced AI Platform</p>
          <div className="footer-links">
            <span>Powered by Puter.ai</span>
          </div>
        </div>
      </motion.footer>

      {/* Puter.ai Script */}
      <script src="https://js.puter.com/v2/" async></script>
    </motion.div>
  );
};

export default XynthAi;