const fs = require('fs').promises;
const path = require('path');

// Utility functions for file operations
class FileHelpers {
  // Validate file type
  static validateFileType(fileBuffer, expectedType) {
    // Simple validation based on file signatures
    const signatures = {
      pdf: Buffer.from([0x25, 0x50, 0x44, 0x46]), // %PDF
      png: Buffer.from([0x89, 0x50, 0x4E, 0x47]), // ‰PNG
      jpeg: Buffer.from([0xFF, 0xD8, 0xFF]), // ÿØÿ
      gif: Buffer.from([0x47, 0x49, 0x46]), // GIF
    };

    if (!signatures[expectedType]) return true;

    const fileSignature = fileBuffer.slice(0, signatures[expectedType].length);
    return fileSignature.equals(signatures[expectedType]);
  }

  // Calculate file size in human readable format
  static formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  // Generate unique filename
  static generateFileName(originalName, suffix = 'converted') {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const nameWithoutExt = originalName.replace(/\.[^/.]+$/, "");
    const extension = path.extname(originalName);
    return `${nameWithoutExt}-${suffix}-${timestamp}${extension}`;
  }

  // Validate PDF page range
  static validatePageRange(startPage, endPage, totalPages) {
    return startPage >= 1 && endPage <= totalPages && startPage <= endPage;
  }

  // Calculate compression ratio
  static calculateCompressionRatio(originalSize, compressedSize) {
    return ((originalSize - compressedSize) / originalSize * 100).toFixed(1);
  }

  // Create temporary file (for future use if needed)
  static async createTempFile(buffer, extension = '.tmp') {
    const tempDir = path.join(__dirname, '../temp');
    try {
      await fs.access(tempDir);
    } catch {
      await fs.mkdir(tempDir, { recursive: true });
    }

    const tempPath = path.join(tempDir, `temp-${Date.now()}${extension}`);
    await fs.writeFile(tempPath, buffer);
    return tempPath;
  }

  // Clean up temporary files
  static async cleanupTempFiles() {
    const tempDir = path.join(__dirname, '../temp');
    try {
      const files = await fs.readdir(tempDir);
      const now = Date.now();
      const oneHour = 60 * 60 * 1000;

      for (const file of files) {
        const filePath = path.join(tempDir, file);
        const stats = await fs.stat(filePath);
        
        if (now - stats.mtime.getTime() > oneHour) {
          await fs.unlink(filePath);
        }
      }
    } catch (error) {
      console.warn('Error cleaning up temp files:', error.message);
    }
  }
}

module.exports = FileHelpers;