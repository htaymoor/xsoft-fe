interface Cart {
  id: number;
  cart_id: string;
  customer?: {
    id: number;
    name: string;
  };
  items: Array<{
    product: {
      name: string;
    };
    quantity: number;
    unit_price: number;
    total_price: number;
  }>;
  subtotal: number;
  tax_amount: number;
  discount_amount: number;
  total_amount: number;
}

interface PaymentInfo {
  amount: number;
  method: string;
  status: 'pending' | 'processing' | 'completed';
}

class CustomerDisplayService {
  private channel: BroadcastChannel | null = null;
  private customerDisplayWindow: Window | null = null;
  private isEnabled = false;

  constructor() {
    if (typeof BroadcastChannel !== 'undefined') {
      this.channel = new BroadcastChannel('customer-display');
    }
  }

  enable() {
    if (this.isEnabled) return;
    this.isEnabled = true;

    // Open customer display window
    this.customerDisplayWindow = window.open(
      `${window.location.origin}${window.location.pathname}#customer-display`,
      'customerDisplay',
      'width=800,height=600,scrollbars=no,resizable=yes,status=no,toolbar=no,menubar=no'
    );

    if (this.customerDisplayWindow) {
      this.customerDisplayWindow.focus();
    }
  }

  disable() {
    if (!this.isEnabled) return;
    this.isEnabled = false;

    if (this.customerDisplayWindow && !this.customerDisplayWindow.closed) {
      this.customerDisplayWindow.close();
    }
    this.customerDisplayWindow = null;
  }

  isDisplayEnabled(): boolean {
    return this.isEnabled && this.customerDisplayWindow !== null && !this.customerDisplayWindow.closed;
  }

  updateCart(cart: Cart | null) {
    if (!this.isEnabled || !this.channel) return;

    this.channel.postMessage({
      type: 'cart-update',
      data: cart
    });
  }

  updatePaymentInfo(paymentInfo: PaymentInfo) {
    if (!this.isEnabled || !this.channel) return;

    this.channel.postMessage({
      type: 'payment-update',
      data: paymentInfo
    });
  }

  // For customer display window to listen
  onMessage(callback: (message: any) => void) {
    if (!this.channel) return;

    this.channel.onmessage = (event) => {
      callback(event.data);
    };
  }

  close() {
    this.disable();
    if (this.channel) {
      this.channel.close();
    }
  }
}

const customerDisplayService = new CustomerDisplayService();
export default customerDisplayService;