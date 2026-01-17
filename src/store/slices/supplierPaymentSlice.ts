import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import axios from 'axios';

interface SupplierPayment {
  id: number;
  supplier_id: number;
  purchase_order_id?: number;
  payment_date: string;
  amount: number;
  payment_method: string;
  reference_number?: string;
  notes?: string;
  supplier?: {
    id: number;
    name: string;
  };
  purchaseOrder?: {
    id: number;
  };
  creator?: {
    id: number;
    name: string;
  };
  created_at: string;
  updated_at: string;
}

interface SupplierPaymentState {
  supplierPayments: SupplierPayment[];
  loading: boolean;
  error: string | null;
}

const initialState: SupplierPaymentState = {
  supplierPayments: [],
  loading: false,
  error: null,
};

export const fetchSupplierPayments = createAsyncThunk(
  'supplierPayments/fetchSupplierPayments',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get('http://localhost:8000/api/supplier-payments');
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch supplier payments');
    }
  }
);

export const createSupplierPayment = createAsyncThunk(
  'supplierPayments/createSupplierPayment',
  async (paymentData: Omit<SupplierPayment, 'id' | 'created_at' | 'updated_at' | 'supplier' | 'purchaseOrder' | 'creator'>, { rejectWithValue }) => {
    try {
      const response = await axios.post('http://localhost:8000/api/supplier-payments', paymentData);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create supplier payment');
    }
  }
);

export const updateSupplierPayment = createAsyncThunk(
  'supplierPayments/updateSupplierPayment',
  async ({ id, data }: { id: number; data: Partial<SupplierPayment> }, { rejectWithValue }) => {
    try {
      const response = await axios.put(`http://localhost:8000/api/supplier-payments/${id}`, data);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update supplier payment');
    }
  }
);

export const deleteSupplierPayment = createAsyncThunk(
  'supplierPayments/deleteSupplierPayment',
  async (id: number, { rejectWithValue }) => {
    try {
      await axios.delete(`http://localhost:8000/api/supplier-payments/${id}`);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete supplier payment');
    }
  }
);

const supplierPaymentSlice = createSlice({
  name: 'supplierPayments',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSupplierPayments.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSupplierPayments.fulfilled, (state, action: PayloadAction<SupplierPayment[]>) => {
        state.loading = false;
        state.supplierPayments = action.payload;
      })
      .addCase(fetchSupplierPayments.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(createSupplierPayment.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createSupplierPayment.fulfilled, (state, action: PayloadAction<SupplierPayment>) => {
        state.loading = false;
        state.supplierPayments.push(action.payload);
      })
      .addCase(createSupplierPayment.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(updateSupplierPayment.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateSupplierPayment.fulfilled, (state, action: PayloadAction<SupplierPayment>) => {
        state.loading = false;
        const index = state.supplierPayments.findIndex(sp => sp.id === action.payload.id);
        if (index !== -1) {
          state.supplierPayments[index] = action.payload;
        }
      })
      .addCase(updateSupplierPayment.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(deleteSupplierPayment.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteSupplierPayment.fulfilled, (state, action: PayloadAction<number>) => {
        state.loading = false;
        state.supplierPayments = state.supplierPayments.filter(sp => sp.id !== action.payload);
      })
      .addCase(deleteSupplierPayment.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError } = supplierPaymentSlice.actions;
export default supplierPaymentSlice.reducer;