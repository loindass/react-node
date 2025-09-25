import html2pdf from 'html2pdf.js';

const htmlToPdf = async (htmlContent) => {
  if (typeof htmlContent === 'string') {
    // Create a temporary element if HTML string is provided
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = htmlContent;
    document.body.appendChild(tempDiv);
    
    const result = await htmlToPdfWithElement(tempDiv);
    document.body.removeChild(tempDiv);
    return result;
  } else if (htmlContent instanceof HTMLElement) {
    return htmlToPdfWithElement(htmlContent);
  } else {
    throw new Error('HTML content must be a string or HTMLElement');
  }
};

const htmlToPdfWithElement = async (element) => {
  const filename = `converted-${Date.now()}.pdf`;
  
  const options = {
    margin: 10,
    filename: filename,
    image: { type: 'jpeg', quality: 0.98 },
    html2canvas: { scale: 2 },
    jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
  };
  
  // Generate and download PDF
  await html2pdf().set(options).from(element).save();
  
  return { success: true, filename };
};

export default htmlToPdf;