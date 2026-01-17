interface HardwareConfig {
  enableBarcodeScanner: boolean;
  enableReceiptPrinter: boolean;
  printerBaudRate: number;
  printerVendorId?: string;
  printerProductId?: string;
  autoPrintReceipts: boolean;
  barcodeScannerType: 'keyboard' | 'webusb' | 'camera';
}

interface BarcodeScannerCallbacks {
  onScan: (barcode: string) => void;
  onError?: (error: string) => void;
}

interface PrinterCallbacks {
  onPrintSuccess?: () => void;
  onPrintError?: (error: string) => void;
}

interface ReceiptItem {
  name: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

// Web Serial API types
declare global {
  interface Navigator {
    serial: Serial;
    usb: USB;
  }
}

interface Serial {
  requestPort(): Promise<SerialPort>;
}

interface SerialPort {
  open(options: SerialOptions): Promise<void>;
  close(): Promise<void>;
  writable: WritableStream | null;
  readable: ReadableStream | null;
}

interface SerialOptions {
  baudRate: number;
  dataBits?: number;
  stopBits?: number;
  parity?: 'none' | 'even' | 'odd';
}

// WebUSB API types
interface USB {
  requestDevice(options?: USBDeviceRequestOptions): Promise<USBDevice>;
  getDevices(): Promise<USBDevice[]>;
}

interface USBDeviceRequestOptions {
  filters?: USBDeviceFilter[];
}

interface USBDeviceFilter {
  vendorId?: number;
  productId?: number;
  classCode?: number;
  subclassCode?: number;
  protocolCode?: number;
  serialNumber?: string;
}

interface USBDevice {
  productId: number;
  productName?: string;
  vendorId: number;
  deviceClass: number;
  deviceProtocol: number;
  deviceSubclass: number;
  deviceVersionMajor: number;
  deviceVersionMinor: number;
  deviceVersionSubminor: number;
  manufacturerName?: string;
  serialNumber?: string;
  usbVersionMajor: number;
  usbVersionMinor: number;
  usbVersionSubminor: number;
  configuration?: USBConfiguration;
  configurations: readonly USBConfiguration[];
  opened: boolean;
  open(): Promise<void>;
  close(): Promise<void>;
  selectConfiguration(configurationValue: number): Promise<void>;
  claimInterface(interfaceNumber: number): Promise<void>;
  releaseInterface(interfaceNumber: number): Promise<void>;
  selectAlternateInterface(interfaceNumber: number, alternateSetting: number): Promise<void>;
  controlTransferIn(setup: USBControlTransferParameters, length: number): Promise<USBInTransferResult>;
  controlTransferOut(setup: USBControlTransferParameters, data?: BufferSource): Promise<USBOutTransferResult>;
  transferIn(endpointNumber: number, length: number): Promise<USBInTransferResult>;
  transferOut(endpointNumber: number, data: BufferSource): Promise<USBOutTransferResult>;
  isochronousTransferIn(endpointNumber: number, packetLengths: readonly number[]): Promise<USBIsochronousInTransferResult>;
  isochronousTransferOut(endpointNumber: number, data: BufferSource, packetLengths: readonly number[]): Promise<USBIsochronousOutTransferResult>;
  reset(): Promise<void>;
}

interface USBConfiguration {
  configurationValue: number;
  configurationName?: string;
  interfaces: readonly USBInterface[];
}

interface USBInterface {
  interfaceNumber: number;
  alternate: USBAlternateInterface;
  alternates: readonly USBAlternateInterface[];
  claimed: boolean;
}

interface USBAlternateInterface {
  alternateSetting: number;
  interfaceClass: number;
  interfaceSubclass: number;
  interfaceProtocol: number;
  interfaceName?: string;
  endpoints: readonly USBEndpoint[];
}

interface USBEndpoint {
  endpointNumber: number;
  direction: 'in' | 'out';
  type: 'bulk' | 'interrupt' | 'isochronous';
  packetSize: number;
}

interface USBControlTransferParameters {
  requestType: 'standard' | 'class' | 'vendor';
  recipient: 'device' | 'interface' | 'endpoint' | 'other';
  request: number;
  value: number;
  index: number;
}

interface USBInTransferResult {
  data?: DataView;
  status: 'ok' | 'stall' | 'babble';
}

interface USBOutTransferResult {
  bytesWritten: number;
  status: 'ok' | 'stall';
}

interface USBIsochronousInTransferResult {
  data?: DataView;
  packets: readonly USBIsochronousInTransferPacket[];
}

interface USBIsochronousOutTransferResult {
  packets: readonly USBIsochronousOutTransferPacket[];
}

interface USBIsochronousInTransferPacket {
  data?: DataView;
  status: 'ok' | 'stall' | 'babble';
}

interface USBIsochronousOutTransferPacket {
  bytesWritten: number;
  status: 'ok' | 'stall';
}

class HardwareService {
  private config: HardwareConfig = {
    enableBarcodeScanner: false,
    enableReceiptPrinter: false,
    printerBaudRate: 9600,
    autoPrintReceipts: false,
    barcodeScannerType: 'keyboard',
  };

  private barcodeScannerCallbacks: BarcodeScannerCallbacks | null = null;
  private printerCallbacks: PrinterCallbacks | null = null;
  private barcodeBuffer = '';
  private barcodeTimeout: ReturnType<typeof setTimeout> | null = null;
  private isListening = false;
  private serialPort: SerialPort | null = null;
  private usbDevice: USBDevice | null = null;
  private hardwareStatus = {
    barcodeScanner: 'disconnected' as 'connected' | 'disconnected' | 'error',
    receiptPrinter: 'disconnected' as 'connected' | 'disconnected' | 'error',
  };

  // ESC/POS Commands
  private readonly ESC = '\x1B';
  private readonly GS = '\x1D';
  private readonly LF = '\x0A';
  private readonly CUT_PAPER = this.GS + 'V' + '\x42' + '\x00'; // Full cut
  private readonly INIT_PRINTER = this.ESC + '@';
  private readonly CENTER_ALIGN = this.ESC + 'a' + '\x01';
  private readonly LEFT_ALIGN = this.ESC + 'a' + '\x00';
  private readonly RIGHT_ALIGN = this.ESC + 'a' + '\x02';
  private readonly BOLD_ON = this.ESC + 'E' + '\x01';
  private readonly BOLD_OFF = this.ESC + 'E' + '\x00';

  constructor() {
    this.loadConfig();
  }

  // Configuration management
  updateConfig(config: Partial<HardwareConfig>) {
    this.config = { ...this.config, ...config };
    this.saveConfig();
    this.applyConfig();
  }

  getConfig(): HardwareConfig {
    return { ...this.config };
  }

  private loadConfig() {
    try {
      const saved = localStorage.getItem('hardwareConfig');
      if (saved) {
        this.config = { ...this.config, ...JSON.parse(saved) };
      }
    } catch (error) {
      console.error('Failed to load hardware config:', error);
    }
  }

  private saveConfig() {
    try {
      localStorage.setItem('hardwareConfig', JSON.stringify(this.config));
    } catch (error) {
      console.error('Failed to save hardware config:', error);
    }
  }

  private applyConfig() {
    if (this.config.enableBarcodeScanner) {
      this.startBarcodeListening();
    } else {
      this.stopBarcodeListening();
    }
  }

  // Hardware status methods
  getHardwareStatus() {
    return { ...this.hardwareStatus };
  }

  async detectHardware(): Promise<{
    webSerialSupported: boolean;
    webUSBSupported: boolean;
    availableDevices: { type: string; name: string; id: string }[];
  }> {
    const webSerialSupported = 'serial' in navigator;
    const webUSBSupported = 'usb' in navigator;
    const availableDevices: { type: string; name: string; id: string }[] = [];

    // Check for USB devices
    if (webUSBSupported) {
      try {
        const devices = await navigator.usb.getDevices();
        devices.forEach(device => {
          availableDevices.push({
            type: 'usb',
            name: device.productName || `USB Device ${device.vendorId}:${device.productId}`,
            id: `${device.vendorId}:${device.productId}`,
          });
        });
      } catch (error) {
        console.warn('Failed to enumerate USB devices:', error);
      }
    }

    return {
      webSerialSupported,
      webUSBSupported,
      availableDevices,
    };
  }

  // Barcode Scanner
  async startBarcodeListening(callbacks?: BarcodeScannerCallbacks) {
    if (callbacks) {
      this.barcodeScannerCallbacks = callbacks;
    }

    if (!this.config.enableBarcodeScanner) {
      return;
    }

    try {
      if (this.config.barcodeScannerType === 'keyboard') {
        this.startKeyboardListening();
      } else if (this.config.barcodeScannerType === 'webusb') {
        await this.startWebUSBListening();
      } else if (this.config.barcodeScannerType === 'camera') {
        // Camera scanning is handled in POS component
        console.log('Camera barcode scanning enabled');
      }
    } catch (error) {
      console.error('Failed to start barcode listening:', error);
      this.hardwareStatus.barcodeScanner = 'error';
      if (this.barcodeScannerCallbacks?.onError) {
        this.barcodeScannerCallbacks.onError(error instanceof Error ? error.message : 'Unknown error');
      }
    }
  }

  private startKeyboardListening() {
    if (!this.isListening) {
      this.isListening = true;
      document.addEventListener('keydown', this.handleKeyDown);
      this.hardwareStatus.barcodeScanner = 'connected';
      console.log('Keyboard barcode scanner listening started');
    }
  }

  private async startWebUSBListening() {
    if (!('usb' in navigator)) {
      throw new Error('WebUSB not supported');
    }

    try {
      const device = await navigator.usb.requestDevice({
        filters: [
          // Common barcode scanner USB IDs (this would need to be configured per device)
          // Add specific vendor/product IDs as needed
        ]
      });

      await device.open();
      // Select configuration and claim interface
      if (device.configuration === null) {
        await device.selectConfiguration(1);
      }

      // Claim the interface (usually interface 0 for HID devices)
      await device.claimInterface(0);

      this.usbDevice = device;
      this.hardwareStatus.barcodeScanner = 'connected';
      console.log('WebUSB barcode scanner connected');

      // Start listening for data
      this.listenForUSBData();
    } catch (error) {
      this.hardwareStatus.barcodeScanner = 'error';
      throw error;
    }
  }

  private async listenForUSBData() {
    if (!this.usbDevice) return;

    try {
      // For barcode scanners, we typically read from interrupt endpoint
      // This is device-specific and may need adjustment
      const result = await this.usbDevice.transferIn(1, 64); // Endpoint 1, 64 bytes

      if (result.data) {
        const data = new Uint8Array(result.data.buffer);
        const barcode = new TextDecoder().decode(data).trim();

        if (barcode && this.barcodeScannerCallbacks?.onScan) {
          this.barcodeScannerCallbacks.onScan(barcode);
        }
      }

      // Continue listening
      if (this.usbDevice) {
        setTimeout(() => this.listenForUSBData(), 100);
      }
    } catch (error) {
      console.error('USB data read error:', error);
      this.hardwareStatus.barcodeScanner = 'error';
      if (this.barcodeScannerCallbacks?.onError) {
        this.barcodeScannerCallbacks.onError('USB communication error');
      }
    }
  }

  stopBarcodeListening() {
    if (this.isListening) {
      this.isListening = false;
      document.removeEventListener('keydown', this.handleKeyDown);
      this.clearBarcodeBuffer();
      console.log('Keyboard barcode scanner listening stopped');
    }

    if (this.usbDevice) {
      try {
        this.usbDevice.close();
        this.usbDevice = null;
        console.log('WebUSB barcode scanner disconnected');
      } catch (error) {
        console.error('Failed to close USB device:', error);
      }
    }

    this.hardwareStatus.barcodeScanner = 'disconnected';
  }

  private handleKeyDown = (event: KeyboardEvent) => {
    // Only process if not in an input field
    if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) {
      return;
    }

    // Clear previous timeout
    if (this.barcodeTimeout) {
      clearTimeout(this.barcodeTimeout);
    }

    // Add character to buffer
    this.barcodeBuffer += event.key;

    // Set timeout for barcode completion (rapid input detection)
    this.barcodeTimeout = setTimeout(() => {
      if (this.barcodeBuffer.length > 0) {
        this.processBarcode(this.barcodeBuffer);
        this.barcodeBuffer = '';
      }
    }, 100); // 100ms timeout for barcode completion
  };

  private processBarcode(barcode: string) {
    // Basic validation - barcodes are typically 8-18 characters
    if (barcode.length >= 8 && barcode.length <= 18) {
      console.log('Barcode scanned:', barcode);
      if (this.barcodeScannerCallbacks?.onScan) {
        this.barcodeScannerCallbacks.onScan(barcode);
      }
    } else {
      console.log('Invalid barcode length:', barcode.length);
      if (this.barcodeScannerCallbacks?.onError) {
        this.barcodeScannerCallbacks.onError('Invalid barcode length');
      }
    }
  }

  private clearBarcodeBuffer() {
    this.barcodeBuffer = '';
    if (this.barcodeTimeout) {
      clearTimeout(this.barcodeTimeout);
      this.barcodeTimeout = null;
    }
  }

  // Receipt Printer
  async connectPrinter(): Promise<boolean> {
    if (!this.config.enableReceiptPrinter) {
      this.hardwareStatus.receiptPrinter = 'disconnected';
      return false;
    }

    try {
      // Check if Web Serial API is supported
      if (!('serial' in navigator)) {
        throw new Error('Web Serial API not supported');
      }

      const port = await (navigator as any).serial.requestPort();
      await port.open({
        baudRate: this.config.printerBaudRate,
        dataBits: 8,
        stopBits: 1,
        parity: 'none',
      });

      this.serialPort = port;
      this.hardwareStatus.receiptPrinter = 'connected';
      console.log('Printer connected successfully');
      return true;
    } catch (error) {
      console.error('Failed to connect printer:', error);
      this.hardwareStatus.receiptPrinter = 'error';
      return false;
    }
  }

  async disconnectPrinter() {
    if (this.serialPort) {
      try {
        await this.serialPort.close();
        this.serialPort = null;
        this.hardwareStatus.receiptPrinter = 'disconnected';
        console.log('Printer disconnected');
      } catch (error) {
        console.error('Failed to disconnect printer:', error);
        this.hardwareStatus.receiptPrinter = 'error';
      }
    }
  }

  // Auto-print receipts after sales
  async autoPrintReceipt(receiptData: {
    invoiceNumber: string;
    date: string;
    customer?: string;
    items: ReceiptItem[];
    subtotal: number;
    tax: number;
    discount: number;
    total: number;
    notes?: string;
  }): Promise<boolean> {
    if (!this.config.autoPrintReceipts) {
      return false;
    }

    return await this.printReceipt(receiptData);
  }

  async printReceipt(receiptData: {
    invoiceNumber: string;
    date: string;
    customer?: string;
    items: ReceiptItem[];
    subtotal: number;
    tax: number;
    discount: number;
    total: number;
    notes?: string;
  }): Promise<boolean> {
    if (!this.config.enableReceiptPrinter || !this.serialPort) {
      // Fallback to browser print
      this.fallbackBrowserPrint(receiptData);
      return false;
    }

    try {
      const commands = this.generateReceiptCommands(receiptData);
      const writer = this.serialPort.writable?.getWriter();

      if (!writer) {
        throw new Error('Cannot get writer for serial port');
      }

      await writer.write(new TextEncoder().encode(commands));
      await writer.close();

      if (this.printerCallbacks?.onPrintSuccess) {
        this.printerCallbacks.onPrintSuccess();
      }

      console.log('Receipt printed successfully');
      return true;
    } catch (error) {
      console.error('Failed to print receipt:', error);
      if (this.printerCallbacks?.onPrintError) {
        this.printerCallbacks.onPrintError(error instanceof Error ? error.message : 'Unknown error');
      }
      // Fallback to browser print
      this.fallbackBrowserPrint(receiptData);
      return false;
    }
  }

  private generateReceiptCommands(receiptData: any): string {
    let commands = this.INIT_PRINTER;

    // Header
    commands += this.CENTER_ALIGN;
    commands += this.BOLD_ON;
    commands += 'RECEIPT' + this.LF;
    commands += this.BOLD_OFF;
    commands += `Invoice: ${receiptData.invoiceNumber}` + this.LF;
    commands += receiptData.date + this.LF;
    commands += this.LF;

    // Customer
    if (receiptData.customer) {
      commands += `Customer: ${receiptData.customer}` + this.LF;
      commands += this.LF;
    }

    // Items header
    commands += this.LEFT_ALIGN;
    commands += 'Item                    Qty   Price   Total' + this.LF;
    commands += '----------------------------------------' + this.LF;

    // Items
    receiptData.items.forEach((item: any) => {
      const name = item.name.substring(0, 22).padEnd(22);
      const qty = item.quantity.toString().padStart(3);
      const price = item.unitPrice.toFixed(2).padStart(7);
      const total = item.totalPrice.toFixed(2).padStart(7);
      commands += `${name} ${qty} ${price} ${total}` + this.LF;
    });

    commands += this.LF;

    // Totals
    commands += this.RIGHT_ALIGN;
    commands += `Subtotal: $${receiptData.subtotal.toFixed(2)}` + this.LF;
    if (receiptData.tax > 0) {
      commands += `Tax: $${receiptData.tax.toFixed(2)}` + this.LF;
    }
    if (receiptData.discount > 0) {
      commands += `Discount: -$${receiptData.discount.toFixed(2)}` + this.LF;
    }
    commands += this.BOLD_ON;
    commands += `Total: $${receiptData.total.toFixed(2)}` + this.LF;
    commands += this.BOLD_OFF;

    // Notes
    if (receiptData.notes) {
      commands += this.LF;
      commands += `Notes: ${receiptData.notes}` + this.LF;
    }

    // Footer
    commands += this.LF;
    commands += this.CENTER_ALIGN;
    commands += 'Thank you for your business!' + this.LF;
    commands += this.LF;

    // Cut paper
    commands += this.CUT_PAPER;

    return commands;
  }

  private fallbackBrowserPrint(receiptData: {
    invoiceNumber: string;
    date: string;
    customer?: string;
    items: ReceiptItem[];
    subtotal: number;
    tax: number;
    discount: number;
    total: number;
    notes?: string;
  }) {
    // Create a printable receipt window
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const receiptHtml = `
      <html>
        <head>
          <title>Receipt</title>
          <style>
            body { font-family: monospace; font-size: 12px; max-width: 300px; margin: 0 auto; }
            .center { text-align: center; }
            .right { text-align: right; }
            .bold { font-weight: bold; }
            .item { margin: 5px 0; }
          </style>
        </head>
        <body>
          <div class="center bold">RECEIPT</div>
          <div class="center">Invoice: ${receiptData.invoiceNumber}</div>
          <div class="center">${receiptData.date}</div>
          <br>
          ${receiptData.customer ? `<div>Customer: ${receiptData.customer}</div><br>` : ''}
          <div>Item &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; Qty &nbsp; Price &nbsp; Total</div>
          <hr>
          ${receiptData.items.map((item: ReceiptItem) => `
            <div class="item">
              ${item.name.substring(0, 20)} ${item.quantity} $${item.unitPrice.toFixed(2)} $${item.totalPrice.toFixed(2)}
            </div>
          `).join('')}
          <br>
          <div class="right">Subtotal: $${receiptData.subtotal.toFixed(2)}</div>
          ${receiptData.tax > 0 ? `<div class="right">Tax: $${receiptData.tax.toFixed(2)}</div>` : ''}
          ${receiptData.discount > 0 ? `<div class="right">Discount: -$${receiptData.discount.toFixed(2)}</div>` : ''}
          <div class="right bold">Total: $${receiptData.total.toFixed(2)}</div>
          ${receiptData.notes ? `<br><div>Notes: ${receiptData.notes}</div>` : ''}
          <br>
          <div class="center">Thank you for your business!</div>
        </body>
      </html>
    `;

    printWindow.document.write(receiptHtml);
    printWindow.document.close();
    printWindow.print();
  }

  setBarcodeCallbacks(callbacks: BarcodeScannerCallbacks) {
    this.barcodeScannerCallbacks = callbacks;
  }

  setPrinterCallbacks(callbacks: PrinterCallbacks) {
    this.printerCallbacks = callbacks;
  }

  // Cleanup
  destroy() {
    this.stopBarcodeListening();
    this.disconnectPrinter();
    this.hardwareStatus = {
      barcodeScanner: 'disconnected',
      receiptPrinter: 'disconnected',
    };
  }
}

// Singleton instance
export const hardwareService = new HardwareService();
export default hardwareService;