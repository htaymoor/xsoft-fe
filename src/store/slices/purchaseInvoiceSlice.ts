import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import axios from 'axios';

interface PurchaseInvoiceItem {
  id: number;
  product_id: number;
  quantity: number;
  unit_price: number;
  total_price: number;
  vat_amount: number;
  product?: {
    id: number;
    name: string;
  };
}

interface PurchaseInvoice {
  id: number;
  supplier_id: number;
  purchase_order_id?: number;
  invoice_number: string;
  invoice_date: string;
  due_date?: string;
  subtotal: number;
  tax_amount: number;
  vat_amount: number;
  discount_amount: number;
  total_amount: number;
  notes?: string;
  supplier?: {
    id: number;
    name: string;
  };
  purchaseInvoiceItems?: PurchaseInvoiceItem[];
  creator?: {
    id: number;
    name: string;
  };
  created_at: string;
  updated_at: string;
}

interface PurchaseInvoiceState {
  purchaseInvoices: PurchaseInvoice[];
  loading: boolean;
  error: string | null;
}

const initialState: PurchaseInvoiceState = {
  purchaseInvoices: [],
  loading: false,
  error: null,
};

export const fetchPurchaseInvoices = createAsyncThunk(
  'purchaseInvoices/fetchPurchaseInvoices',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get('http://localhost:8000/api/purchase-invoices');
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch purchase invoices');
    }
  }
);

export const createPurchaseInvoice = createAsyncThunk(
  'purchaseInvoices/createPurchaseInvoice',
  async (invoiceData: Omit<PurchaseInvoice, 'id' | 'created_at' | 'updated_at' | 'supplier' | 'purchaseInvoiceItems' | 'creator' | 'invoice_number' | 'subtotal' | 'vat_amount' | 'total_amount'> & { items: Array<{ product_id: number; quantity: number; unit_price: number }> }, { rejectWithValue }) => {
    try {
      const response = await axios.post('http://localhost:8000/api/purchase-invoices', invoiceData);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create purchase invoice');
    }
  }
);

const purchaseInvoiceSlice = createSlice({
  name: 'purchaseInvoices',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchPurchaseInvoices.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPurchaseInvoices.fulfilled, (state, action: PayloadAction<PurchaseInvoice[]>) => {
        state.loading = false;
        state.purchaseInvoices = action.payload;
      })
      .addCase(fetchPurchaseInvoices.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(createPurchaseInvoice.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createPurchaseInvoice.fulfilled, (state, action: PayloadAction<PurchaseInvoice>) => {
        state.loading = false;
        state.purchaseInvoices.push(action.payload);
      })
      .addCase(createPurchaseInvoice.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError } = purchaseInvoiceSlice.actions;
export default purchaseInvoiceSlice.reducer;