import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import axios from 'axios';

interface Category {
  id: number;
  name: string;
  description?: string;
}

interface Product {
  id: number;
  name: string;
  sku?: string;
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
};

// Async thunks
export const searchProducts = createAsyncThunk(
  'pos/searchProducts',
  async ({ query, categoryId }: { query?: string; categoryId?: number }, { rejectWithValue }) => {
    try {
      const params = new URLSearchParams();
      if (query) params.append('query', query);
      if (categoryId) params.append('category_id', categoryId.toString());
      const response = await axios.get(`http://localhost:8000/api/pos/products?${params}`);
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
  }, { rejectWithValue }) => {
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
} = posSlice.actions;

export default posSlice.reducer;