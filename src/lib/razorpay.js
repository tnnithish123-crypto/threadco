// Razorpay integration utility

export const loadRazorpay = () => {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

export const initiatePayment = async ({ amount, orderId, name, email, phone, onSuccess, onFailure }) => {
  const loaded = await loadRazorpay();
  if (!loaded) {
    onFailure("Failed to load payment gateway. Please try again.");
    return;
  }

  const options = {
    key: import.meta.env.VITE_RAZORPAY_KEY_ID || "rzp_test_your_key_id",
    amount: amount * 100, // in paise
    currency: "INR",
    name: "ThreadCo",
    description: "Fashion Purchase",
    image: "/logo.svg",
    order_id: orderId, // Generated server-side ideally
    handler: (response) => {
      onSuccess({
        razorpay_payment_id: response.razorpay_payment_id,
        razorpay_order_id: response.razorpay_order_id,
        razorpay_signature: response.razorpay_signature,
      });
    },
    prefill: { name, email, contact: phone },
    notes: { address: "ThreadCo Store" },
    theme: { color: "#1a1a1a" },
    modal: {
      ondismiss: () => {
        onFailure("Payment cancelled by user.");
      },
    },
  };

  const rzp = new window.Razorpay(options);
  rzp.on("payment.failed", (response) => {
    onFailure(response.error.description);
  });
  rzp.open();
};
