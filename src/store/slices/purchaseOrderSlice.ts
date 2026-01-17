import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import axios from 'axios';

interface PurchaseOrderItem {
  id: number;
  product_id: number;
  quantity: number;
  unit_price: number;
  total: number;
  product?: {
    id: number;
    name: string;
  };
}

interface PurchaseOrder {
  id: number;
  supplier_id: number;
  order_date: string;
  expected_delivery_date?: string;
  total_amount: number;
  status: 'ordered' | 'received';
  notes?: string;
  supplier?: {
    id: number;
    name: string;
  };
  items?: PurchaseOrderItem[];
  created_at: string;
  updated_at: string;
}

interface PurchaseOrderState {
  purchaseOrders: PurchaseOrder[];
  loading: boolean;
  error: string | null;
}

const initialState: PurchaseOrderState = {
  purchaseOrders: [],
  loading: false,
  error: null,
};

export const fetchPurchaseOrders = createAsyncThunk(
  'purchaseOrders/fetchPurchaseOrders',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get('http://localhost:8000/api/purchase-orders');
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch purchase orders');
    }
  }
);

export const createPurchaseOrder = createAsyncThunk(
  'purchaseOrders/createPurchaseOrder',
  async (orderData: Omit<PurchaseOrder, 'id' | 'created_at' | 'updated_at' | 'supplier' | 'items' | 'total_amount' | 'status'> & { items: Array<{ product_id: number; quantity: number; unit_price: number }> }, { rejectWithValue }) => {
    try {
      const response = await axios.post('http://localhost:8000/api/purchase-orders', orderData);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create purchase order');
    }
  }
);

export const receivePurchaseOrder = createAsyncThunk(
  'purchaseOrders/receivePurchaseOrder',
  async (id: number, { rejectWithValue }) => {
    try {
      const response = await axios.patch(`http://localhost:8000/api/purchase-orders/${id}/receive`);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to receive purchase order');
    }
  }
);

const purchaseOrderSlice = createSlice({
  name: 'purchaseOrders',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchPurchaseOrders.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPurchaseOrders.fulfilled, (state, action: PayloadAction<PurchaseOrder[]>) => {
        state.loading = false;
        state.purchaseOrders = action.payload;
      })
      .addCase(fetchPurchaseOrders.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(createPurchaseOrder.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createPurchaseOrder.fulfilled, (state, action: PayloadAction<PurchaseOrder>) => {
        state.loading = false;
        state.purchaseOrders.push(action.payload);
      })
      .addCase(createPurchaseOrder.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(receivePurchaseOrder.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(receivePurchaseOrder.fulfilled, (state, action: PayloadAction<PurchaseOrder>) => {
        state.loading = false;
        const index = state.purchaseOrders.findIndex(po => po.id === action.payload.id);
        if (index !== -1) {
          state.purchaseOrders[index] = action.payload;
        }
      })
      .addCase(receivePurchaseOrder.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError } = purchaseOrderSlice.actions;
export default purchaseOrderSlice.reducer;