import jsPDF from 'jspdf';

const textToPdf = async (text, options = {}) => {
  const { fontSize = 12, lineHeight = 1.5 } = options;
  const pdf = new jsPDF();
  const filename = `converted-${Date.now()}.pdf`;
  
  // Set font size
  pdf.setFontSize(fontSize);
  
  // Split text into lines
  const pageWidth = pdf.internal.pageSize.getWidth();
  const margin = 20;
  const maxWidth = pageWidth - (margin * 2);
  
  const lines = pdf.splitTextToSize(text, maxWidth);
  let yPosition = margin;
  
  for (let i = 0; i < lines.length; i++) {
    // Check if we need to add a new page
    if (yPosition > pdf.internal.pageSize.getHeight() - margin) {
      pdf.addPage();
      yPosition = margin;
    }
    
    pdf.text(lines[i], margin, yPosition);
    yPosition += lineHeight * (fontSize / pdf.internal.scaleFactor);
  }
  
  // Save and trigger download
  pdf.save(filename);
  
  return { success: true, filename };
};

export default textToPdf;