import { useState, useCallback } from 'react';

export const useFileConverter = () => {
  const [isConverting, setIsConverting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  const reset = useCallback(() => {
    setIsConverting(false);
    setProgress(0);
    setError(null);
    setResult(null);
  }, []);

  const updateProgress = useCallback((value) => {
    setProgress(Math.min(100, Math.max(0, value)));
  }, []);

  const setConversionError = useCallback((errorMessage) => {
    setError(errorMessage);
    setIsConverting(false);
    setProgress(0);
  }, []);

  const setConversionResult = useCallback((conversionResult) => {
    setResult(conversionResult);
    setIsConverting(false);
    setProgress(100);
  }, []);

  return {
    isConverting,
    progress,
    error,
    result,
    setIsConverting,
    updateProgress,
    setConversionError,
    setConversionResult,
    reset
  };
};