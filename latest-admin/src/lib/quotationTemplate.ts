import { Quotation } from "@/types";
import { escapeHtml } from "./htmlSanitizer";

export const generateQuotationHTML = (quotation: Quotation): string => {
  const date = new Date(quotation.date);
  const dateStr = date.toLocaleDateString('en-US', { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });

  const itemsHTML = quotation.items.map((item, idx) => `
    <tr>
      <td style="border: 1px solid #000; padding: 8px 6px; text-align: center; font-weight: bold; vertical-align: top;">${idx + 1}.</td>
      <td style="border: 1px solid #000; padding: 8px 6px; vertical-align: top;">
        <strong>${escapeHtml(item.productName)}</strong>
        ${item.description ? `<br/>${escapeHtml(item.description)}` : ''}
      </td>
      <td style="border: 1px solid #000; padding: 8px 6px; text-align: center; vertical-align: top;">${item.quantity} nos</td>
      <td style="border: 1px solid #000; padding: 8px 6px; text-align: right; vertical-align: top;">${item.rate ? `₹${item.rate.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : ''}</td>
      <td style="border: 1px solid #000; padding: 8px 6px; text-align: right; vertical-align: top;">${item.amount ? `₹${item.amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : ''}</td>
    </tr>
  `).join('');

  // Only show totals if there are values
  const showTotals = quotation.subtotal > 0;

  const totalsHTML = showTotals ? `
    <tr>
      <td colspan="4" style="border: 1px solid #000; padding: 8px 6px; text-align: right; font-weight: bold;">SUB TOTAL:</td>
      <td style="border: 1px solid #000; padding: 8px 6px; text-align: right; font-weight: bold;">₹${quotation.subtotal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
    </tr>
    <tr>
      <td colspan="4" style="border: 1px solid #000; padding: 8px 6px; text-align: right; font-weight: bold;">GST (${quotation.gstPercentage}%):</td>
      <td style="border: 1px solid #000; padding: 8px 6px; text-align: right; font-weight: bold;">₹${quotation.gst.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
    </tr>
    ${quotation.discount ? `
    <tr>
      <td colspan="4" style="border: 1px solid #000; padding: 8px 6px; text-align: right; font-weight: bold;">DISCOUNT (${quotation.discount}%):</td>
      <td style="border: 1px solid #000; padding: 8px 6px; text-align: right; font-weight: bold; color: red;">-₹${((quotation.subtotal * quotation.discount) / 100).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
    </tr>
    ` : ''}
    <tr style="background: #f5f5f5;">
      <td colspan="4" style="border: 1px solid #000; padding: 10px 6px; text-align: right; font-weight: bold; font-size: 13px;">GRAND TOTAL:</td>
      <td style="border: 1px solid #000; padding: 10px 6px; text-align: right; font-weight: bold; font-size: 13px;">₹${quotation.total.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
    </tr>
  ` : '';

  // Escape notes for safe HTML rendering
  const notesHTML = quotation.notes 
    ? quotation.notes.split('\n').map(line => {
        const trimmedLine = line.trim();
        return trimmedLine ? `<li style="margin: 3px 0;">${escapeHtml(trimmedLine)}</li>` : '';
      }).join('')
    : `<li style="margin: 3px 0;"><strong>Wiring, & installation will be charge extra at actual.</strong></li>
       <li style="margin: 3px 0;"><strong>Transportation, Boarding & Lodging will be charge Extra at Actual.</strong></li>`;

  return `
    <div style="font-family: 'Times New Roman', Times, serif; max-width: 800px; margin: 0 auto; padding: 30px 40px; background: white; color: black; position: relative; min-height: 1100px;">
      <!-- Blue decorative curve at bottom left -->
      <div style="position: absolute; bottom: 0; left: 0; width: 200px; height: 300px; overflow: hidden; z-index: 0;">
        <svg viewBox="0 0 200 300" style="width: 100%; height: 100%;">
          <path d="M0,300 Q100,200 50,100 T0,0" fill="none" stroke="#1e40af" stroke-width="3" opacity="0.3"/>
          <path d="M0,300 Q120,220 70,120 T0,20" fill="none" stroke="#1e40af" stroke-width="2" opacity="0.2"/>
        </svg>
      </div>

      <!-- Header with logo and GST -->
      <div style="display: flex; justify-content: flex-end; align-items: flex-start; margin-bottom: 5px;">
        <div style="text-align: right;">
          <div style="font-size: 32px; font-weight: bold; color: #1e40af; font-family: Arial, sans-serif;">
            resoluti<span style="color: #1e40af; display: inline-block; transform: rotate(-15deg);">/</span>n
          </div>
          <p style="margin: 0; font-size: 9px; color: #666; letter-spacing: 1px;">SOLUTION WITH RESOLUTION</p>
        </div>
      </div>

      <div style="text-align: right; margin-bottom: 10px;">
        <p style="margin: 0; font-size: 12px; font-weight: bold;">GST NO : 24ALBPP8778J1ZI</p>
      </div>
      
      <!-- QUOTATION Title -->
      <h2 style="text-align: center; color: #000; margin: 15px 0; font-size: 16px; text-decoration: underline; font-weight: bold; letter-spacing: 1px;">QUOTATION</h2>
      
      <!-- Reference and Date Row -->
      <div style="display: flex; justify-content: space-between; margin: 10px 0 20px 0; font-size: 12px;">
        <div>
          <p style="margin: 2px 0;">REF:- ${escapeHtml(quotation.referenceNo || quotation.quotationNo)}</p>
          <p style="margin: 2px 0;">QUOTE NO: ${escapeHtml(quotation.quotationNo)}</p>
        </div>
        <div style="text-align: right;">
          <p style="margin: 2px 0;">Date : <em>${escapeHtml(dateStr)}</em></p>
        </div>
      </div>
      
      <!-- Customer Details -->
      <div style="margin: 20px 0; font-size: 12px; line-height: 1.6;">
        <p style="margin: 3px 0;"><strong>TO,</strong></p>
        <p style="margin: 3px 0;"><strong>${escapeHtml(quotation.customerName)}</strong></p>
        <p style="margin: 3px 0;"><strong>Kind Attend:-</strong></p>
        <p style="margin: 3px 0;"><strong>Contact No :</strong> ${escapeHtml(quotation.customerPhone || '+91')}</p>
        <p style="margin: 3px 0;"><strong>Email ID :</strong> ${escapeHtml(quotation.customerEmail || '')}</p>
        ${quotation.endUser ? `<p style="margin: 3px 0;"><strong>End User:</strong> ${escapeHtml(quotation.endUser)}</p>` : ''}
      </div>
      
      <!-- Subject -->
      <p style="margin: 15px 0 10px 0; font-size: 12px;"><strong>Sub: - ${escapeHtml(quotation.subject)}.</strong></p>
      <p style="margin: 5px 0; font-size: 12px;"><strong>Dear Sir</strong></p>
      <p style="margin: 10px 0 20px 0; font-size: 12px; text-indent: 40px; line-height: 1.6;">We thank you for your efforts for generating enquiry for above mentioned Subject. We are giving you Best Quality Products. We are pleased to furnish our best offer as below:</p>
      
      <!-- Items Table -->
      <table style="width: 100%; border-collapse: collapse; margin: 15px 0; color: black; font-size: 11px;">
        <thead>
          <tr style="background: #f8f8f8;">
            <th style="border: 1px solid #000; padding: 8px 6px; text-align: left; width: 8%; font-weight: bold;">SR NO.</th>
            <th style="border: 1px solid #000; padding: 8px 6px; text-align: center; font-weight: bold;">DESCRIPTION</th>
            <th style="border: 1px solid #000; padding: 8px 6px; text-align: center; width: 10%; font-weight: bold;">QTY.</th>
            <th style="border: 1px solid #000; padding: 8px 6px; text-align: center; width: 12%; font-weight: bold;">RATE</th>
            <th style="border: 1px solid #000; padding: 8px 6px; text-align: center; width: 12%; font-weight: bold;">AMOUNT</th>
          </tr>
        </thead>
        <tbody>
          ${itemsHTML}
          ${totalsHTML}
        </tbody>
      </table>
      
      <!-- NOTE Section -->
      <div style="margin: 20px 0; font-size: 12px;">
        <p style="margin: 5px 0;"><strong>NOTE:</strong></p>
        <ul style="margin: 5px 0 5px 25px; padding: 0; list-style-type: disc;">
          ${notesHTML}
        </ul>
      </div>
      
      <!-- Terms & Conditions -->
      <div style="margin: 20px 0; font-size: 12px;">
        <p style="margin: 5px 0; text-decoration: underline;"><strong>Terms & Conditions:-</strong></p>
        <ol style="margin: 8px 0 8px 25px; padding: 0; line-height: 1.8;">
          <li style="margin: 3px 0;">${escapeHtml(quotation.termsConditions.gst)}</li>
          <li style="margin: 3px 0;">Payment: -<strong>${escapeHtml(quotation.termsConditions.payment)}</strong></li>
          <li style="margin: 3px 0;">Freight: - ${escapeHtml(quotation.termsConditions.freight)}</li>
          <li style="margin: 3px 0; text-decoration: underline;">Validity: - ${escapeHtml(quotation.termsConditions.validity)}</li>
          <li style="margin: 3px 0;">Delivery: <strong>${escapeHtml(quotation.termsConditions.delivery)}</strong></li>
        </ol>
        ${quotation.termsConditions.additionalTerms ? `
          <p style="white-space: pre-line; margin-top: 8px; margin-left: 25px;">${escapeHtml(quotation.termsConditions.additionalTerms)}</p>
        ` : ''}
      </div>
      
      <!-- Closing -->
      <p style="margin: 15px 0 5px 0; font-size: 12px; text-indent: 40px; line-height: 1.6;">We hope that our offer is in line with your requirement. In case you require any clarification please feel free to contact us.</p>
      <p style="margin: 5px 0; font-size: 12px;">Thanking you in anticipation,</p>
      <p style="margin: 5px 0; font-size: 12px;"><strong>YOURS</strong></p>
      
      <!-- Signature -->
      <div style="margin-top: 15px; font-size: 12px;">
        <p style="margin: 2px 0;">FOR <span style="font-size: 18px; font-weight: bold; color: #1e40af; font-family: Arial, sans-serif;">resoluti<span style="display: inline-block; transform: rotate(-15deg);">/</span>n</span></p>
        <br/>
        <p style="margin: 2px 0;"><strong>${escapeHtml(quotation.preparedBy).toUpperCase()}</strong></p>
        <p style="margin: 2px 0;"><strong>(${escapeHtml(quotation.contactNumber)})</strong></p>
      </div>
      
      <!-- Footer - Works Address -->
      <div style="position: absolute; bottom: 30px; right: 40px; text-align: left; font-size: 10px; color: #333; z-index: 1;">
        <p style="margin: 2px 0;"><strong>Works :</strong></p>
        <p style="margin: 2px 0;">Gala no 19, R K Industrial Estate,</p>
        <p style="margin: 2px 0;">Survey no : 384/1/2/1/2/2, near 4<sup>th</sup> phase, GIDC</p>
        <p style="margin: 2px 0;">Vapi – 396195, Guj.,India, Telefax: +91-260-2425486</p>
        <p style="margin: 2px 0;">Email : sales@resolutionindia.net</p>
      </div>
    </div>
  `;
};
