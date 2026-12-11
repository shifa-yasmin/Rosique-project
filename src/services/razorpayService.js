/**
 * ROSIQUE — Razorpay Test / Demo Integration Service
 *
 * IMPORTANT SECURITY LIMITATION:
 * A production Razorpay integration MUST create payment orders on a trusted backend
 * using your Razorpay Secret Key and verify payment signatures (HMAC-SHA256) server-side.
 * Because this demonstration project uses JSON Server only, this module simulates the
 * Razorpay Checkout modal experience in test mode so the complete order & payment lifecycle
 * can be demonstrated and later swapped with a secure backend endpoint.
 */

export const RAZORPAY_TEST_KEY = 'rzp_test_ROSIQUE_DEMO';

export const generateDemoTransactionId = () => {
  const randomPart = Math.random().toString(36).substring(2, 10).toUpperCase();
  return `pay_demo_${randomPart}`;
};

export const generateDemoOrderId = () => {
  const numPart = Math.floor(1000 + Math.random() * 9000);
  return `ORD-RSQ-${numPart}`;
};
