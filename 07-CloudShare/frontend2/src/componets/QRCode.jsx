// components/QRCode.jsx
import { useEffect, useRef } from 'react';

const QRCode = ({ value, size = 128 }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (canvasRef.current && value) {
      drawQRCode(canvasRef.current, value, size);
    }
  }, [value, size]);

  const drawQRCode = (canvas, text, size) => {
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, size, size);
    
    // Simple QR-like code generation
    // In a real application, you would use a proper QR code library
    const cellSize = 6;
    const margin = 4;
    const dataSize = size - 2 * margin;
    const cells = Math.floor(dataSize / cellSize);
    
    // Draw background
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, size, size);
    
    // Draw position markers
    ctx.fillStyle = '#000000';
    
    // Top-left
    ctx.fillRect(margin, margin, 7 * cellSize, cellSize);
    ctx.fillRect(margin, margin, cellSize, 7 * cellSize);
    ctx.fillRect(margin, margin + 6 * cellSize, 7 * cellSize, cellSize);
    ctx.fillRect(margin + 6 * cellSize, margin, cellSize, 7 * cellSize);
    
    // Top-right
    ctx.fillRect(size - margin - 7 * cellSize, margin, 7 * cellSize, cellSize);
    ctx.fillRect(size - margin - cellSize, margin, cellSize, 7 * cellSize);
    ctx.fillRect(size - margin - 7 * cellSize, margin + 6 * cellSize, 7 * cellSize, cellSize);
    ctx.fillRect(size - margin - 7 * cellSize, margin, cellSize, 7 * cellSize);
    
    // Bottom-left
    ctx.fillRect(margin, size - margin - 7 * cellSize, 7 * cellSize, cellSize);
    ctx.fillRect(margin, size - margin - 7 * cellSize, cellSize, 7 * cellSize);
    ctx.fillRect(margin, size - margin - cellSize, 7 * cellSize, cellSize);
    ctx.fillRect(margin + 6 * cellSize, size - margin - 7 * cellSize, cellSize, 7 * cellSize);
    
    // Draw data (simplified)
    ctx.fillStyle = '#000000';
    for (let i = 0; i < text.length; i++) {
      const charCode = text.charCodeAt(i);
      const x = margin + (i % cells) * cellSize;
      const y = margin + Math.floor(i / cells) * cellSize;
      
      if (charCode % 2 === 0) {
        ctx.fillRect(x, y, cellSize, cellSize);
      }
    }
    
    // Draw "Scan Me" text
    ctx.fillStyle = '#333333';
    ctx.font = '10px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Scan Me', size / 2, size - 5);
  };

  return (
    <div className="qrcode">
      <canvas
        ref={canvasRef}
        width={size}
        height={size}
      />
    </div>
  );
};

export default QRCode;