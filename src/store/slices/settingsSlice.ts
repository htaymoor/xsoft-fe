import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import axios from 'axios';

interface SettingsState {
  settings: Record<string, any>;
  modules: Record<string, boolean>;
  businessRules: Record<string, any>;
  security: Record<string, any>;
  performance: Record<string, any>;
  integrations: Record<string, any>;
  userPreferences: Record<string, any>;
  loading: boolean;
  error: string | null;
}

const initialState: SettingsState = {
  settings: {},
  modules: {},
  businessRules: {},
  security: {},
  performance: {},
  integrations: {},
  userPreferences: {},
  loading: false,
  error: null,
};

export const fetchSettings = createAsyncThunk(
  'settings/fetchSettings',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get('http://localhost:8000/api/settings');
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch settings');
    }
  }
);

export const updateSettings = createAsyncThunk(
  'settings/updateSettings',
  async (settings: Record<string, any>, { rejectWithValue }) => {
    try {
      const settingsArray = Object.entries(settings).map(([key, value]) => ({ key, value, type: typeof value === 'object' ? 'json' : 'string' }));
      const response = await axios.post('http://localhost:8000/api/settings/bulk', { settings: settingsArray });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update settings');
    }
  }
);

// Advanced Settings Thunks
export const fetchModules = createAsyncThunk(
  'settings/fetchModules',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get('http://localhost:8000/api/settings/modules');
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch modules');
    }
  }
);

export const updateModules = createAsyncThunk(
  'settings/updateModules',
  async (modules: Record<string, boolean>, { rejectWithValue }) => {
    try {
      const response = await axios.put('http://localhost:8000/api/settings/modules', { modules });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update modules');
    }
  }
);

export const fetchBusinessRules = createAsyncThunk(
  'settings/fetchBusinessRules',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get('http://localhost:8000/api/settings/business-rules');
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch business rules');
    }
  }
);

export const updateBusinessRules = createAsyncThunk(
  'settings/updateBusinessRules',
  async (rules: Record<string, any>, { rejectWithValue }) => {
    try {
      const response = await axios.put('http://localhost:8000/api/settings/business-rules', rules);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update business rules');
    }
  }
);

export const fetchSecuritySettings = createAsyncThunk(
  'settings/fetchSecuritySettings',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get('http://localhost:8000/api/settings/security');
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch security settings');
    }
  }
);

export const updateSecuritySettings = createAsyncThunk(
  'settings/updateSecuritySettings',
  async (settings: Record<string, any>, { rejectWithValue }) => {
    try {
      const response = await axios.put('http://localhost:8000/api/settings/security', settings);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update security settings');
    }
  }
);

export const fetchPerformanceSettings = createAsyncThunk(
  'settings/fetchPerformanceSettings',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get('http://localhost:8000/api/settings/performance');
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch performance settings');
    }
  }
);

export const updatePerformanceSettings = createAsyncThunk(
  'settings/updatePerformanceSettings',
  async (settings: Record<string, any>, { rejectWithValue }) => {
    try {
      const response = await axios.put('http://localhost:8000/api/settings/performance', settings);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update performance settings');
    }
  }
);

export const fetchIntegrationSettings = createAsyncThunk(
  'settings/fetchIntegrationSettings',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get('http://localhost:8000/api/settings/integrations');
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch integration settings');
    }
  }
);

export const updateIntegrationSettings = createAsyncThunk(
  'settings/updateIntegrationSettings',
  async (settings: Record<string, any>, { rejectWithValue }) => {
    try {
      const response = await axios.put('http://localhost:8000/api/settings/integrations', settings);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update integration settings');
    }
  }
);

export const fetchUserPreferences = createAsyncThunk(
  'settings/fetchUserPreferences',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get('http://localhost:8000/api/settings/user-preferences');
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch user preferences');
    }
  }
);

export const updateUserPreferences = createAsyncThunk(
  'settings/updateUserPreferences',
  async (preferences: Record<string, any>, { rejectWithValue }) => {
    try {
      const response = await axios.put('http://localhost:8000/api/settings/user-preferences', preferences);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update user preferences');
    }
  }
);

const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSettings.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSettings.fulfilled, (state, action: PayloadAction<Record<string, any>>) => {
        state.loading = false;
        state.settings = action.payload;
      })
      .addCase(fetchSettings.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(updateSettings.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateSettings.fulfilled, (state, action: PayloadAction<any[]>) => {
        state.loading = false;
        // Update local state with the updated settings
        action.payload.forEach(setting => {
          state.settings[setting.key] = setting.value;
        });
      })
      .addCase(updateSettings.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Modules
      .addCase(fetchModules.fulfilled, (state, action) => {
        state.modules = action.payload;
      })
      .addCase(updateModules.fulfilled, (state, action) => {
        state.modules = action.payload;
      })
      // Business Rules
      .addCase(fetchBusinessRules.fulfilled, (state, action) => {
        state.businessRules = action.payload;
      })
      .addCase(updateBusinessRules.fulfilled, (state, action) => {
        state.businessRules = action.payload;
      })
      // Security
      .addCase(fetchSecuritySettings.fulfilled, (state, action) => {
        state.security = action.payload;
      })
      .addCase(updateSecuritySettings.fulfilled, (state, action) => {
        state.security = action.payload;
      })
      // Performance
      .addCase(fetchPerformanceSettings.fulfilled, (state, action) => {
        state.performance = action.payload;
      })
      .addCase(updatePerformanceSettings.fulfilled, (state, action) => {
        state.performance = action.payload;
      })
      // Integrations
      .addCase(fetchIntegrationSettings.fulfilled, (state, action) => {
        state.integrations = action.payload;
      })
      .addCase(updateIntegrationSettings.fulfilled, (state, action) => {
        state.integrations = action.payload;
      })
      // User Preferences
      .addCase(fetchUserPreferences.fulfilled, (state, action) => {
        state.userPreferences = action.payload;
      })
      .addCase(updateUserPreferences.fulfilled, (state, action) => {
        state.userPreferences = action.payload;
      });
  },
});

export const { clearError } = settingsSlice.actions;
export default settingsSlice.reducer;