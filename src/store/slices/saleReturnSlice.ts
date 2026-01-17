import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import axios from 'axios';

interface SaleReturnItem {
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

interface SaleReturn {
  id: number;
  sale_id: number;
  return_date: string;
  reason?: string;
  total_return_amount: number;
  status: 'pending' | 'processed';
  created_by: number;
  sale?: {
    id: number;
    invoice_number: string;
    customer?: {
      id: number;
      name: string;
    };
  };
  saleReturnItems?: SaleReturnItem[];
  creator?: {
    id: number;
    name: string;
  };
  created_at: string;
  updated_at: string;
}

interface SaleReturnState {
  saleReturns: SaleReturn[];
  loading: boolean;
  error: string | null;
}

const initialState: SaleReturnState = {
  saleReturns: [],
  loading: false,
  error: null,
};

export const fetchSaleReturns = createAsyncThunk(
  'saleReturns/fetchSaleReturns',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get('http://localhost:8000/api/sale-returns');
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch sale returns');
    }
  }
);

export const createSaleReturn = createAsyncThunk(
  'saleReturns/createSaleReturn',
  async (saleReturnData: Omit<SaleReturn, 'id' | 'created_at' | 'updated_at' | 'sale' | 'saleReturnItems' | 'creator' | 'total_return_amount' | 'status' | 'created_by'> & { items: Array<{ product_id: number; quantity_returned: number; unit_price: number; reason?: string }> }, { rejectWithValue }) => {
    try {
      const response = await axios.post('http://localhost:8000/api/sale-returns', saleReturnData);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create sale return');
    }
  }
);

export const updateSaleReturn = createAsyncThunk(
  'saleReturns/updateSaleReturn',
  async ({ id, data }: { id: number; data: Partial<SaleReturn> }, { rejectWithValue }) => {
    try {
      const response = await axios.put(`http://localhost:8000/api/sale-returns/${id}`, data);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update sale return');
    }
  }
);

export const deleteSaleReturn = createAsyncThunk(
  'saleReturns/deleteSaleReturn',
  async (id: number, { rejectWithValue }) => {
    try {
      await axios.delete(`http://localhost:8000/api/sale-returns/${id}`);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete sale return');
    }
  }
);

const saleReturnSlice = createSlice({
  name: 'saleReturns',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSaleReturns.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSaleReturns.fulfilled, (state, action: PayloadAction<SaleReturn[]>) => {
        state.loading = false;
        state.saleReturns = action.payload;
      })
      .addCase(fetchSaleReturns.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(createSaleReturn.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createSaleReturn.fulfilled, (state, action: PayloadAction<SaleReturn>) => {
        state.loading = false;
        state.saleReturns.push(action.payload);
      })
      .addCase(createSaleReturn.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(updateSaleReturn.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateSaleReturn.fulfilled, (state, action: PayloadAction<SaleReturn>) => {
        state.loading = false;
        const index = state.saleReturns.findIndex(sr => sr.id === action.payload.id);
        if (index !== -1) {
          state.saleReturns[index] = action.payload;
        }
      })
      .addCase(updateSaleReturn.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(deleteSaleReturn.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteSaleReturn.fulfilled, (state, action: PayloadAction<number>) => {
        state.loading = false;
        state.saleReturns = state.saleReturns.filter(sr => sr.id !== action.payload);
      })
      .addCase(deleteSaleReturn.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError } = saleReturnSlice.actions;
export default saleReturnSlice.reducer;