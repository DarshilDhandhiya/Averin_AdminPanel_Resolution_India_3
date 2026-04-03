/**
 * Email utility functions
 * Note: Full functionality is required.
 */

interface EmailOptions {
  to: string;
  subject: string;
  body: string;
  html?: string;
  attachments?: string[];
}

/**
 * Send email using Cloud (requires Cloud to be enabled)
 * For now, this opens the default mail client
 */
export const sendEmail = async (options: EmailOptions): Promise<boolean> => {
  try {
    // For now, open mailto link as fallback
    // Once Cloud is enabled, this can be replaced with an API call
    const mailtoLink = `mailto:${encodeURIComponent(options.to)}?subject=${encodeURIComponent(options.subject)}&body=${encodeURIComponent(options.body)}`;
    window.open(mailtoLink, '_blank');
    
    // TODO: Replace with actual email API call once Cloud is enabled
    // const response = await fetch('/api/send-email', {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify(options)
    // });
    // return response.ok;
    
    return true;
  } catch (error) {
    console.error('Email send error:', error);
    return false;
  }
};

/**
 * Send quotation via email
 */
export const sendQuotationEmail = async (
  customerEmail: string,
  quotationNo: string,
  customerName: string,
  pdfUrl?: string
): Promise<boolean> => {
  const subject = `Quotation ${quotationNo} - Resolution India`;
  const body = `Dear ${customerName},\n\nPlease find attached quotation ${quotationNo}.\n\nBest regards,\nResolution India\nEmail: sales@resolutionindia.net`;

  return sendEmail({
    to: customerEmail,
    subject,
    body,
    attachments: pdfUrl ? [pdfUrl] : undefined
  });
};
