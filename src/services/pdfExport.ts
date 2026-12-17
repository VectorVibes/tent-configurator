import { jsPDF } from 'jspdf';
import type { TentConfig } from '../types';
import type { PriceBreakdown } from './pricing';

// builds a production PDF with tent options, price, and 3D snapshot
export function exportConfigurationPdf(config: TentConfig, pricing: PriceBreakdown) {
  const doc = new jsPDF();

  doc.setFontSize(18);
  doc.text('Canopy Tent - Production Summary', 14, 20);

  doc.setFontSize(11);
  doc.text(`Size: ${config.size}`, 14, 34);
  doc.text(`Canopy Color: ${config.canopyColor}`, 14, 42);
  doc.text(`Trim Color: ${config.trimColor}`, 14, 50);
  doc.text(`Frame Color: ${config.frameColor}`, 14, 58);
  doc.text(`Custom Text: ${config.customText.trim() || 'None'}`, 14, 66);
  doc.text(`Text Color: ${config.textColor}`, 14, 74);
  doc.text(`Text Vertical Position: ${config.textY}%`, 14, 82);
  doc.text(`Logo Uploaded: ${config.logoDataUrl ? 'Yes' : 'No'}`, 14, 90);

  // add the cost breakdown
  doc.setFontSize(13);
  doc.text('Pricing Breakdown', 14, 106);
  doc.setFontSize(11);
  doc.text(`Base Price (${config.size}): $${pricing.basePrice}`, 14, 116);
  doc.text(`Custom Text Fee: $${pricing.textFee}`, 14, 124);
  doc.text(`Logo Printing Fee: $${pricing.logoFee}`, 14, 132);
  doc.text(`Total: $${pricing.total}`, 14, 142);

  // grab a screenshot from the 3D canvas if available
  const canvas = document.querySelector('canvas');
  if (canvas) {
    try {
      const imgData = canvas.toDataURL('image/png');
      doc.addImage(imgData, 'PNG', 14, 152, 110, 80);
    } catch (err) {
      console.error('Could not capture 3D canvas for PDF:', err);
    }
  }

  doc.save(`tent-production-summary-${config.size}.pdf`);
}