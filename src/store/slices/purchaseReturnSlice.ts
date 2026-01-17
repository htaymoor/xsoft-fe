import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import axios from 'axios';

interface PurchaseReturnItem {
  id: number;
  product_id: number;
  quantity_returned: number;
  unit_price: number;
  total_price: number;
  reason?: string;
  product?: {
    id: number;
    name: string;
  };
}

interface PurchaseReturn {
  id: number;
  purchase_order_id: number;
  return_date: string;
  reason?: string;
  total_return_amount: number;
  status: 'pending' | 'processed';
  purchaseOrder?: {
    id: number;
    supplier?: {
      id: number;
      name: string;
    };
  };
  purchaseReturnItems?: PurchaseReturnItem[];
  creator?: {
    id: number;
    name: string;
  };
  created_at: string;
  updated_at: string;
}

interface PurchaseReturnState {
  purchaseReturns: PurchaseReturn[];
  loading: boolean;
  error: string | null;
}

const initialState: PurchaseReturnState = {
  purchaseReturns: [],
  loading: false,
  error: null,
};

export const fetchPurchaseReturns = createAsyncThunk(
  'purchaseReturns/fetchPurchaseReturns',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get('http://localhost:8000/api/purchase-returns');
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch purchase returns');
    }
  }
);

export const createPurchaseReturn = createAsyncThunk(
  'purchaseReturns/createPurchaseReturn',
  async (returnData: Omit<PurchaseReturn, 'id' | 'created_at' | 'updated_at' | 'purchaseOrder' | 'purchaseReturnItems' | 'creator' | 'total_return_amount' | 'status'> & { items: Array<{ product_id: number; quantity_returned: number; unit_price: number; reason?: string }> }, { rejectWithValue }) => {
    try {
      const response = await axios.post('http://localhost:8000/api/purchase-returns', returnData);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create purchase return');
    }
  }
);

export const updatePurchaseReturn = createAsyncThunk(
  'purchaseReturns/updatePurchaseReturn',
  async ({ id, data }: { id: number; data: Partial<PurchaseReturn> }, { rejectWithValue }) => {
    try {
      const response = await axios.put(`http://localhost:8000/api/purchase-returns/${id}`, data);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update purchase return');
    }
  }
);

export const deletePurchaseReturn = createAsyncThunk(
  'purchaseReturns/deletePurchaseReturn',
  async (id: number, { rejectWithValue }) => {
    try {
      await axios.delete(`http://localhost:8000/api/purchase-returns/${id}`);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete purchase return');
    }
  }
);

const purchaseReturnSlice = createSlice({
  name: 'purchaseReturns',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchPurchaseReturns.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPurchaseReturns.fulfilled, (state, action: PayloadAction<PurchaseReturn[]>) => {
        state.loading = false;
        state.purchaseReturns = action.payload;
      })
      .addCase(fetchPurchaseReturns.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(createPurchaseReturn.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createPurchaseReturn.fulfilled, (state, action: PayloadAction<PurchaseReturn>) => {
        state.loading = false;
        state.purchaseReturns.push(action.payload);
      })
      .addCase(createPurchaseReturn.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(updatePurchaseReturn.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updatePurchaseReturn.fulfilled, (state, action: PayloadAction<PurchaseReturn>) => {
        state.loading = false;
        const index = state.purchaseReturns.findIndex(pr => pr.id === action.payload.id);
        if (index !== -1) {
          state.purchaseReturns[index] = action.payload;
        }
      })
      .addCase(updatePurchaseReturn.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(deletePurchaseReturn.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deletePurchaseReturn.fulfilled, (state, action: PayloadAction<number>) => {
        state.loading = false;
        state.purchaseReturns = state.purchaseReturns.filter(pr => pr.id !== action.payload);
      })
      .addCase(deletePurchaseReturn.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError } = purchaseReturnSlice.actions;
export default purchaseReturnSlice.reducer;