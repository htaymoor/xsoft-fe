import React, { useEffect, useState, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState, AppDispatch } from '../store';
import { BrowserMultiFormatReader } from '@zxing/library';
import { onlineStatus, type ConnectionStatus } from '../utils/onlineStatus';
import hardwareService from '../services/HardwareService';
import {
  searchProducts,
  addToCart,
  getCart,
  updateCartItem,
  removeCartItem,
  holdOrder,
  getHeldOrders,
  resumeOrder,
  openPaymentModal,
  closePaymentModal,
  clearCart,
  setSearchQuery,
  setSelectedCategory,
  clearError,
  setOnlineStatus,
  syncPendingSales,
  loadPendingSalesCount,
  performIncrementalSync,
  setSyncErrors,
  validateOfflineData,
  setDataIntegrityIssues,
} from '../store/slices/posSlice';
import { fetchCategories } from '../store/slices/categorySlice';
import ProductGrid from '../components/POS/ProductGrid';
import CartSidebar from '../components/POS/CartSidebar';
import PaymentModal from '../components/POS/PaymentModal';
import ReceiptModal from '../components/POS/ReceiptModal';
import CustomerDisplay from '../components/POS/CustomerDisplay';
import HeldOrdersModal from '../components/POS/HeldOrdersModal';
import customerDisplayService from '../services/CustomerDisplayService';

const POS: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const {
    products,
    cart,
    cartId,
    searchQuery,
    selectedCategory,
    loading,
    error,
    paymentModal,
    processingPayment,
    receipt,
    showReceipt,
    heldOrders,
    isOnline,
    syncing,
    pendingSalesCount,
    dataCached,
    lastSyncTimestamp,
    syncErrors,
    dataIntegrityValid,
    dataIntegrityIssues,
  } = useSelector((state: RootState) => state.pos);
  const { categories } = useSelector((state: RootState) => state.categories);

  const [showHeldOrders, setShowHeldOrders] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [customerDisplayEnabled, setCustomerDisplayEnabled] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const codeReader = useRef(new BrowserMultiFormatReader());

  useEffect(() => {
    dispatch(fetchCategories());
    dispatch(searchProducts({}));
    dispatch(getHeldOrders());
  }, [dispatch]);

  useEffect(() => {
    if (cartId) {
      dispatch(getCart(cartId));
    }
  }, [dispatch, cartId]);

  useEffect(() => {
    if (customerDisplayEnabled) {
      customerDisplayService.updateCart(cart);
    }
  }, [cart, customerDisplayEnabled]);

  useEffect(() => {
    if (customerDisplayEnabled) {
      if (showReceipt && receipt) {
        customerDisplayService.updatePaymentInfo({
          amount: receipt.total_amount,
          method: 'completed',
          status: 'completed'
        });
      } else if (paymentModal) {
        customerDisplayService.updatePaymentInfo({
          amount: cart?.total_amount || 0,
          method: 'pending',
          status: processingPayment ? 'processing' : 'pending'
        });
      }
    }
  }, [paymentModal, processingPayment, cart, customerDisplayEnabled, showReceipt, receipt]);

  // Auto-print receipt when shown
  useEffect(() => {
    if (showReceipt && receipt) {
      const autoPrint = async () => {
        try {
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

          await hardwareService.autoPrintReceipt(receiptData);
        } catch (error) {
          console.error('Auto-print failed:', error);
        }
      };

      autoPrint();
    }
  }, [showReceipt, receipt]);

  useEffect(() => {
    // Subscribe to online status changes
    const unsubscribe = onlineStatus.subscribe((status: ConnectionStatus) => {
      dispatch(setOnlineStatus(status.isOnline));
      if (status.isOnline && pendingSalesCount > 0) {
        // Auto-sync when coming back online
        dispatch(syncPendingSales());
      }
    });

    // Load pending sales count on mount
    dispatch(loadPendingSalesCount());

    return unsubscribe;
  }, [dispatch, pendingSalesCount]);

  useEffect(() => {
    // Initialize hardware service
    hardwareService.setBarcodeCallbacks({
      onScan: (barcode: string) => {
        handleSearch(barcode);
      },
      onError: (error: string) => {
        console.error('Barcode scan error:', error);
      },
    });

    // Start barcode listening if enabled
    const config = hardwareService.getConfig();
    if (config.enableBarcodeScanner) {
      hardwareService.startBarcodeListening();
    }

    // Cleanup on unmount
    return () => {
      hardwareService.stopBarcodeListening();
    };
  }, []);

  const handleSearch = (query: string) => {
    dispatch(setSearchQuery(query));
    dispatch(searchProducts({ query, categoryId: selectedCategory || undefined }));
  };

  const handleCategorySelect = (categoryId: number | null) => {
    dispatch(setSelectedCategory(categoryId));
    dispatch(searchProducts({ query: searchQuery, categoryId: categoryId || undefined }));
  };

  const handleAddToCart = (productId: number, quantity: number = 1) => {
    dispatch(addToCart({ productId, quantity, cartId: cartId || undefined }));
  };

  const handleUpdateCartItem = (itemId: number, quantity: number) => {
    dispatch(updateCartItem({ itemId, quantity }));
  };

  const handleRemoveCartItem = (itemId: number) => {
    dispatch(removeCartItem(itemId));
  };

  const handleHoldOrder = (note?: string) => {
    if (cartId) {
      dispatch(holdOrder({ cartId, note }));
      dispatch(getHeldOrders());
    }
  };

  const handleResumeOrder = (holdId: string) => {
    dispatch(resumeOrder(holdId));
    setShowHeldOrders(false);
    dispatch(getHeldOrders());
  };

  const handleNewSale = () => {
    dispatch(clearCart());
    dispatch(closePaymentModal());
  };

  const handleClearError = () => {
    dispatch(clearError());
  };

  const handleToggleCustomerDisplay = () => {
    if (customerDisplayEnabled) {
      customerDisplayService.disable();
      setCustomerDisplayEnabled(false);
    } else {
      customerDisplayService.enable();
      setCustomerDisplayEnabled(true);
    }
  };

  const startScanning = async () => {
    setIsScanning(true);
    try {
      const result = await codeReader.current.decodeOnceFromVideoDevice(undefined, videoRef.current!);
      if (result) {
        handleSearch(result.getText());
        setIsScanning(false);
      }
    } catch (error) {
      console.error('Scanning failed:', error);
      setIsScanning(false);
    }
  };

  const stopScanning = () => {
    codeReader.current.reset();
    setIsScanning(false);
  };

  return (
    <div className="h-screen flex bg-gray-100">
      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="bg-white shadow-sm border-b px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <h1 className="text-2xl font-bold text-gray-900">Point of Sale</h1>
              <div className="flex items-center space-x-2">
                <div className={`flex items-center space-x-2 px-3 py-1 rounded-full text-sm font-medium ${
                  isOnline ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                }`}>
                  <div className={`w-2 h-2 rounded-full ${isOnline ? 'bg-green-500' : 'bg-red-500'}`}></div>
                  <span>{isOnline ? 'Online' : 'Offline'}</span>
                  {isOnline && dataCached && (
                    <span className="text-xs bg-green-200 text-green-700 px-2 py-0.5 rounded">Cached</span>
                  )}
                </div>
                {pendingSalesCount > 0 && (
                  <div className="flex items-center space-x-2 px-3 py-1 bg-orange-100 text-orange-800 rounded-full text-sm font-medium">
                    <span>Pending: {pendingSalesCount}</span>
                    {syncing && <div className="animate-spin w-4 h-4 border-2 border-orange-500 border-t-transparent rounded-full"></div>}
                  </div>
                )}
                {!dataIntegrityValid && dataIntegrityIssues.length > 0 && (
                  <div className="flex items-center space-x-2 px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-sm font-medium">
                    <span>Data Issues: {dataIntegrityIssues.length}</span>
                  </div>
                )}
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={handleToggleCustomerDisplay}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  customerDisplayEnabled ? 'bg-green-500 text-white hover:bg-green-600' : 'bg-gray-500 text-white hover:bg-gray-600'
                }`}
              >
                {customerDisplayEnabled ? 'Disable' : 'Enable'} Customer Display
              </button>
              <button
                onClick={() => setShowHeldOrders(true)}
                className="px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-colors"
              >
                Held Orders ({heldOrders.length})
              </button>
              {isOnline && (
                <button
                  onClick={() => dispatch(performIncrementalSync())}
                  disabled={syncing}
                  className={`px-4 py-2 rounded-lg transition-colors flex items-center space-x-2 ${
                    syncing ? 'bg-gray-400 cursor-not-allowed' : 'bg-purple-500 hover:bg-purple-600 text-white'
                  }`}
                >
                  {syncing && <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full"></div>}
                  <span>Sync Data</span>
                </button>
              )}
              <button
                onClick={handleNewSale}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
              >
                New Sale
              </button>
            </div>
          </div>
        </div>

        {/* Search and Categories */}
        <div className="bg-white shadow-sm border-b px-6 py-4">
          <div className="flex items-center space-x-4">
            <div className="flex-1 flex items-center space-x-2">
              <input
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <button
                onClick={isScanning ? stopScanning : startScanning}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  isScanning ? 'bg-red-500 text-white hover:bg-red-600' : 'bg-green-500 text-white hover:bg-green-600'
                }`}
              >
                {isScanning ? 'Stop Scan' : 'Scan Barcode'}
              </button>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => handleCategorySelect(null)}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  selectedCategory === null
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                All Categories
              </button>
              {categories.map((category) => (
                <button
                  key={category.id}
                  onClick={() => handleCategorySelect(category.id)}
                  className={`px-4 py-2 rounded-lg transition-colors ${
                    selectedCategory === category.id
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  {category.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Barcode Scanner */}
        {isScanning && (
          <div className="bg-white shadow-sm border-b px-6 py-4">
            <div className="flex items-center justify-center">
              <video ref={videoRef} className="border border-gray-300 rounded-lg" width="300" height="200"></video>
            </div>
          </div>
        )}

        {/* Product Grid */}
        <div className="flex-1 overflow-hidden">
          <ProductGrid
            products={products}
            loading={loading}
            onAddToCart={handleAddToCart}
          />
        </div>
      </div>

      {/* Cart Sidebar */}
      <CartSidebar
        cart={cart}
        onUpdateItem={handleUpdateCartItem}
        onRemoveItem={handleRemoveCartItem}
        onHoldOrder={handleHoldOrder}
        onPayment={() => dispatch(openPaymentModal())}
      />

      {/* Modals */}
      {paymentModal && (
        <PaymentModal
          cart={cart}
          onClose={() => dispatch(closePaymentModal())}
        />
      )}

      {showReceipt && receipt && (
        <ReceiptModal
          receipt={receipt}
          onClose={() => dispatch(closePaymentModal())}
          onNewSale={handleNewSale}
        />
      )}

      {showHeldOrders && (
        <HeldOrdersModal
          heldOrders={heldOrders}
          onClose={() => setShowHeldOrders(false)}
          onResumeOrder={handleResumeOrder}
        />
      )}

      {/* Customer Display */}
      <CustomerDisplay cart={cart} />

      {/* Error Toast */}
      {error && (
        <div className="fixed bottom-4 right-4 bg-red-500 text-white px-6 py-3 rounded-lg shadow-lg z-50">
          <div className="flex items-center justify-between">
            <span>{error}</span>
            <button
              onClick={handleClearError}
              className="ml-4 text-red-200 hover:text-white"
            >
              ×
            </button>
          </div>
        </div>
      )}

      {/* Sync Errors */}
      {syncErrors.length > 0 && (
        <div className="fixed bottom-20 right-4 bg-yellow-500 text-white px-6 py-3 rounded-lg shadow-lg z-50 max-w-md">
          <div className="flex items-start justify-between">
            <div>
              <h4 className="font-semibold">Sync Errors</h4>
              <ul className="text-sm mt-1">
                {syncErrors.slice(0, 3).map((error, index) => (
                  <li key={index}>• {error}</li>
                ))}
                {syncErrors.length > 3 && <li>• ...and {syncErrors.length - 3} more</li>}
              </ul>
            </div>
            <button
              onClick={() => dispatch(setSyncErrors([]))}
              className="ml-4 text-yellow-200 hover:text-white"
            >
              ×
            </button>
          </div>
        </div>
      )}

      {/* Data Integrity Issues */}
      {!dataIntegrityValid && dataIntegrityIssues.length > 0 && (
        <div className="fixed bottom-4 left-4 bg-orange-500 text-white px-6 py-3 rounded-lg shadow-lg z-50 max-w-md">
          <div className="flex items-start justify-between">
            <div>
              <h4 className="font-semibold">Data Integrity Issues</h4>
              <ul className="text-sm mt-1">
                {dataIntegrityIssues.slice(0, 3).map((issue, index) => (
                  <li key={index}>• {issue}</li>
                ))}
                {dataIntegrityIssues.length > 3 && <li>• ...and {dataIntegrityIssues.length - 3} more</li>}
              </ul>
              <button
                onClick={() => dispatch(validateOfflineData())}
                className="mt-2 text-xs bg-orange-600 hover:bg-orange-700 px-3 py-1 rounded"
              >
                Re-validate
              </button>
            </div>
            <button
              onClick={() => dispatch(setDataIntegrityIssues([]))}
              className="ml-4 text-orange-200 hover:text-white"
            >
              ×
            </button>
          </div>
        </div>
      )}

      {/* Offline Mode Indicator */}
      {!isOnline && (
        <div className="fixed top-20 left-4 bg-blue-500 text-white px-4 py-2 rounded-lg shadow-lg z-50">
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
            <span className="text-sm font-medium">Offline Mode - Using Cached Data</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default POS;