// Shared utility functions between frontend and backend

export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

export const generateFileName = (originalName, extension) => {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const nameWithoutExt = originalName.replace(/\.[^/.]+$/, "");
  return `${nameWithoutExt}-converted-${timestamp}.${extension}`;
};

export const validatePdfPageRange = (startPage, endPage, totalPages) => {
  if (startPage < 1 || endPage > totalPages || startPage > endPage) {
    return false;
  }
  return true;
};

export const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};