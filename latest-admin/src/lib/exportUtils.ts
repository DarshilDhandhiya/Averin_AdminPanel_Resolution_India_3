import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { Document, Packer, Paragraph, Table, TableCell, TableRow, WidthType, AlignmentType, TextRun } from 'docx';
import { Quotation } from "@/types";
import { generateQuotationHTML } from "./quotationTemplate";

export const downloadAsPDF = async (quotation: Quotation) => {
  const element = document.createElement('div');
  element.innerHTML = generateQuotationHTML(quotation);
  element.style.padding = '20px';
  element.style.width = '800px';
  element.style.backgroundColor = 'white';
  element.style.color = 'black';
  document.body.appendChild(element);

  const canvas = await html2canvas(element, { 
    scale: 2,
    useCORS: true,
    logging: false 
  });
  const imgData = canvas.toDataURL('image/png');
  
  const pdf = new jsPDF('p', 'mm', 'a4');
  const pageWidth = 210;
  const pageHeight = 297;
  const imgWidth = pageWidth;
  const imgHeight = (canvas.height * imgWidth) / canvas.width;
  
  let heightLeft = imgHeight;
  let position = 0;

  // Add first page
  pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
  heightLeft -= pageHeight;

  // Add additional pages if content is longer than one page
  while (heightLeft > 0) {
    position = heightLeft - imgHeight;
    pdf.addPage();
    pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
    heightLeft -= pageHeight;
  }
  
  pdf.save(`Quotation_${quotation.quotationNo}.pdf`);
  
  document.body.removeChild(element);
};

export const downloadAsImage = async (quotation: Quotation) => {
  const element = document.createElement('div');
  element.innerHTML = generateQuotationHTML(quotation);
  element.style.padding = '20px';
  element.style.width = '800px';
  element.style.backgroundColor = 'white';
  element.style.color = 'black';
  document.body.appendChild(element);

  const canvas = await html2canvas(element);
  const link = document.createElement('a');
  link.download = `Quotation_${quotation.quotationNo}.png`;
  link.href = canvas.toDataURL();
  link.click();
  
  document.body.removeChild(element);
};

/**
 * Safely creates a text run for Word documents
 * This handles the text sanitization for Word export
 */
const safeText = (text: string | null | undefined): string => {
  return text ? String(text) : '';
};

export const downloadAsWord = async (quotation: Quotation) => {
  const doc = new Document({
    sections: [{
      properties: {},
      children: [
        new Paragraph({
          children: [new TextRun({ text: safeText(quotation.companyName), bold: true, size: 32 })],
          alignment: AlignmentType.CENTER,
        }),
        new Paragraph({
          children: [new TextRun({ text: "QUOTATION", bold: true, size: 28 })],
          alignment: AlignmentType.CENTER,
        }),
        new Paragraph({ children: [new TextRun(`Date: ${new Date(quotation.date).toLocaleDateString()}`)] }),
        new Paragraph({ children: [new TextRun(`Quote No: ${safeText(quotation.quotationNo)}`)] }),
        new Paragraph({ children: [new TextRun(`Reference: ${safeText(quotation.referenceNo) || 'N/A'}`)] }),
        new Paragraph({ text: "" }),
        new Paragraph({ children: [new TextRun(`To: ${safeText(quotation.customerName)}`)] }),
        new Paragraph({ children: [new TextRun(`Subject: ${safeText(quotation.subject)}`)] }),
        new Paragraph({ text: "" }),
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          rows: [
            new TableRow({
              children: [
                new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "SR NO.", bold: true })] })] }),
                new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "DESCRIPTION", bold: true })] })] }),
                new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "QTY", bold: true })] })] }),
                new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "RATE", bold: true })] })] }),
                new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "AMOUNT", bold: true })] })] }),
              ],
            }),
            ...quotation.items.map((item, idx) => 
              new TableRow({
                children: [
                  new TableCell({ children: [new Paragraph({ children: [new TextRun((idx + 1).toString())] })] }),
                  new TableCell({ children: [new Paragraph({ children: [new TextRun(safeText(item.productName))] })] }),
                  new TableCell({ children: [new Paragraph({ children: [new TextRun(item.quantity.toString())] })] }),
                  new TableCell({ children: [new Paragraph({ children: [new TextRun(`₹${item.rate.toLocaleString()}`)] })] }),
                  new TableCell({ children: [new Paragraph({ children: [new TextRun(`₹${item.amount.toLocaleString()}`)] })] }),
                ],
              })
            ),
          ],
        }),
        new Paragraph({ text: "" }),
        new Paragraph({ children: [new TextRun(`Subtotal: ₹${quotation.subtotal.toLocaleString()}`)] }),
        new Paragraph({ children: [new TextRun(`GST (${quotation.gstPercentage}%): ₹${quotation.gst.toLocaleString()}`)] }),
        new Paragraph({ children: [new TextRun(`Total: ₹${quotation.total.toLocaleString()}`)] }),
        new Paragraph({ text: "" }),
        new Paragraph({ children: [new TextRun({ text: "Terms & Conditions:", bold: true })] }),
        new Paragraph({ children: [new TextRun(`1. ${safeText(quotation.termsConditions.gst)}`)] }),
        new Paragraph({ children: [new TextRun(`2. Payment: ${safeText(quotation.termsConditions.payment)}`)] }),
        new Paragraph({ children: [new TextRun(`3. Freight: ${safeText(quotation.termsConditions.freight)}`)] }),
        new Paragraph({ children: [new TextRun(`4. Validity: ${safeText(quotation.termsConditions.validity)}`)] }),
        new Paragraph({ children: [new TextRun(`5. Delivery: ${safeText(quotation.termsConditions.delivery)}`)] }),
        new Paragraph({ text: "" }),
        new Paragraph({ children: [new TextRun(`Prepared by: ${safeText(quotation.preparedBy)}`)] }),
        new Paragraph({ children: [new TextRun(`Contact: ${safeText(quotation.contactNumber)}`)] }),
        new Paragraph({ children: [new TextRun(`Email: ${safeText(quotation.companyEmail)}`)] }),
      ],
    }],
  });

  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `Quotation_${quotation.quotationNo}.docx`;
  link.click();
  URL.revokeObjectURL(url);
};
