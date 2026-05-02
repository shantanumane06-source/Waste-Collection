import { useCallback } from "react";
import { verifyPayment } from "../api";

const RAZORPAY_KEY = "rzp_test_SeGhpCEQ94yHVD";

export function useRazorpay() {
  const loadScript = useCallback(() => {
    return new Promise((resolve) => {
      if (window.Razorpay) { resolve(true); return; }
      const s = document.createElement("script");
      s.src = "https://checkout.razorpay.com/v1/checkout.js";
      s.onload = () => resolve(true);
      s.onerror = () => resolve(false);
      document.body.appendChild(s);
    });
  }, []);

  const openCheckout = useCallback(async ({ orderId, amount, name, description, email, onSuccess, onError }) => {
    const ok = await loadScript();
    if (!ok) { onError?.("Razorpay SDK failed to load."); return; }

    const options = {
      key: RAZORPAY_KEY,
      amount,           // in paise
      currency: "INR",
      name: "EcoCollect",
      description,
      order_id: orderId,
      prefill: { email },
      theme: { color: "#25a868" },
      handler: async (response) => {
        try {
          const { data } = await verifyPayment({
            razorpayOrderId:   response.razorpay_order_id,
            razorpayPaymentId: response.razorpay_payment_id,
            razorpaySignature: response.razorpay_signature,
          });
          onSuccess?.(data);
        } catch (err) {
          onError?.(err.response?.data?.message || "Payment verification failed.");
        }
      },
      modal: { ondismiss: () => onError?.("Payment cancelled.") },
    };

    new window.Razorpay(options).open();
  }, [loadScript]);

  return { openCheckout };
}
