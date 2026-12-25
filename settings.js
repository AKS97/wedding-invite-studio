// Leave blank for the WhatsApp contact picker. To route inquiries directly,
// use the destination's country code and phone number as digits only.
const weddingShowcaseSettings = { whatsappNumber: '917696304239' };

if (typeof module === 'object' && module.exports) {
  module.exports = weddingShowcaseSettings;
} else {
  window.weddingShowcaseSettings = weddingShowcaseSettings;
}
