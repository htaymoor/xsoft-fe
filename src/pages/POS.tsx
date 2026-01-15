import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState, AppDispatch } from '../store';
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
} from '../store/slices/posSlice';
import { fetchCategories } from '../store/slices/categorySlice';
import ProductGrid from '../components/POS/ProductGrid';
import CartSidebar from '../components/POS/CartSidebar';
import PaymentModal from '../components/POS/PaymentModal';
import ReceiptModal from '../components/POS/ReceiptModal';
import CustomerDisplay from '../components/POS/CustomerDisplay';
import HeldOrdersModal from '../components/POS/HeldOrdersModal';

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
    receipt,
    showReceipt,
    heldOrders,
  } = useSelector((state: RootState) => state.pos);
  const { categories } = useSelector((state: RootState) => state.categories);

  const [showHeldOrders, setShowHeldOrders] = useState(false);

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

  return (
    <div className="h-screen flex bg-gray-100">
      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="bg-white shadow-sm border-b px-6 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-gray-900">Point of Sale</h1>
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setShowHeldOrders(true)}
                className="px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-colors"
              >
                Held Orders ({heldOrders.length})
              </button>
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
            <div className="flex-1">
              <input
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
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
    </div>
  );
};

export default POS;