import React from 'react';

interface HeldOrder {
  id: number;
  hold_id: string;
  customer?: {
    name: string;
  };
  cart_data: {
    items: Array<{
      product: {
        name: string;
      };
      quantity: number;
      total_price: number;
    }>;
    total_amount: number;
  };
  note?: string;
  created_at: string;
}

interface HeldOrdersModalProps {
  heldOrders: HeldOrder[];
  onClose: () => void;
  onResumeOrder: (holdId: string) => void;
}

const HeldOrdersModal: React.FC<HeldOrdersModalProps> = ({
  heldOrders,
  onClose,
  onResumeOrder,
}) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Held Orders</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {heldOrders.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-6xl text-gray-300 mb-4">📋</div>
              <h3 className="text-xl font-medium text-gray-600 mb-2">No held orders</h3>
              <p className="text-gray-500">Held orders will appear here</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {heldOrders.map((order) => (
                <div key={order.id} className="bg-gray-50 rounded-lg p-4 border">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-semibold text-gray-900">#{order.hold_id}</h3>
                      <p className="text-sm text-gray-500">
                        {new Date(order.created_at).toLocaleDateString()} {new Date(order.created_at).toLocaleTimeString()}
                      </p>
                    </div>
                    <span className="bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded-full">
                      Held
                    </span>
                  </div>

                  {order.customer && (
                    <div className="mb-3">
                      <p className="text-sm text-gray-600">
                        <strong>Customer:</strong> {order.customer.name}
                      </p>
                    </div>
                  )}

                  <div className="mb-3">
                    <p className="text-sm text-gray-600 mb-2">
                      <strong>Items ({order.cart_data.items.length}):</strong>
                    </p>
                    <div className="space-y-1 max-h-20 overflow-y-auto">
                      {order.cart_data.items.slice(0, 3).map((item, index) => (
                        <div key={index} className="text-xs text-gray-500 flex justify-between">
                          <span className="truncate">{item.product.name}</span>
                          <span>{item.quantity} × ${item.total_price.toFixed(2)}</span>
                        </div>
                      ))}
                      {order.cart_data.items.length > 3 && (
                        <p className="text-xs text-gray-400">
                          +{order.cart_data.items.length - 3} more items
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between mb-3">
                    <span className="font-bold text-lg">${order.cart_data.total_amount.toFixed(2)}</span>
                  </div>

                  {order.note && (
                    <div className="mb-3 p-2 bg-blue-50 rounded text-sm text-blue-800">
                      <strong>Note:</strong> {order.note}
                    </div>
                  )}

                  <button
                    onClick={() => onResumeOrder(order.hold_id)}
                    className="w-full bg-blue-500 text-white py-2 px-4 rounded-lg hover:bg-blue-600 transition-colors font-medium"
                  >
                    Resume Order
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default HeldOrdersModal;