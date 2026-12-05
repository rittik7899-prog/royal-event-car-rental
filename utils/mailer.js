/**
 * utils/mailer.js
 * Optional Nodemailer notification sender for new customer enquiries.
 */

const nodemailer = require('nodemailer');

let transporter = null;

function getTransporter() {
  if (transporter) return transporter;
  const { SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    return null;
  }

  transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT) || 587,
    secure: SMTP_SECURE === 'true',
    auth: {
      user: SMTP_USER,
      pass: SMTP_PASS
    }
  });

  return transporter;
}

/**
 * Sends an email notification to the business owner on a new enquiry.
 * Silently skips if SMTP is not configured.
 * @param {object} enquiry
 */
async function sendEnquiryNotification(enquiry) {
  const client = getTransporter();
  const ownerEmail = process.env.OWNER_EMAIL;
  if (!client || !ownerEmail) return { sent: false, reason: 'SMTP not configured' };

  const mailOptions = {
    from: process.env.MAIL_FROM || process.env.SMTP_USER,
    to: ownerEmail,
    subject: `New Enquiry: ${enquiry.service} - ${enquiry.name}`,
    text: [
      'New Customer Enquiry - Royal Event & Car Rental',
      '----------------------------------------------',
      `Name: ${enquiry.name}`,
      `Phone: +91 ${enquiry.phone}`,
      `Email: ${enquiry.email || 'Not provided'}`,
      `Service / Event: ${enquiry.service}`,
      `Event Date: ${enquiry.eventDate}`,
      `Location / City: ${enquiry.location}`,
      `Message: ${enquiry.message || 'N/A'}`,
      `Submitted At: ${enquiry.createdAt}`
    ].join('\n'),
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #0a0a0a; color: #ffffff; padding: 24px; border: 1px solid #d4af37; border-radius: 8px;">
        <h2 style="color: #d4af37; margin-top: 0;">New Customer Enquiry</h2>
        <p style="color: #cccccc;">A new enquiry was submitted on <strong>Royal Event &amp; Car Rental</strong>.</p>
        <table style="width: 100%; border-collapse: collapse; margin-top: 16px;">
          <tr><td style="padding: 8px; color: #d4af37; border-bottom: 1px solid #222;"><strong>Name</strong></td><td style="padding: 8px; border-bottom: 1px solid #222;">${enquiry.name}</td></tr>
          <tr><td style="padding: 8px; color: #d4af37; border-bottom: 1px solid #222;"><strong>Phone</strong></td><td style="padding: 8px; border-bottom: 1px solid #222;">+91 ${enquiry.phone}</td></tr>
          <tr><td style="padding: 8px; color: #d4af37; border-bottom: 1px solid #222;"><strong>Email</strong></td><td style="padding: 8px; border-bottom: 1px solid #222;">${enquiry.email || 'Not provided'}</td></tr>
          <tr><td style="padding: 8px; color: #d4af37; border-bottom: 1px solid #222;"><strong>Service / Event</strong></td><td style="padding: 8px; border-bottom: 1px solid #222;">${enquiry.service}</td></tr>
          <tr><td style="padding: 8px; color: #d4af37; border-bottom: 1px solid #222;"><strong>Event Date</strong></td><td style="padding: 8px; border-bottom: 1px solid #222;">${enquiry.eventDate}</td></tr>
          <tr><td style="padding: 8px; color: #d4af37; border-bottom: 1px solid #222;"><strong>Location</strong></td><td style="padding: 8px; border-bottom: 1px solid #222;">${enquiry.location}</td></tr>
          <tr><td style="padding: 8px; color: #d4af37;"><strong>Message</strong></td><td style="padding: 8px;">${enquiry.message || 'N/A'}</td></tr>
        </table>
      </div>
    `
  };

  await client.sendMail(mailOptions);
  return { sent: true };
}

module.exports = {
  sendEnquiryNotification
};
