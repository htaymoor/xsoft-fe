export interface ConnectionStatus {
  isOnline: boolean;
  connectionType?: string;
  latency?: number;
  lastChecked: number;
}

export class OnlineStatus {
  private static instance: OnlineStatus;
  private isOnline: boolean = navigator.onLine;
  private connectionType: string = 'unknown';
  private latency: number = -1;
  private lastChecked: number = Date.now();
  private listeners: ((status: ConnectionStatus) => void)[] = [];
  private checkInterval: number | null = null;
  private readonly CHECK_INTERVAL = 30000; // 30 seconds
  private readonly PING_URL = 'http://localhost:8000/api/ping'; // Simple ping endpoint

  private constructor() {
    // Listen to browser online/offline events
    window.addEventListener('online', () => {
      this.updateStatus(true);
      this.performConnectivityCheck();
    });

    window.addEventListener('offline', () => {
      this.updateStatus(false);
    });

    // Start periodic connectivity checks
    this.startPeriodicChecks();

    // Initial check
    this.performConnectivityCheck();
  }

  static getInstance(): OnlineStatus {
    if (!OnlineStatus.instance) {
      OnlineStatus.instance = new OnlineStatus();
    }
    return OnlineStatus.instance;
  }

  getStatus(): ConnectionStatus {
    return {
      isOnline: this.isOnline,
      connectionType: this.connectionType,
      latency: this.latency,
      lastChecked: this.lastChecked,
    };
  }

  subscribe(listener: (status: ConnectionStatus) => void): () => void {
    this.listeners.push(listener);
    // Immediately notify with current status
    listener(this.getStatus());
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  async checkConnectivity(): Promise<ConnectionStatus> {
    return this.performConnectivityCheck();
  }

  private updateStatus(isOnline: boolean, connectionType?: string, latency?: number): void {
    const statusChanged = this.isOnline !== isOnline;
    this.isOnline = isOnline;
    this.connectionType = connectionType || this.connectionType;
    this.latency = latency !== undefined ? latency : this.latency;
    this.lastChecked = Date.now();

    if (statusChanged) {
      this.notifyListeners();
    }
  }

  private notifyListeners(): void {
    const status = this.getStatus();
    this.listeners.forEach(listener => listener(status));
  }

  private startPeriodicChecks(): void {
    this.checkInterval = window.setInterval(() => {
      this.performConnectivityCheck();
    }, this.CHECK_INTERVAL);
  }

  private async performConnectivityCheck(): Promise<ConnectionStatus> {
    const startTime = Date.now();

    try {
      // Try to ping the server
      const response = await fetch(this.PING_URL, {
        method: 'GET',
        cache: 'no-cache',
        headers: {
          'Cache-Control': 'no-cache',
        },
      });

      const latency = Date.now() - startTime;

      if (response.ok) {
        // Determine connection type based on latency
        let connectionType = 'slow';
        if (latency < 100) connectionType = 'fast';
        else if (latency < 500) connectionType = 'medium';

        this.updateStatus(true, connectionType, latency);
      } else {
        // Server responded but with error status
        this.updateStatus(false, 'server-error', latency);
      }
    } catch (error) {
      // Network error - definitely offline
      this.updateStatus(false, 'offline', -1);
    }

    return this.getStatus();
  }

  // Cleanup method
  destroy(): void {
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
      this.checkInterval = null;
    }
    this.listeners = [];
  }
}

export const onlineStatus = OnlineStatus.getInstance();