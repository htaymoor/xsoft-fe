import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import axios from 'axios';

interface AccountBalance {
  account: {
    id: number;
    code: string;
    name: string;
    type: string;
  };
  balance: number;
}

interface BalanceSheet {
  assets: AccountBalance[];
  liabilities: AccountBalance[];
  equity: AccountBalance[];
  total_assets: number;
  total_liabilities: number;
  total_equity: number;
}

interface IncomeStatement {
  income: AccountBalance[];
  expenses: AccountBalance[];
  total_income: number;
  total_expenses: number;
  net_income: number;
}

interface SalesReportData {
  date?: string;
  customer?: any;
  product?: any;
  total_amount: number;
  total_vat?: number;
  sale_count?: number;
  total_quantity?: number;
}

interface SalesReport {
  period: { start_date: string; end_date: string };
  group_by: string;
  data: SalesReportData[];
  summary: { total_sales: number; total_quantity?: number };
}

interface InventoryReportData {
  product?: any;
  total_stock?: number;
  status?: string;
  current_stock?: number;
  min_stock_level?: number;
  shortage?: number;
  unit_cost?: number;
  total_value?: number;
  sold_quantity?: number;
  purchased_quantity?: number;
  net_movement?: number;
}

interface InventoryReport {
  type: string;
  data: InventoryReportData[];
  summary?: { total_inventory_value?: number };
  period?: { start_date: string; end_date: string };
}

interface CustomReport {
  id: number;
  name: string;
  entity: string;
  selected_fields: string[];
  filters: any[];
  group_by: string | null;
  sort_by: any[];
  aggregations?: any[];
  chart_type?: string;
  chart_config?: any;
  is_template?: boolean;
  is_favorite?: boolean;
  schedule?: any;
  permissions?: any;
  user_id: number;
  created_at: string;
  updated_at: string;
}

interface CustomReportData {
  entity: string;
  data: any[];
  count: number;
}

interface ReportState {
  balanceSheet: BalanceSheet | null;
  incomeStatement: IncomeStatement | null;
  salesReport: SalesReport | null;
  inventoryReport: InventoryReport | null;
  customReports: CustomReport[];
  customReportData: CustomReportData | null;
  loading: boolean;
  error: string | null;
}

const initialState: ReportState = {
  balanceSheet: null,
  incomeStatement: null,
  salesReport: null,
  inventoryReport: null,
  customReports: [],
  customReportData: null,
  loading: false,
  error: null,
};

export const fetchBalanceSheet = createAsyncThunk(
  'reports/fetchBalanceSheet',
  async (params: { date?: string } = {}, { rejectWithValue }) => {
    try {
      const queryParams = params.date ? { date: params.date } : {};
      const response = await axios.get('http://localhost:8000/api/reports/balance-sheet', { params: queryParams });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch balance sheet');
    }
  }
);

export const fetchIncomeStatement = createAsyncThunk(
  'reports/fetchIncomeStatement',
  async ({ startDate, endDate }: { startDate?: string; endDate?: string } = {}, { rejectWithValue }) => {
    try {
      const params: any = {};
      if (startDate) params.start_date = startDate;
      if (endDate) params.end_date = endDate;
      const response = await axios.get('http://localhost:8000/api/reports/profit-loss', { params });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch income statement');
    }
  }
);

export const fetchSalesReport = createAsyncThunk(
  'reports/fetchSalesReport',
  async ({ startDate, endDate, groupBy }: { startDate?: string; endDate?: string; groupBy?: string } = {}, { rejectWithValue }) => {
    try {
      const params: any = {};
      if (startDate) params.start_date = startDate;
      if (endDate) params.end_date = endDate;
      if (groupBy) params.group_by = groupBy;
      const response = await axios.get('http://localhost:8000/api/reports/sales', { params });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch sales report');
    }
  }
);

export const fetchInventoryReport = createAsyncThunk(
  'reports/fetchInventoryReport',
  async ({ type, startDate, endDate }: { type?: string; startDate?: string; endDate?: string } = {}, { rejectWithValue }) => {
    try {
      const params: any = {};
      if (type) params.type = type;
      if (startDate) params.start_date = startDate;
      if (endDate) params.end_date = endDate;
      const response = await axios.get('http://localhost:8000/api/reports/inventory', { params });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch inventory report');
    }
  }
);

export const fetchCustomReports = createAsyncThunk(
  'reports/fetchCustomReports',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get('http://localhost:8000/api/reports/custom');
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch custom reports');
    }
  }
);

export const saveCustomReport = createAsyncThunk(
  'reports/saveCustomReport',
  async (data: any, { rejectWithValue }) => {
    try {
      const response = await axios.post('http://localhost:8000/api/reports/custom/save', data);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to save custom report');
    }
  }
);

export const loadCustomReport = createAsyncThunk(
  'reports/loadCustomReport',
  async (id: number, { rejectWithValue }) => {
    try {
      const response = await axios.get(`http://localhost:8000/api/reports/custom/${id}`);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to load custom report');
    }
  }
);

export const deleteCustomReport = createAsyncThunk(
  'reports/deleteCustomReport',
  async (id: number, { rejectWithValue }) => {
    try {
      await axios.delete(`http://localhost:8000/api/reports/custom/${id}`);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete custom report');
    }
  }
);

const reportSlice = createSlice({
  name: 'reports',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchBalanceSheet.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchBalanceSheet.fulfilled, (state, action: PayloadAction<BalanceSheet>) => {
        state.loading = false;
        state.balanceSheet = action.payload;
      })
      .addCase(fetchBalanceSheet.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchIncomeStatement.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchIncomeStatement.fulfilled, (state, action: PayloadAction<IncomeStatement>) => {
        state.loading = false;
        state.incomeStatement = action.payload;
      })
      .addCase(fetchIncomeStatement.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchSalesReport.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSalesReport.fulfilled, (state, action: PayloadAction<SalesReport>) => {
        state.loading = false;
        state.salesReport = action.payload;
      })
      .addCase(fetchSalesReport.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchInventoryReport.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchInventoryReport.fulfilled, (state, action: PayloadAction<InventoryReport>) => {
        state.loading = false;
        state.inventoryReport = action.payload;
      })
      .addCase(fetchInventoryReport.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchCustomReports.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCustomReports.fulfilled, (state, action: PayloadAction<CustomReport[]>) => {
        state.loading = false;
        state.customReports = action.payload;
      })
      .addCase(fetchCustomReports.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(saveCustomReport.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(saveCustomReport.fulfilled, (state, action: PayloadAction<CustomReport>) => {
        state.loading = false;
        state.customReports.push(action.payload);
      })
      .addCase(saveCustomReport.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(deleteCustomReport.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteCustomReport.fulfilled, (state, action: PayloadAction<number>) => {
        state.loading = false;
        state.customReports = state.customReports.filter(report => report.id !== action.payload);
      })
      .addCase(deleteCustomReport.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError } = reportSlice.actions;
export default reportSlice.reducer;