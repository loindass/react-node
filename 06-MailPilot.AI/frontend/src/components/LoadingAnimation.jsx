import React from 'react';
import { motion } from 'framer-motion';

const LoadingAnimation = () => {
  const typingVariants = {
    animate: {
      opacity: [0.3, 1, 0.3],
      transition: {
        duration: 1.5,
        repeat: Infinity,
        ease: "easeInOut"
      }
    }
  };

  return (
    <motion.div 
      className="loading-container"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
    >
      <div className="loading-content">
        <div className="typing-indicator">
          <motion.div 
            className="typing-dot"
            variants={typingVariants}
            animate="animate"
          />
          <motion.div 
            className="typing-dot"
            variants={typingVariants}
            animate="animate"
            transition={{ delay: 0.2 }}
          />
          <motion.div 
            className="typing-dot"
            variants={typingVariants}
            animate="animate"
            transition={{ delay: 0.4 }}
          />
        </div>
        
        <motion.p 
          className="loading-text"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          AI is crafting your perfect email...
        </motion.p>
        
        <motion.p 
          className="loading-subtext"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          This usually takes a few seconds
        </motion.p>
      </div>
    </motion.div>
  );
};

export default LoadingAnimation;