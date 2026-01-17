import React, { useEffect, useState } from 'react';
import hardwareService from '../../services/HardwareService';

interface SaleItem {
  product: {
    name: string;
  };
  quantity: number;
  unit_price: number;
  total_price: number;
}

interface Sale {
  id: number;
  invoice_number: string;
  customer?: {
    name: string;
  };
  saleItems: SaleItem[];
  subtotal: number;
  tax_amount: number;
  discount_amount: number;
  total_amount: number;
  notes?: string;
  sale_date: string;
}

interface ReceiptModalProps {
  receipt: Sale;
  onClose: () => void;
  onNewSale: () => void;
}

const ReceiptModal: React.FC<ReceiptModalProps> = ({ receipt, onClose, onNewSale }) => {
  const [isPrinting, setIsPrinting] = useState(false);
  const [printerConnected, setPrinterConnected] = useState(false);

  useEffect(() => {
    // Check if printer is configured
    const config = hardwareService.getConfig();
    setPrinterConnected(config.enableReceiptPrinter);
  }, []);

  const handlePrint = async () => {
    setIsPrinting(true);
    try {
      const config = hardwareService.getConfig();
      if (config.enableReceiptPrinter) {
        // Try hardware printing
        const receiptData = {
          invoiceNumber: receipt.invoice_number,
          date: new Date(receipt.sale_date).toLocaleDateString() + ' ' + new Date(receipt.sale_date).toLocaleTimeString(),
          customer: receipt.customer?.name,
          items: receipt.saleItems.map(item => ({
            name: item.product.name,
            quantity: item.quantity,
            unitPrice: item.unit_price,
            totalPrice: item.total_price,
          })),
          subtotal: receipt.subtotal,
          tax: receipt.tax_amount,
          discount: receipt.discount_amount,
          total: receipt.total_amount,
          notes: receipt.notes,
        };

        const success = await hardwareService.printReceipt(receiptData);
        if (success) {
          console.log('Receipt printed successfully via hardware');
        } else {
          console.log('Hardware printing failed, falling back to browser print');
        }
      } else {
        // Fallback to browser print
        window.print();
      }
    } catch (error) {
      console.error('Printing failed:', error);
      // Fallback to browser print
      window.print();
    } finally {
      setIsPrinting(false);
    }
  };

  const handleNewSale = () => {
    onNewSale();
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
        <div className="p-6">
          {/* Receipt Header */}
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Receipt</h2>
            <p className="text-gray-600">Invoice #{receipt.invoice_number}</p>
            <p className="text-sm text-gray-500">
              {new Date(receipt.sale_date).toLocaleDateString()} {new Date(receipt.sale_date).toLocaleTimeString()}
            </p>
          </div>

          {/* Customer Info */}
          {receipt.customer && (
            <div className="mb-4 text-center">
              <p className="text-sm text-gray-600">Customer: {receipt.customer.name}</p>
            </div>
          )}

          {/* Items */}
          <div className="mb-4">
            <div className="border-b border-gray-200 pb-2 mb-2">
              <div className="grid grid-cols-4 gap-2 text-sm font-medium text-gray-700">
                <span>Item</span>
                <span className="text-center">Qty</span>
                <span className="text-right">Price</span>
                <span className="text-right">Total</span>
              </div>
            </div>
            <div className="space-y-2">
              {receipt.saleItems.map((item, index) => (
                <div key={index} className="grid grid-cols-4 gap-2 text-sm">
                  <span className="truncate">{item.product.name}</span>
                  <span className="text-center">{item.quantity}</span>
                  <span className="text-right">${item.unit_price.toFixed(2)}</span>
                  <span className="text-right font-medium">${item.total_price.toFixed(2)}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Totals */}
          <div className="border-t border-gray-200 pt-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span>Subtotal:</span>
              <span>${receipt.subtotal.toFixed(2)}</span>
            </div>
            {receipt.tax_amount > 0 && (
              <div className="flex justify-between text-sm">
                <span>Tax:</span>
                <span>${receipt.tax_amount.toFixed(2)}</span>
              </div>
            )}
            {receipt.discount_amount > 0 && (
              <div className="flex justify-between text-sm">
                <span>Discount:</span>
                <span className="text-green-600">-${receipt.discount_amount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between font-bold text-lg border-t pt-2">
              <span>Total:</span>
              <span>${receipt.total_amount.toFixed(2)}</span>
            </div>
          </div>

          {/* Notes */}
          {receipt.notes && (
            <div className="mt-4 p-3 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600">
                <strong>Notes:</strong> {receipt.notes}
              </p>
            </div>
          )}

          {/* Footer */}
          <div className="mt-6 text-center text-sm text-gray-500">
            <p>Thank you for your business!</p>
          </div>

          {/* Action Buttons */}
          <div className="mt-6 flex space-x-3">
            <button
              onClick={handlePrint}
              disabled={isPrinting}
              className="flex-1 bg-gray-500 text-white py-2 px-4 rounded-lg hover:bg-gray-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isPrinting ? 'Printing...' : printerConnected ? 'Print Receipt' : 'Print Receipt (Browser)'}
            </button>
            <button
              onClick={handleNewSale}
              className="flex-1 bg-blue-500 text-white py-2 px-4 rounded-lg hover:bg-blue-600 transition-colors"
            >
              New Sale
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReceiptModal;