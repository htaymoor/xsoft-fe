interface PendingSale {
  id: string;
  paymentData: {
    cart_id: string;
    customer_id?: number;
    coupon_code?: string;
    payment_method: string;
    amount_paid: number;
    tax_amount?: number;
    discount_amount?: number;
    notes?: string;
  };
  cartData: any;
  timestamp: number;
  synced: boolean;
  syncAttempts: number;
  lastSyncError?: string;
}

interface CachedProduct {
  id: number;
  name: string;
  sku?: string;
  barcode?: string;
  selling_price: number;
  stock_quantity: number;
  category?: {
    id: number;
    name: string;
  };
  lastUpdated: number;
  version: number;
}

interface CachedCustomer {
  id: number;
  name: string;
  email?: string;
  phone?: string;
  lastUpdated: number;
  version: number;
}

interface CachedCategory {
  id: number;
  name: string;
  description?: string;
  lastUpdated: number;
  version: number;
}

interface SyncOperation {
  id: string;
  type: 'CREATE' | 'UPDATE' | 'DELETE';
  entityType: 'product' | 'customer' | 'category' | 'sale';
  entityId: string | number;
  data: any;
  timestamp: number;
  synced: boolean;
  syncAttempts: number;
  lastSyncError?: string;
}

interface SyncMetadata {
  lastSyncTimestamp: number;
  lastFullSyncTimestamp: number;
  version: number;
}

class OfflineStorage {
  private db: IDBDatabase | null = null;
  private readonly dbName = 'POSOfflineDB';
  private readonly version = 2;
  private syncInProgress = false;

  async init(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.version);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.db = request.result;
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;

        // Pending sales store
        if (!db.objectStoreNames.contains('pendingSales')) {
          const salesStore = db.createObjectStore('pendingSales', { keyPath: 'id' });
          salesStore.createIndex('synced', 'synced', { unique: false });
          salesStore.createIndex('timestamp', 'timestamp', { unique: false });
        }

        // Products store
        if (!db.objectStoreNames.contains('products')) {
          const productsStore = db.createObjectStore('products', { keyPath: 'id' });
          productsStore.createIndex('category_id', 'category.id', { unique: false });
          productsStore.createIndex('lastUpdated', 'lastUpdated', { unique: false });
          productsStore.createIndex('name', 'name', { unique: false });
        }

        // Customers store
        if (!db.objectStoreNames.contains('customers')) {
          const customersStore = db.createObjectStore('customers', { keyPath: 'id' });
          customersStore.createIndex('name', 'name', { unique: false });
          customersStore.createIndex('lastUpdated', 'lastUpdated', { unique: false });
        }

        // Categories store
        if (!db.objectStoreNames.contains('categories')) {
          const categoriesStore = db.createObjectStore('categories', { keyPath: 'id' });
          categoriesStore.createIndex('name', 'name', { unique: false });
          categoriesStore.createIndex('lastUpdated', 'lastUpdated', { unique: false });
        }

        // Sync operations store
        if (!db.objectStoreNames.contains('syncOperations')) {
          const syncStore = db.createObjectStore('syncOperations', { keyPath: 'id' });
          syncStore.createIndex('synced', 'synced', { unique: false });
          syncStore.createIndex('timestamp', 'timestamp', { unique: false });
          syncStore.createIndex('entityType', 'entityType', { unique: false });
        }

        // Sync metadata store
        if (!db.objectStoreNames.contains('syncMetadata')) {
          db.createObjectStore('syncMetadata', { keyPath: 'key' });
        }
      };
    });
  }

  async storePendingSale(sale: PendingSale): Promise<void> {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['pendingSales'], 'readwrite');
      const store = transaction.objectStore('pendingSales');
      const request = store.add(sale);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async getPendingSales(): Promise<PendingSale[]> {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['pendingSales'], 'readonly');
      const store = transaction.objectStore('pendingSales');
      const index = store.index('synced');
      const request = index.getAll(IDBKeyRange.only(false)); // Get unsynced sales

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async markSaleAsSynced(id: string): Promise<void> {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['pendingSales'], 'readwrite');
      const store = transaction.objectStore('pendingSales');
      const getRequest = store.get(id);

      getRequest.onsuccess = () => {
        const sale = getRequest.result;
        if (sale) {
          sale.synced = true;
          const putRequest = store.put(sale);
          putRequest.onsuccess = () => resolve();
          putRequest.onerror = () => reject(putRequest.error);
        } else {
          resolve(); // Sale not found, consider it synced
        }
      };
      getRequest.onerror = () => reject(getRequest.error);
    });
  }

  async removeSyncedSales(): Promise<void> {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['pendingSales'], 'readwrite');
      const store = transaction.objectStore('pendingSales');
      const index = store.index('synced');
      const request = index.openCursor(IDBKeyRange.only(true));

      request.onsuccess = (event) => {
        const cursor = (event.target as IDBRequest).result;
        if (cursor) {
          cursor.delete();
          cursor.continue();
        } else {
          resolve();
        }
      };
      request.onerror = () => reject(request.error);
    });
  }

  async clearAll(): Promise<void> {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const stores = ['pendingSales', 'products', 'customers', 'categories', 'syncOperations'];
      const transaction = this.db!.transaction(stores, 'readwrite');

      let completed = 0;
      const total = stores.length;

      stores.forEach(storeName => {
        const store = transaction.objectStore(storeName);
        const request = store.clear();

        request.onsuccess = () => {
          completed++;
          if (completed === total) resolve();
        };
        request.onerror = () => reject(request.error);
      });
    });
  }

  // Product caching methods
  async cacheProducts(products: CachedProduct[]): Promise<void> {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['products'], 'readwrite');
      const store = transaction.objectStore('products');

      let completed = 0;
      const total = products.length;

      if (total === 0) {
        resolve();
        return;
      }

      products.forEach(product => {
        const request = store.put(product);
        request.onsuccess = () => {
          completed++;
          if (completed === total) resolve();
        };
        request.onerror = () => reject(request.error);
      });
    });
  }

  async getCachedProducts(query?: string, categoryId?: number): Promise<CachedProduct[]> {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['products'], 'readonly');
      const store = transaction.objectStore('products');
      const request = store.getAll();

      request.onsuccess = () => {
        let products = request.result as CachedProduct[];

        if (query) {
          const lowerQuery = query.toLowerCase();
          products = products.filter(p =>
            p.name.toLowerCase().includes(lowerQuery) ||
            p.sku?.toLowerCase().includes(lowerQuery) ||
            p.barcode?.toLowerCase().includes(lowerQuery)
          );
        }

        if (categoryId) {
          products = products.filter(p => p.category?.id === categoryId);
        }

        resolve(products);
      };
      request.onerror = () => reject(request.error);
    });
  }

  async getCachedProduct(id: number): Promise<CachedProduct | null> {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['products'], 'readonly');
      const store = transaction.objectStore('products');
      const request = store.get(id);

      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error);
    });
  }

  // Customer caching methods
  async cacheCustomers(customers: CachedCustomer[]): Promise<void> {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['customers'], 'readwrite');
      const store = transaction.objectStore('customers');

      let completed = 0;
      const total = customers.length;

      if (total === 0) {
        resolve();
        return;
      }

      customers.forEach(customer => {
        const request = store.put(customer);
        request.onsuccess = () => {
          completed++;
          if (completed === total) resolve();
        };
        request.onerror = () => reject(request.error);
      });
    });
  }

  async getCachedCustomers(query?: string): Promise<CachedCustomer[]> {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['customers'], 'readonly');
      const store = transaction.objectStore('customers');
      const request = store.getAll();

      request.onsuccess = () => {
        let customers = request.result as CachedCustomer[];

        if (query) {
          const lowerQuery = query.toLowerCase();
          customers = customers.filter(c =>
            c.name.toLowerCase().includes(lowerQuery) ||
            c.email?.toLowerCase().includes(lowerQuery) ||
            c.phone?.includes(lowerQuery)
          );
        }

        resolve(customers);
      };
      request.onerror = () => reject(request.error);
    });
  }

  async getCachedCustomer(id: number): Promise<CachedCustomer | null> {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['customers'], 'readonly');
      const store = transaction.objectStore('customers');
      const request = store.get(id);

      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error);
    });
  }

  // Category caching methods
  async cacheCategories(categories: CachedCategory[]): Promise<void> {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['categories'], 'readwrite');
      const store = transaction.objectStore('categories');

      let completed = 0;
      const total = categories.length;

      if (total === 0) {
        resolve();
        return;
      }

      categories.forEach(category => {
        const request = store.put(category);
        request.onsuccess = () => {
          completed++;
          if (completed === total) resolve();
        };
        request.onerror = () => reject(request.error);
      });
    });
  }

  async getCachedCategories(): Promise<CachedCategory[]> {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['categories'], 'readonly');
      const store = transaction.objectStore('categories');
      const request = store.getAll();

      request.onsuccess = () => resolve(request.result as CachedCategory[]);
      request.onerror = () => reject(request.error);
    });
  }

  // Sync operations management
  async addSyncOperation(operation: Omit<SyncOperation, 'id' | 'timestamp' | 'synced' | 'syncAttempts'>): Promise<void> {
    if (!this.db) await this.init();

    const syncOp: SyncOperation = {
      ...operation,
      id: `${operation.entityType}-${operation.entityId}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: Date.now(),
      synced: false,
      syncAttempts: 0,
    };

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['syncOperations'], 'readwrite');
      const store = transaction.objectStore('syncOperations');
      const request = store.add(syncOp);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async getPendingSyncOperations(): Promise<SyncOperation[]> {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['syncOperations'], 'readonly');
      const store = transaction.objectStore('syncOperations');
      const index = store.index('synced');
      const request = index.getAll(IDBKeyRange.only(false));

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async markSyncOperationAsSynced(id: string): Promise<void> {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['syncOperations'], 'readwrite');
      const store = transaction.objectStore('syncOperations');
      const getRequest = store.get(id);

      getRequest.onsuccess = () => {
        const operation = getRequest.result;
        if (operation) {
          operation.synced = true;
          const putRequest = store.put(operation);
          putRequest.onsuccess = () => resolve();
          putRequest.onerror = () => reject(putRequest.error);
        } else {
          resolve();
        }
      };
      getRequest.onerror = () => reject(getRequest.error);
    });
  }

  async updateSyncOperationError(id: string, error: string): Promise<void> {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['syncOperations'], 'readwrite');
      const store = transaction.objectStore('syncOperations');
      const getRequest = store.get(id);

      getRequest.onsuccess = () => {
        const operation = getRequest.result;
        if (operation) {
          operation.lastSyncError = error;
          operation.syncAttempts += 1;
          const putRequest = store.put(operation);
          putRequest.onsuccess = () => resolve();
          putRequest.onerror = () => reject(putRequest.error);
        } else {
          resolve();
        }
      };
      getRequest.onerror = () => reject(getRequest.error);
    });
  }

  // Sync metadata management
  async getSyncMetadata(): Promise<SyncMetadata> {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['syncMetadata'], 'readonly');
      const store = transaction.objectStore('syncMetadata');
      const request = store.get('metadata');

      request.onsuccess = () => {
        resolve(request.result || {
          lastSyncTimestamp: 0,
          lastFullSyncTimestamp: 0,
          version: 1,
        });
      };
      request.onerror = () => reject(request.error);
    });
  }

  async updateSyncMetadata(metadata: Partial<SyncMetadata>): Promise<void> {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['syncMetadata'], 'readwrite');
      const store = transaction.objectStore('syncMetadata');

      // First get existing metadata
      const getRequest = store.get('metadata');

      getRequest.onsuccess = () => {
        const existing = getRequest.result || {
          lastSyncTimestamp: 0,
          lastFullSyncTimestamp: 0,
          version: 1,
        };

        const updated = { ...existing, ...metadata, key: 'metadata' };
        const putRequest = store.put(updated);

        putRequest.onsuccess = () => resolve();
        putRequest.onerror = () => reject(putRequest.error);
      };
      getRequest.onerror = () => reject(getRequest.error);
    });
  }

  // Data validation and integrity checks
  async validateDataIntegrity(): Promise<{ valid: boolean; issues: string[] }> {
    const issues: string[] = [];

    try {
      const products = await this.getCachedProducts();
      const customers = await this.getCachedCustomers();
      const categories = await this.getCachedCategories();

      // Check for orphaned products (products with non-existent categories)
      const categoryIds = new Set(categories.map(c => c.id));
      products.forEach(product => {
        if (product.category && !categoryIds.has(product.category.id)) {
          issues.push(`Product ${product.name} (${product.id}) has orphaned category reference`);
        }
      });

      // Check for data consistency
      const now = Date.now();
      const oneWeekAgo = now - (7 * 24 * 60 * 60 * 1000);

      const staleProducts = products.filter(p => p.lastUpdated < oneWeekAgo);
      if (staleProducts.length > 0) {
        issues.push(`${staleProducts.length} products have not been updated in over a week`);
      }

      const staleCustomers = customers.filter(c => c.lastUpdated < oneWeekAgo);
      if (staleCustomers.length > 0) {
        issues.push(`${staleCustomers.length} customers have not been updated in over a week`);
      }

      return { valid: issues.length === 0, issues };
    } catch (error) {
      issues.push(`Data integrity check failed: ${error}`);
      return { valid: false, issues };
    }
  }

  // Conflict resolution
  async resolveConflict(entityType: string, entityId: string | number, serverData: any, localData: any, strategy: 'server-wins' | 'local-wins' | 'manual'): Promise<any> {
    switch (strategy) {
      case 'server-wins':
        return serverData;
      case 'local-wins':
        return localData;
      case 'manual':
        // For manual resolution, we'll keep both and let the user decide
        // This would typically involve UI interaction
        throw new Error('Manual conflict resolution requires user interaction');
      default:
        return serverData;
    }
  }

  // Enhanced sync methods
  async performFullSync(apiBaseUrl: string, authToken: string): Promise<{ success: boolean; syncedItems: number; errors: string[] }> {
    if (this.syncInProgress) {
      throw new Error('Sync already in progress');
    }

    this.syncInProgress = true;
    const errors: string[] = [];
    let syncedItems = 0;

    try {
      // Sync products
      try {
        const productsResponse = await fetch(`${apiBaseUrl}/api/products`, {
          headers: { Authorization: `Bearer ${authToken}` }
        });
        if (productsResponse.ok) {
          const products = await productsResponse.json();
          const cachedProducts: CachedProduct[] = products.map((p: any) => ({
            ...p,
            lastUpdated: Date.now(),
            version: 1,
          }));
          await this.cacheProducts(cachedProducts);
          syncedItems += products.length;
        } else {
          errors.push(`Failed to sync products: ${productsResponse.status}`);
        }
      } catch (error) {
        errors.push(`Products sync error: ${error}`);
      }

      // Sync customers
      try {
        const customersResponse = await fetch(`${apiBaseUrl}/api/customers`, {
          headers: { Authorization: `Bearer ${authToken}` }
        });
        if (customersResponse.ok) {
          const customers = await customersResponse.json();
          const cachedCustomers: CachedCustomer[] = customers.map((c: any) => ({
            ...c,
            lastUpdated: Date.now(),
            version: 1,
          }));
          await this.cacheCustomers(cachedCustomers);
          syncedItems += customers.length;
        } else {
          errors.push(`Failed to sync customers: ${customersResponse.status}`);
        }
      } catch (error) {
        errors.push(`Customers sync error: ${error}`);
      }

      // Sync categories
      try {
        const categoriesResponse = await fetch(`${apiBaseUrl}/api/categories`, {
          headers: { Authorization: `Bearer ${authToken}` }
        });
        if (categoriesResponse.ok) {
          const categories = await categoriesResponse.json();
          const cachedCategories: CachedCategory[] = categories.map((c: any) => ({
            ...c,
            lastUpdated: Date.now(),
            version: 1,
          }));
          await this.cacheCategories(cachedCategories);
          syncedItems += categories.length;
        } else {
          errors.push(`Failed to sync categories: ${categoriesResponse.status}`);
        }
      } catch (error) {
        errors.push(`Categories sync error: ${error}`);
      }

      // Update sync metadata
      await this.updateSyncMetadata({
        lastFullSyncTimestamp: Date.now(),
        lastSyncTimestamp: Date.now(),
      });

      return { success: errors.length === 0, syncedItems, errors };
    } finally {
      this.syncInProgress = false;
    }
  }

  async performIncrementalSync(apiBaseUrl: string, authToken: string): Promise<{ success: boolean; syncedItems: number; errors: string[] }> {
    if (this.syncInProgress) {
      throw new Error('Sync already in progress');
    }

    this.syncInProgress = true;
    const errors: string[] = [];
    let syncedItems = 0;

    try {
      const metadata = await this.getSyncMetadata();
      const lastSync = metadata.lastSyncTimestamp;

      // Sync pending operations first
      const pendingOps = await this.getPendingSyncOperations();
      for (const op of pendingOps) {
        try {
          await this.syncOperation(op, apiBaseUrl, authToken);
          await this.markSyncOperationAsSynced(op.id);
          syncedItems++;
        } catch (error) {
          await this.updateSyncOperationError(op.id, error as string);
          errors.push(`Failed to sync operation ${op.id}: ${error}`);
        }
      }

      // Sync changed data since last sync
      const syncParams = lastSync > 0 ? `?since=${lastSync}` : '';

      // Sync products
      try {
        const productsResponse = await fetch(`${apiBaseUrl}/api/products/sync${syncParams}`, {
          headers: { Authorization: `Bearer ${authToken}` }
        });
        if (productsResponse.ok) {
          const changes = await productsResponse.json();
          for (const change of changes) {
            await this.applyServerChange('products', change);
            syncedItems++;
          }
        }
      } catch (error) {
        errors.push(`Products incremental sync error: ${error}`);
      }

      // Similar for customers and categories...

      await this.updateSyncMetadata({ lastSyncTimestamp: Date.now() });

      return { success: errors.length === 0, syncedItems, errors };
    } finally {
      this.syncInProgress = false;
    }
  }

  private async syncOperation(operation: SyncOperation, apiBaseUrl: string, authToken: string): Promise<void> {
    const endpoint = `${apiBaseUrl}/api/${operation.entityType}s`;
    const method = operation.type === 'CREATE' ? 'POST' :
                   operation.type === 'UPDATE' ? 'PUT' :
                   'DELETE';

    const url = operation.type === 'DELETE' ? `${endpoint}/${operation.entityId}` : endpoint;

    const response = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`
      },
      body: operation.type !== 'DELETE' ? JSON.stringify(operation.data) : undefined,
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
  }

  private async applyServerChange(storeName: string, change: any): Promise<void> {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([storeName], 'readwrite');
      const store = transaction.objectStore(storeName);

      if (change.type === 'DELETE') {
        const request = store.delete(change.id);
        request.onsuccess = () => resolve();
        request.onerror = () => reject(request.error);
      } else {
        const data = {
          ...change.data,
          lastUpdated: Date.now(),
          version: (change.data.version || 0) + 1,
        };
        const request = store.put(data);
        request.onsuccess = () => resolve();
        request.onerror = () => reject(request.error);
      }
    });
  }
}

export const offlineStorage = new OfflineStorage();
export type {
  PendingSale,
  CachedProduct,
  CachedCustomer,
  CachedCategory,
  SyncOperation,
  SyncMetadata
};