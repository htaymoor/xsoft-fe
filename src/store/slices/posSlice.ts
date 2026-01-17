import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import axios from 'axios';
import { offlineStorage, type PendingSale } from '../../services/OfflineStorage';

interface Category {
  id: number;
  name: string;
  description?: string;
}

interface Product {
  id: number;
  name: string;
  sku?: string;
  barcode?: string;
  selling_price: number;
  stock_quantity: number;
  category?: Category;
}

interface CartItem {
  id: number;
  product_id: number;
  quantity: number;
  unit_price: number;
  total_price: number;
  product: Product;
}

interface Customer {
  id: number;
  name: string;
  email?: string;
  phone?: string;
}

interface Cart {
  id: number;
  cart_id: string;
  customer?: Customer;
  items: CartItem[];
  subtotal: number;
  tax_amount: number;
  vat_amount: number;
  discount_amount: number;
  total_amount: number;
}

interface HeldOrder {
  id: number;
  hold_id: string;
  customer?: Customer;
  cart_data: Cart;
  note?: string;
  created_at: string;
}

interface Sale {
  id: number;
  invoice_number: string;
  sale_date: string;
  customer?: Customer;
  saleItems: Array<{
    product: Product;
    quantity: number;
    unit_price: number;
    total_price: number;
  }>;
  subtotal: number;
  tax_amount: number;
  discount_amount: number;
  total_amount: number;
  notes?: string;
}

interface PosState {
    // Product search
    products: Product[];
    categories: Category[];
    searchQuery: string;
    selectedCategory: number | null;
    loading: boolean;
    error: string | null;

    // Cart
    cart: Cart | null;
    cartId: string | null;

    // Held orders
    heldOrders: HeldOrder[];

    // Payment
    paymentModal: boolean;
    processingPayment: boolean;

    // Receipt
    receipt: Sale | null;
    showReceipt: boolean;

    // Offline functionality
    isOnline: boolean;
    syncing: boolean;
    pendingSalesCount: number;

    // Data caching and sync
    dataCached: boolean;
    lastSyncTimestamp: number;
    syncErrors: string[];
    dataIntegrityValid: boolean;
    dataIntegrityIssues: string[];
}

const initialState: PosState = {
  products: [],
  categories: [],
  searchQuery: '',
  selectedCategory: null,
  loading: false,
  error: null,
  cart: null,
  cartId: null,
  heldOrders: [],
  paymentModal: false,
  processingPayment: false,
  receipt: null,
  showReceipt: false,
  isOnline: navigator.onLine,
  syncing: false,
  pendingSalesCount: 0,
  dataCached: false,
  lastSyncTimestamp: 0,
  syncErrors: [],
  dataIntegrityValid: true,
  dataIntegrityIssues: [],
};

// Async thunks
export const searchProducts = createAsyncThunk(
  'pos/searchProducts',
  async ({ query, categoryId }: { query?: string; categoryId?: number }, { rejectWithValue, getState }) => {
    const state = getState() as { pos: PosState };
    const isOnline = state.pos.isOnline;

    // Try to get cached data first
    try {
      const cachedProducts = await offlineStorage.getCachedProducts(query, categoryId);
      if (cachedProducts.length > 0) {
        // Return cached data immediately
        return cachedProducts;
      }
    } catch (error) {
      console.warn('Failed to get cached products:', error);
    }

    // If offline or no cached data, try online request
    if (!isOnline) {
      return rejectWithValue('Offline: No cached products available');
    }

    try {
      const params = new URLSearchParams();
      if (query) params.append('query', query);
      if (categoryId) params.append('category_id', categoryId.toString());
      const response = await axios.get(`http://localhost:8000/api/pos/products?${params}`);

      // Cache the products for offline use
      const cachedProducts = response.data.map((p: any) => ({
        ...p,
        lastUpdated: Date.now(),
        version: 1,
      }));
      await offlineStorage.cacheProducts(cachedProducts);

      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to search products');
    }
  }
);

export const addToCart = createAsyncThunk(
  'pos/addToCart',
  async ({ productId, quantity, cartId }: { productId: number; quantity: number; cartId?: string }, { rejectWithValue }) => {
    try {
      const response = await axios.post('http://localhost:8000/api/pos/cart/add', {
        product_id: productId,
        quantity,
        cart_id: cartId,
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to add to cart');
    }
  }
);

export const getCart = createAsyncThunk(
  'pos/getCart',
  async (cartId: string, { rejectWithValue }) => {
    try {
      const response = await axios.get(`http://localhost:8000/api/pos/cart/${cartId}`);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to get cart');
    }
  }
);

export const updateCartItem = createAsyncThunk(
  'pos/updateCartItem',
  async ({ itemId, quantity }: { itemId: number; quantity: number }, { rejectWithValue }) => {
    try {
      const response = await axios.put(`http://localhost:8000/api/pos/cart/item/${itemId}`, {
        quantity,
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update cart item');
    }
  }
);

export const removeCartItem = createAsyncThunk(
  'pos/removeCartItem',
  async (itemId: number, { rejectWithValue }) => {
    try {
      const response = await axios.delete(`http://localhost:8000/api/pos/cart/item/${itemId}`);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to remove cart item');
    }
  }
);

export const holdOrder = createAsyncThunk(
  'pos/holdOrder',
  async ({ cartId, note }: { cartId: string; note?: string }, { rejectWithValue }) => {
    try {
      const response = await axios.post('http://localhost:8000/api/pos/hold', {
        cart_id: cartId,
        note,
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to hold order');
    }
  }
);

export const getHeldOrders = createAsyncThunk(
  'pos/getHeldOrders',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get('http://localhost:8000/api/pos/held');
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to get held orders');
    }
  }
);

export const resumeOrder = createAsyncThunk(
  'pos/resumeOrder',
  async (holdId: string, { rejectWithValue }) => {
    try {
      const response = await axios.post(`http://localhost:8000/api/pos/resume/${holdId}`);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to resume order');
    }
  }
);

export const processPayment = createAsyncThunk(
  'pos/processPayment',
  async (paymentData: {
    cart_id: string;
    customer_id?: number;
    coupon_code?: string;
    payment_method: string;
    amount_paid: number;
    tax_amount?: number;
    discount_amount?: number;
    notes?: string;
  }, { rejectWithValue, getState }) => {
    const state = getState() as { pos: PosState };
    const isOnline = state.pos.isOnline;

    if (!isOnline) {
      // Store sale offline
      const pendingSale: PendingSale = {
        id: `offline-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        paymentData,
        cartData: state.pos.cart,
        timestamp: Date.now(),
        synced: false,
        syncAttempts: 0,
      };

      try {
        await offlineStorage.storePendingSale(pendingSale);
        // Return a mock sale object for offline receipt
        return {
          id: pendingSale.id,
          invoice_number: `OFFLINE-${Date.now()}`,
          sale_date: new Date().toISOString(),
          customer: state.pos.cart?.customer,
          subtotal: state.pos.cart?.subtotal || 0,
          tax_amount: paymentData.tax_amount || 0,
          discount_amount: paymentData.discount_amount || 0,
          total_amount: paymentData.amount_paid,
          notes: paymentData.notes,
          saleItems: state.pos.cart?.items.map(item => ({
            product: item.product,
            quantity: item.quantity,
            unit_price: item.unit_price,
            total_price: item.total_price,
          })) || [],
        };
      } catch (error) {
        return rejectWithValue('Failed to store offline sale');
      }
    }

    try {
      const response = await axios.post('http://localhost:8000/api/pos/payment', paymentData);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to process payment');
    }
  }
);

export const generateReceipt = createAsyncThunk(
  'pos/generateReceipt',
  async (saleId: number, { rejectWithValue }) => {
    try {
      const response = await axios.get(`http://localhost:8000/api/pos/receipt/${saleId}`);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to generate receipt');
    }
  }
);

export const syncPendingSales = createAsyncThunk(
  'pos/syncPendingSales',
  async (_, { rejectWithValue, dispatch }) => {
    try {
      const pendingSales = await offlineStorage.getPendingSales();
      let syncedCount = 0;

      for (const sale of pendingSales) {
        try {
          const response = await axios.post('http://localhost:8000/api/pos/sync', {
            paymentData: sale.paymentData,
            cartData: sale.cartData,
            timestamp: sale.timestamp,
          });

          if (response.status === 200) {
            await offlineStorage.markSaleAsSynced(sale.id);
            syncedCount++;
          }
        } catch (error) {
          console.error(`Failed to sync sale ${sale.id}:`, error);
          // Continue with other sales even if one fails
        }
      }

      // Clean up synced sales
      await offlineStorage.removeSyncedSales();

      // Update pending count
      const remainingSales = await offlineStorage.getPendingSales();
      dispatch(setPendingSalesCount(remainingSales.length));

      return { synced: syncedCount };
    } catch (error: any) {
      return rejectWithValue('Failed to sync pending sales');
    }
  }
);

export const loadPendingSalesCount = createAsyncThunk(
  'pos/loadPendingSalesCount',
  async (_, { dispatch }) => {
    try {
      const pendingSales = await offlineStorage.getPendingSales();
      dispatch(setPendingSalesCount(pendingSales.length));
    } catch (error) {
      console.error('Failed to load pending sales count:', error);
    }
  }
);

export const cacheInitialData = createAsyncThunk(
  'pos/cacheInitialData',
  async (_, { rejectWithValue, getState }) => {
    const state = getState() as { pos: PosState };

    if (!state.pos.isOnline) {
      return rejectWithValue('Cannot cache data while offline');
    }

    try {
      // Cache categories
      const categoriesResponse = await axios.get('http://localhost:8000/api/categories');
      const cachedCategories = categoriesResponse.data.map((c: any) => ({
        ...c,
        lastUpdated: Date.now(),
        version: 1,
      }));
      await offlineStorage.cacheCategories(cachedCategories);

      // Cache products
      const productsResponse = await axios.get('http://localhost:8000/api/products');
      const cachedProducts = productsResponse.data.map((p: any) => ({
        ...p,
        lastUpdated: Date.now(),
        version: 1,
      }));
      await offlineStorage.cacheProducts(cachedProducts);

      // Cache customers
      const customersResponse = await axios.get('http://localhost:8000/api/customers');
      const cachedCustomers = customersResponse.data.map((c: any) => ({
        ...c,
        lastUpdated: Date.now(),
        version: 1,
      }));
      await offlineStorage.cacheCustomers(cachedCustomers);

      return {
        categoriesCount: cachedCategories.length,
        productsCount: cachedProducts.length,
        customersCount: cachedCustomers.length,
      };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to cache initial data');
    }
  }
);

export const performFullSync = createAsyncThunk(
  'pos/performFullSync',
  async (_, { rejectWithValue, getState }) => {
    const state = getState() as { pos: PosState };

    if (!state.pos.isOnline) {
      return rejectWithValue('Cannot sync while offline');
    }

    try {
      const result = await offlineStorage.performFullSync('http://localhost:8000', ''); // TODO: Get auth token from state
      return result;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to perform full sync');
    }
  }
);

export const performIncrementalSync = createAsyncThunk(
  'pos/performIncrementalSync',
  async (_, { rejectWithValue, getState }) => {
    const state = getState() as { pos: PosState };

    if (!state.pos.isOnline) {
      return rejectWithValue('Cannot sync while offline');
    }

    try {
      const result = await offlineStorage.performIncrementalSync('http://localhost:8000', ''); // TODO: Get auth token from state
      return result;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to perform incremental sync');
    }
  }
);

export const validateOfflineData = createAsyncThunk(
  'pos/validateOfflineData',
  async (_, { rejectWithValue }) => {
    try {
      const result = await offlineStorage.validateDataIntegrity();
      return result;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to validate offline data');
    }
  }
);

const posSlice = createSlice({
  name: 'pos',
  initialState,
  reducers: {
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
    },
    setSelectedCategory: (state, action: PayloadAction<number | null>) => {
      state.selectedCategory = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
    openPaymentModal: (state) => {
      state.paymentModal = true;
    },
    closePaymentModal: (state) => {
      state.paymentModal = false;
    },
    showReceipt: (state, action: PayloadAction<Sale>) => {
      state.receipt = action.payload;
      state.showReceipt = true;
      state.paymentModal = false;
    },
    closeReceipt: (state) => {
      state.showReceipt = false;
      state.receipt = null;
    },
    clearCart: (state) => {
      state.cart = null;
      state.cartId = null;
    },
    setCartId: (state, action: PayloadAction<string>) => {
      state.cartId = action.payload;
    },
    setOnlineStatus: (state, action: PayloadAction<boolean>) => {
      state.isOnline = action.payload;
    },
    setSyncing: (state, action: PayloadAction<boolean>) => {
      state.syncing = action.payload;
    },
    setPendingSalesCount: (state, action: PayloadAction<number>) => {
      state.pendingSalesCount = action.payload;
    },
    setDataCached: (state, action: PayloadAction<boolean>) => {
      state.dataCached = action.payload;
    },
    setLastSyncTimestamp: (state, action: PayloadAction<number>) => {
      state.lastSyncTimestamp = action.payload;
    },
    setSyncErrors: (state, action: PayloadAction<string[]>) => {
      state.syncErrors = action.payload;
    },
    setDataIntegrityValid: (state, action: PayloadAction<boolean>) => {
      state.dataIntegrityValid = action.payload;
    },
    setDataIntegrityIssues: (state, action: PayloadAction<string[]>) => {
      state.dataIntegrityIssues = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      // Search products
      .addCase(searchProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(searchProducts.fulfilled, (state, action: PayloadAction<Product[]>) => {
        state.loading = false;
        state.products = action.payload;
      })
      .addCase(searchProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // Add to cart
      .addCase(addToCart.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addToCart.fulfilled, (state, action: PayloadAction<{ cart_id: string; cart: Cart }>) => {
        state.loading = false;
        state.cartId = action.payload.cart_id;
        state.cart = action.payload.cart;
      })
      .addCase(addToCart.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // Get cart
      .addCase(getCart.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getCart.fulfilled, (state, action: PayloadAction<Cart>) => {
        state.loading = false;
        state.cart = action.payload;
      })
      .addCase(getCart.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // Update cart item
      .addCase(updateCartItem.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateCartItem.fulfilled, (state, action: PayloadAction<Cart>) => {
        state.loading = false;
        state.cart = action.payload;
      })
      .addCase(updateCartItem.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // Remove cart item
      .addCase(removeCartItem.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(removeCartItem.fulfilled, (state, action: PayloadAction<Cart>) => {
        state.loading = false;
        state.cart = action.payload;
      })
      .addCase(removeCartItem.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // Hold order
      .addCase(holdOrder.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(holdOrder.fulfilled, (state) => {
        state.loading = false;
        state.cart = null;
        state.cartId = null;
      })
      .addCase(holdOrder.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // Get held orders
      .addCase(getHeldOrders.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getHeldOrders.fulfilled, (state, action: PayloadAction<HeldOrder[]>) => {
        state.loading = false;
        state.heldOrders = action.payload;
      })
      .addCase(getHeldOrders.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // Resume order
      .addCase(resumeOrder.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(resumeOrder.fulfilled, (state, action: PayloadAction<{ cart_id: string; cart: Cart }>) => {
        state.loading = false;
        state.cartId = action.payload.cart_id;
        state.cart = action.payload.cart;
      })
      .addCase(resumeOrder.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // Process payment
      .addCase(processPayment.pending, (state) => {
        state.processingPayment = true;
        state.error = null;
      })
      .addCase(processPayment.fulfilled, (state, action: PayloadAction<Sale>) => {
        state.processingPayment = false;
        state.receipt = action.payload;
        state.showReceipt = true;
        state.paymentModal = false;
        state.cart = null;
        state.cartId = null;
      })
      .addCase(processPayment.rejected, (state, action) => {
        state.processingPayment = false;
        state.error = action.payload as string;
      })

      // Generate receipt
      .addCase(generateReceipt.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(generateReceipt.fulfilled, (state, action: PayloadAction<Sale>) => {
        state.loading = false;
        state.receipt = action.payload;
        state.showReceipt = true;
      })
      .addCase(generateReceipt.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // Sync pending sales
      .addCase(syncPendingSales.pending, (state) => {
        state.syncing = true;
        state.error = null;
      })
      .addCase(syncPendingSales.fulfilled, (state) => {
        state.syncing = false;
      })
      .addCase(syncPendingSales.rejected, (state, action) => {
        state.syncing = false;
        state.error = action.payload as string;
      })

      // Cache initial data
      .addCase(cacheInitialData.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(cacheInitialData.fulfilled, (state, action) => {
        state.loading = false;
        state.dataCached = true;
        state.lastSyncTimestamp = Date.now();
      })
      .addCase(cacheInitialData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // Full sync
      .addCase(performFullSync.pending, (state) => {
        state.syncing = true;
        state.error = null;
        state.syncErrors = [];
      })
      .addCase(performFullSync.fulfilled, (state, action) => {
        state.syncing = false;
        state.lastSyncTimestamp = Date.now();
        state.syncErrors = action.payload.errors;
        if (action.payload.success) {
          state.dataCached = true;
        }
      })
      .addCase(performFullSync.rejected, (state, action) => {
        state.syncing = false;
        state.error = action.payload as string;
      })

      // Incremental sync
      .addCase(performIncrementalSync.pending, (state) => {
        state.syncing = true;
        state.error = null;
      })
      .addCase(performIncrementalSync.fulfilled, (state, action) => {
        state.syncing = false;
        state.lastSyncTimestamp = Date.now();
        state.syncErrors = action.payload.errors;
      })
      .addCase(performIncrementalSync.rejected, (state, action) => {
        state.syncing = false;
        state.error = action.payload as string;
      })

      // Validate offline data
      .addCase(validateOfflineData.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(validateOfflineData.fulfilled, (state, action) => {
        state.loading = false;
        state.dataIntegrityValid = action.payload.valid;
        state.dataIntegrityIssues = action.payload.issues;
      })
      .addCase(validateOfflineData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const {
  setSearchQuery,
  setSelectedCategory,
  clearError,
  openPaymentModal,
  closePaymentModal,
  showReceipt,
  closeReceipt,
  clearCart,
  setCartId,
  setOnlineStatus,
  setSyncing,
  setPendingSalesCount,
  setDataCached,
  setLastSyncTimestamp,
  setSyncErrors,
  setDataIntegrityValid,
  setDataIntegrityIssues,
} = posSlice.actions;

export default posSlice.reducer;