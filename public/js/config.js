/**
 * public/js/config.js
 * Central business configuration — update phone, WhatsApp, address, and social links here.
 */

window.ROYAL_CONFIG = {
  businessName: 'Royal Event & Car Rental',
  tagline: 'Luxury Events & Chauffeur-Driven Cars',
  phoneDisplay: '+91 98300 00000',
  phoneRaw: '+919830000000',
  whatsappNumber: '919830000000', // Country code + 10-digit number, no + or spaces
  email: 'info@royaleventcarrental.in',
  address: '42B Park Street, Near Park Hotel, Kolkata, West Bengal 700016',
  workingHours: 'Open Daily: 8:00 AM – 10:00 PM (24/7 Car Support)',
  googleMapsEmbedUrl:
    'https://www.google.com/maps?q=Park+Street,+Kolkata,+West+Bengal&output=embed',
  social: {
    instagram: 'https://instagram.com/',
    facebook: 'https://facebook.com/',
    youtube: 'https://youtube.com/'
  },
  defaultWhatsAppMessage:
    'Hello Royal Event & Car Rental! I would like to enquire about your event management / car rental services.'
};

window.getTelUrl = function () {
  return `tel:${window.ROYAL_CONFIG.phoneRaw}`;
};

window.getWhatsAppUrl = function (customMessage) {
  const msg = customMessage || window.ROYAL_CONFIG.defaultWhatsAppMessage;
  return `https://wa.me/${window.ROYAL_CONFIG.whatsappNumber}?text=${encodeURIComponent(msg)}`;
};
