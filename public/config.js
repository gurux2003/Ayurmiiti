// Runtime config for static hosting (Hostinger).
// Edit this file on the server (public_html/config.js) without rebuilding.
// Keep only non-secret values here (anything here is public).
window.__APP_CONFIG__ = {
  // Example: "https://api.ayurmitti.com" (no trailing slash)
  MAIL_SERVER_URL: "",

  // Razorpay (PUBLIC values). Safe to expose in frontend.
  // Key ID looks like: "rzp_test_..." or "rzp_live_..."
  RAZORPAY_KEY_ID: "",
  // Your backend endpoint that verifies the payment signature.
  // Example: "https://api.ayurmitti.com/payments/razorpay/verify"
  RAZORPAY_VERIFY_URL: ""
};
