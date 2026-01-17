import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import productReducer from './slices/productSlice';
import categoryReducer from './slices/categorySlice';
import posReducer from './slices/posSlice';
import userReducer from './slices/userSlice';
import roleReducer from './slices/roleSlice';
import permissionReducer from './slices/permissionSlice';
import warehouseReducer from './slices/warehouseSlice';
import saleReducer from './slices/saleSlice';
import customerReducer from './slices/customerSlice';
import couponReducer from './slices/couponSlice';
import saleReturnReducer from './slices/saleReturnSlice';
import supplierReducer from './slices/supplierSlice';
import purchaseOrderReducer from './slices/purchaseOrderSlice';
import purchaseInvoiceReducer from './slices/purchaseInvoiceSlice';
import purchaseReturnReducer from './slices/purchaseReturnSlice';
import supplierPaymentReducer from './slices/supplierPaymentSlice';
import accountReducer from './slices/accountSlice';
import transactionReducer from './slices/transactionSlice';
import reportReducer from './slices/reportSlice';
import settingsReducer from './slices/settingsSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    products: productReducer,
    categories: categoryReducer,
    pos: posReducer,
    users: userReducer,
    roles: roleReducer,
    permissions: permissionReducer,
    warehouses: warehouseReducer,
    sales: saleReducer,
    customers: customerReducer,
    coupons: couponReducer,
    saleReturns: saleReturnReducer,
    suppliers: supplierReducer,
    purchaseOrders: purchaseOrderReducer,
    purchaseInvoices: purchaseInvoiceReducer,
    purchaseReturns: purchaseReturnReducer,
    supplierPayments: supplierPaymentReducer,
    accounts: accountReducer,
    transactions: transactionReducer,
    reports: reportReducer,
    settings: settingsReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;