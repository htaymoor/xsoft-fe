import React, { useEffect, useState } from 'react';
import customerDisplayService from '../../services/CustomerDisplayService';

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

interface CustomerDisplayProps {
  cart: Cart | null;
}

const CustomerDisplay: React.FC<CustomerDisplayProps> = ({ cart }) => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [displayCart, setDisplayCart] = useState<Cart | null>(cart);
  const [paymentInfo, setPaymentInfo] = useState<PaymentInfo | null>(null);
  const isCustomerDisplayWindow = window.location.hash === '#customer-display';

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (isCustomerDisplayWindow) {
      // Listen for messages from POS
      customerDisplayService.onMessage((message) => {
        if (message.type === 'cart-update') {
          setDisplayCart(message.data);
        } else if (message.type === 'payment-update') {
          setPaymentInfo(message.data);
        }
      });
    } else {
      // In POS window, sync displayCart with cart prop
      setDisplayCart(cart);
    }
  }, [cart, isCustomerDisplayWindow]);

  const containerClass = isCustomerDisplayWindow
    ? "fixed inset-0 bg-black text-white overflow-hidden"
    : "fixed top-4 right-4 w-80 bg-black text-white rounded-lg shadow-2xl z-40 overflow-hidden";

  return (
    <div className={containerClass}>
      {/* Header */}
      <div className="bg-blue-600 px-4 py-3">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold">Customer Display</h3>
          <span className="text-sm">
            {currentTime.toLocaleTimeString()}
          </span>
        </div>
        <p className="text-sm opacity-90">
          {currentTime.toLocaleDateString()}
        </p>
      </div>

      {/* Main Display */}
      <div className="p-4 min-h-96 flex flex-col">
        {!displayCart || displayCart.items.length === 0 ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <div className="text-6xl mb-4">🛒</div>
              <h4 className="text-xl font-medium mb-2">Welcome!</h4>
              <p className="text-gray-300">Your cart is empty</p>
            </div>
          </div>
        ) : (
          <>
            {/* Customer Info */}
            {displayCart.customer && (
              <div className="mb-4 p-3 bg-gray-800 rounded-lg">
                <p className="text-sm text-gray-300">Customer</p>
                <p className="font-medium">{displayCart.customer.name}</p>
              </div>
            )}

            {/* Items List */}
            <div className="flex-1 mb-4">
              <h4 className="font-medium mb-3">Current Order</h4>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {displayCart.items.map((item, index) => (
                  <div key={index} className="flex justify-between items-center py-2 border-b border-gray-700">
                    <div className="flex-1">
                      <p className="font-medium truncate">{item.product.name}</p>
                      <p className="text-sm text-gray-300">
                        {item.quantity} × ${item.unit_price.toFixed(2)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold">${item.total_price.toFixed(2)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Totals */}
            <div className="border-t border-gray-700 pt-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-300">Subtotal:</span>
                <span>${displayCart.subtotal.toFixed(2)}</span>
              </div>
              {displayCart.tax_amount > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-300">Tax:</span>
                  <span>${displayCart.tax_amount.toFixed(2)}</span>
                </div>
              )}
              {displayCart.discount_amount > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-300">Discount:</span>
                  <span className="text-green-400">-${displayCart.discount_amount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-xl font-bold border-t border-gray-600 pt-2">
                <span>Total:</span>
                <span>${displayCart.total_amount.toFixed(2)}</span>
              </div>
            </div>

            {/* Status Message */}
            <div className="mt-4 text-center">
              {paymentInfo ? (
                <>
                  <p className={`font-medium ${
                    paymentInfo.status === 'completed' ? 'text-green-400' :
                    paymentInfo.status === 'processing' ? 'text-yellow-400' : 'text-blue-400'
                  }`}>
                    {paymentInfo.status === 'completed' ? 'Payment Completed' :
                     paymentInfo.status === 'processing' ? 'Processing Payment...' :
                     'Ready for Payment'}
                  </p>
                  <p className="text-sm text-gray-300 mt-1">
                    Amount: ${paymentInfo.amount.toFixed(2)} ({paymentInfo.method})
                  </p>
                </>
              ) : (
                <>
                  <p className="text-green-400 font-medium">Ready for Payment</p>
                  <p className="text-sm text-gray-300 mt-1">
                    Please proceed to checkout
                  </p>
                </>
              )}
            </div>
          </>
        )}
      </div>

      {/* Footer */}
      <div className="bg-gray-800 px-4 py-2 text-center text-xs text-gray-400">
        Thank you for shopping with us!
      </div>
    </div>
  );
};

export default CustomerDisplay;