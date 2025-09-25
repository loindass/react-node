import jsPDF from 'jspdf';

const imageToPdf = async (files) => {
  const pdf = new jsPDF();
  const filename = `converted-${Date.now()}.pdf`;

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const img = new Image();
    
    // Create a promise to handle image loading
    const imgPromise = new Promise((resolve) => {
      img.onload = resolve;
      img.src = URL.createObjectURL(file);
    });
    
    await imgPromise;
    
    // Add a new page for each image after the first one
    if (i > 0) {
      pdf.addPage();
    }
    
    // Calculate dimensions to fit the image on the page
    const width = pdf.internal.pageSize.getWidth();
    const height = pdf.internal.pageSize.getHeight();
    const imgRatio = img.width / img.height;
    const pageRatio = width / height;
    
    let pdfWidth = width;
    let pdfHeight = height;
    
    if (imgRatio > pageRatio) {
      pdfHeight = pdfWidth / imgRatio;
    } else {
      pdfWidth = pdfHeight * imgRatio;
    }
    
    const x = (width - pdfWidth) / 2;
    const y = (height - pdfHeight) / 2;
    
    pdf.addImage(img, 'JPEG', x, y, pdfWidth, pdfHeight);
  }
  
  // Save and trigger download
  pdf.save(filename);
  
  return { success: true, filename };
};

export default imageToPdf;