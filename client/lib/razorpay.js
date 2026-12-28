'use client';

let razorpayScriptPromise = null;

/**
 * Dynamically loads Razorpay Checkout.js once on demand.
 */
export function loadRazorpayScript() {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Razorpay Checkout requires a browser environment.'));
  }
  if (window.Razorpay) {
    return Promise.resolve(true);
  }
  if (razorpayScriptPromise) {
    return razorpayScriptPromise;
  }

  razorpayScriptPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]');
    if (existing) {
      existing.addEventListener('load', () => resolve(true), { once: true });
      existing.addEventListener('error', () => {
        razorpayScriptPromise = null;
        reject(new Error('Failed to load Razorpay Checkout SDK.'));
      }, { once: true });
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => {
      razorpayScriptPromise = null;
      reject(new Error('Unable to load Razorpay Checkout. Check your internet connection.'));
    };
    document.body.appendChild(script);
  });

  return razorpayScriptPromise;
}

/**
 * Opens Razorpay Checkout modal and resolves with signed Razorpay response tokens.
 */
export async function openRazorpayCheckout(order) {
  await loadRazorpayScript();

  const key = order?.keyId || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
  if (!key) {
    throw new Error('Razorpay Key ID is missing. Configure RAZORPAY_KEY_ID or NEXT_PUBLIC_RAZORPAY_KEY_ID.');
  }

  return new Promise((resolve, reject) => {
    let settled = false;
    const finishResolve = (payload) => {
      if (settled) return;
      settled = true;
      resolve(payload);
    };
    const finishReject = (err) => {
      if (settled) return;
      settled = true;
      reject(err instanceof Error ? err : new Error(String(err)));
    };

    const rzp = new window.Razorpay({
      key,
      amount: order.amount,
      currency: order.currency || 'INR',
      name: 'AthleteEd Academy',
      description: order.description || `Tuition Invoice ${order.invoiceNo || order.invoiceId}`,
      order_id: order.orderId,
      prefill: {
        name: order.prefill?.name || '',
        email: order.prefill?.email || ''
      },
      theme: {
        color: '#10B981'
      },
      handler: (response) => {
        finishResolve(response);
      },
      modal: {
        ondismiss: () => {
          finishReject(new Error('Payment window closed before completion.'));
        }
      }
    });

    rzp.on('payment.failed', (failure) => {
      const reason = failure?.error?.description || failure?.error?.reason || 'Payment declined by gateway.';
      finishReject(new Error(reason));
    });

    rzp.open();
  });
}
