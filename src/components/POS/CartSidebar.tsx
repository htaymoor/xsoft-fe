import React, { useState } from 'react';

interface CartItem {
  id: number;
  product_id: number;
  quantity: number;
  unit_price: number;
  total_price: number;
  product: {
    id: number;
    name: string;
    sku?: string;
  };
}

interface Cart {
  id: number;
  cart_id: string;
  customer?: {
    id: number;
    name: string;
  };
  items: CartItem[];
  subtotal: number;
  tax_amount: number;
  discount_amount: number;
  total_amount: number;
}

interface CartSidebarProps {
  cart: Cart | null;
  onUpdateItem: (itemId: number, quantity: number) => void;
  onRemoveItem: (itemId: number) => void;
  onHoldOrder: (note?: string) => void;
  onPayment: () => void;
}

const CartSidebar: React.FC<CartSidebarProps> = ({
  cart,
  onUpdateItem,
  onRemoveItem,
  onHoldOrder,
  onPayment,
}) => {
  const [holdNote, setHoldNote] = useState('');
  const [showHoldDialog, setShowHoldDialog] = useState(false);

  const handleQuantityChange = (itemId: number, newQuantity: number) => {
    if (newQuantity <= 0) {
      onRemoveItem(itemId);
    } else {
      onUpdateItem(itemId, newQuantity);
    }
  };

  const handleHoldOrder = () => {
    onHoldOrder(holdNote || undefined);
    setHoldNote('');
    setShowHoldDialog(false);
  };

  return (
    <div className="w-96 bg-white shadow-lg border-l flex flex-col">
      {/* Header */}
      <div className="p-4 border-b">
        <h2 className="text-lg font-semibold text-gray-900">Cart</h2>
        {cart?.customer && (
          <p className="text-sm text-gray-600 mt-1">Customer: {cart.customer.name}</p>
        )}
      </div>

      {/* Cart Items */}
      <div className="flex-1 overflow-y-auto p-4">
        {!cart || cart.items.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <div className="text-4xl text-gray-300 mb-4">🛒</div>
              <p className="text-gray-500">Cart is empty</p>
              <p className="text-sm text-gray-400 mt-1">Add products to get started</p>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {cart.items.map((item) => (
              <div key={item.id} className="bg-gray-50 rounded-lg p-3">
                <div className="flex justify-between items-start mb-2">
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900 text-sm">{item.product.name}</h4>
                    {item.product.sku && (
                      <p className="text-xs text-gray-500">SKU: {item.product.sku}</p>
                    )}
                  </div>
                  <button
                    onClick={() => onRemoveItem(item.id)}
                    className="text-red-500 hover:text-red-700 ml-2"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                      className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center hover:bg-gray-300 transition-colors"
                    >
                      <span className="text-gray-600 font-medium">-</span>
                    </button>
                    <span className="w-12 text-center font-medium">{item.quantity}</span>
                    <button
                      onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                      className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center hover:bg-gray-300 transition-colors"
                    >
                      <span className="text-gray-600 font-medium">+</span>
                    </button>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-600">${item.unit_price.toFixed(2)} each</p>
                    <p className="font-medium text-gray-900">${item.total_price.toFixed(2)}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Cart Summary */}
      {cart && cart.items.length > 0 && (
        <div className="border-t p-4 space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Subtotal:</span>
            <span className="font-medium">${cart.subtotal.toFixed(2)}</span>
          </div>
          {cart.tax_amount > 0 && (
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Tax:</span>
              <span className="font-medium">${cart.tax_amount.toFixed(2)}</span>
            </div>
          )}
          {cart.discount_amount > 0 && (
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Discount:</span>
              <span className="font-medium text-green-600">-${cart.discount_amount.toFixed(2)}</span>
            </div>
          )}
          <div className="flex justify-between text-lg font-bold border-t pt-2">
            <span>Total:</span>
            <span>${cart.total_amount.toFixed(2)}</span>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      {cart && cart.items.length > 0 && (
        <div className="border-t p-4 space-y-2">
          <button
            onClick={() => setShowHoldDialog(true)}
            className="w-full bg-yellow-500 text-white py-3 px-4 rounded-lg hover:bg-yellow-600 transition-colors font-medium"
          >
            Hold Order
          </button>
          <button
            onClick={onPayment}
            className="w-full bg-green-500 text-white py-3 px-4 rounded-lg hover:bg-green-600 transition-colors font-medium"
          >
            Process Payment
          </button>
        </div>
      )}

      {/* Hold Order Dialog */}
      {showHoldDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-96 max-w-full mx-4">
            <h3 className="text-lg font-semibold mb-4">Hold Order</h3>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Note (optional)
              </label>
              <textarea
                value={holdNote}
                onChange={(e) => setHoldNote(e.target.value)}
                placeholder="Add a note for this held order..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows={3}
              />
            </div>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setShowHoldDialog(false)}
                className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleHoldOrder}
                className="px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-colors"
              >
                Hold Order
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CartSidebar;