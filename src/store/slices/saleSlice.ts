import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import axios from 'axios';

interface SaleItem {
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

interface Sale {
  id: number;
  customer_id?: number;
  coupon_id?: number;
  invoice_number: string;
  sale_date: string;
  subtotal: number;
  tax_amount: number;
  vat_amount: number;
  discount_amount: number;
  total_amount: number;
  status: 'pending' | 'completed' | 'cancelled' | 'returned';
  notes?: string;
  created_by: number;
  customer?: {
    id: number;
    name: string;
  };
  coupon?: {
    id: number;
    code: string;
    name: string;
  };
  saleItems?: SaleItem[];
  creator?: {
    id: number;
    name: string;
  };
  created_at: string;
  updated_at: string;
}

interface SaleState {
  sales: Sale[];
  loading: boolean;
  error: string | null;
}

const initialState: SaleState = {
  sales: [],
  loading: false,
  error: null,
};

export const fetchSales = createAsyncThunk(
  'sales/fetchSales',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get('http://localhost:8000/api/sales');
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch sales');
    }
  }
);

export const createSale = createAsyncThunk(
  'sales/createSale',
  async (saleData: Omit<Sale, 'id' | 'created_at' | 'updated_at' | 'customer' | 'coupon' | 'saleItems' | 'creator' | 'invoice_number' | 'subtotal' | 'vat_amount' | 'total_amount' | 'status' | 'created_by'> & { items: Array<{ product_id: number; quantity: number; unit_price: number }> }, { rejectWithValue }) => {
    try {
      const response = await axios.post('http://localhost:8000/api/sales', saleData);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create sale');
    }
  }
);

export const updateSale = createAsyncThunk(
  'sales/updateSale',
  async ({ id, data }: { id: number; data: Partial<Sale> }, { rejectWithValue }) => {
    try {
      const response = await axios.put(`http://localhost:8000/api/sales/${id}`, data);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update sale');
    }
  }
);

const saleSlice = createSlice({
  name: 'sales',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSales.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSales.fulfilled, (state, action: PayloadAction<Sale[]>) => {
        state.loading = false;
        state.sales = action.payload;
      })
      .addCase(fetchSales.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(createSale.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createSale.fulfilled, (state, action: PayloadAction<Sale>) => {
        state.loading = false;
        state.sales.push(action.payload);
      })
      .addCase(createSale.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(updateSale.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateSale.fulfilled, (state, action: PayloadAction<Sale>) => {
        state.loading = false;
        const index = state.sales.findIndex(s => s.id === action.payload.id);
        if (index !== -1) {
          state.sales[index] = action.payload;
        }
      })
      .addCase(updateSale.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError } = saleSlice.actions;
export default saleSlice.reducer;