const QRCode = require('qrcode');

/**
 * Generates a base64-encoded PNG QR code image from the given payload object.
 * @param {object} payload - Data to encode in the QR code.
 * @returns {Promise<string>} Base64 data-URL string (image/png).
 */
const generateQRCode = async (payload) => {
  const data = JSON.stringify(payload);
  const qrDataURL = await QRCode.toDataURL(data, {
    errorCorrectionLevel: 'H',
    width: 300,
    margin: 2,
  });
  return qrDataURL;
};

module.exports = { generateQRCode };
