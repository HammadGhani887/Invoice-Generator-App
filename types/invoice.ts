export interface InvoiceItem {
    id: string;
    name: string;
    description?: string;
    quantity: number;
    price: number;
    total: number;
  }
  
  export interface Client {
    name: string;
    email: string;
    phone: string;
    address?: string;
  }
  
  export type InvoiceStatus = 'draft' | 'pending' | 'paid' | 'overdue';
  
  export interface Invoice {
    id: string;
    invoiceNumber: string;
    client: Client;
    items: InvoiceItem[];
    subtotal: number;
    taxPercentage: number;
    taxAmount: number;
    discountPercentage: number;
    discountAmount: number;
    total: number;
    notes?: string;
    status: InvoiceStatus;
    invoiceDate: string;
    dueDate: string;
    createdAt: string;
    updatedAt: string;
  }
  
  export interface BusinessSettings {
    companyName: string;
    companyEmail: string;
    companyPhone: string;
    companyAddress: string;
    companyLogo?: string;
    currency: string;
    taxLabel: string;
    primaryColor: string;
  }
  
  export interface InvoiceStatistics {
    totalInvoices: number;
    paidInvoices: number;
    pendingInvoices: number;
    overdueInvoices: number;
    draftInvoices: number;
    totalRevenue: number;
    pendingRevenue: number;
    overdueRevenue: number;
  }
  