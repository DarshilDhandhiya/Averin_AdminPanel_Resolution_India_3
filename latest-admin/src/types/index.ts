export interface Customer {
  id: string;
  name: string;
  companyName?: string;
  email: string;
  phone: string;
  address: string;
  gstNo?: string;
  createdAt: string;
  updatedAt?: string;
  createdBy?: string;
  updatedBy?: string;
}

export interface Category {
  id: string;
  name: string;
  description?: string;
  image?: string;
  filters: string[];
  createdAt: string;
  updatedAt?: string;
  createdBy?: string;
  updatedBy?: string;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  company?: string;
  hsnCode: string;
  barcodeNo?: string;
  price: number;
  stock: number;
  unit: string;
  images?: string[];
  shortDescription?: string;
  technicalSpecification?: string;
  availability: 'In Stock' | 'Ready to Ship' | 'Out of Stock' | 'Pre-Order';
  onSale?: boolean;
  saleDiscount?: number;
  quantityPricing?: { quantity: number; price: number }[];
  certifications?: string[];
  filterValues?: Record<string, string>;
  createdAt: string;
  updatedAt?: string;
  createdBy?: string;
  updatedBy?: string;
}

export interface SupplierContact {
  id: string;
  supplierId: string;
  name: string;
  phone: string;
  email?: string;
  isPrimary: boolean;
  createdAt: string;
}

export interface Supplier {
  id: string;
  companyName: string;
  contactPerson: string;
  phone: string;
  email: string;
  address: string;
  productCategories: string[];
  gstNo?: string;
  panNo?: string;
  rating: number;
  lastInteraction?: string;
  notes?: string;
  contacts?: SupplierContact[];
  createdAt: string;
  updatedAt?: string;
  createdBy?: string;
  updatedBy?: string;
}

export interface QuotationItem {
  productId: string;
  productName: string;
  description?: string;
  quantity: number;
  rate: number;
  amount: number;
}

export interface Quotation {
  id: string;
  quotationNo: string;
  date: string;
  referenceNo?: string;
  leadId?: string;
  subject: string;
  customerId: string;
  customerName: string;
  customerEmail?: string;
  customerPhone?: string;
  endUser?: string;
  assignedSalesperson?: string;
  items: QuotationItem[];
  subtotal: number;
  gst: number;
  gstPercentage: number;
  total: number;
  discount?: number;
  notes?: string;
  termsConditions: {
    gst: string;
    payment: string;
    freight: string;
    validity: string;
    delivery: string;
    additionalTerms?: string;
  };
  preparedBy: string;
  contactNumber: string;
  companyName: string;
  companyEmail: string;
  status: 'Draft' | 'Sent' | 'Approved' | 'Rejected' | 'Converted';
  attachments?: string[];
  revisionNo?: number;
  createdAt: string;
  updatedAt?: string;
  createdBy?: string;
  updatedBy?: string;
}

export interface Order {
  id: string;
  orderNo: string;
  quotationId?: string;
  customerId: string;
  customerName: string;
  items: QuotationItem[];
  subtotal: number;
  gst: number;
  total: number;
  paymentStatus: 'Pending' | 'Partial' | 'Paid';
  paymentAmount: number;
  orderStatus: 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';
  shippedNo?: string;
  invoiceNo?: string;
  createdAt: string;
  updatedAt?: string;
  createdBy?: string;
  updatedBy?: string;
}

export interface LeadProduct {
  id: string;
  leadId: string;
  productId: string;
  productName: string;
  category: string;
  hsnCode: string;
  quantityOrdered: number;
  availableStock: number;
  requiredQuantity: number;
  pricePerUnit: number;
  totalValue: number;
}

export interface Lead {
  id: string;
  leadId: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  productId: string;
  productName: string;
  category: string;
  hsnCode: string;
  quantityOrdered: number;
  availableStock: number;
  requiredQuantity: number;
  pricePerUnit: number;
  totalValue: number;
  status: 'Pending' | 'Quoted' | 'Ordered' | 'Completed';
  notes?: string;
  products?: LeadProduct[];
  assignedTo?: string;
  assignedToName?: string;
  dueDate?: string;
  createdAt: string;
  updatedAt?: string;
  createdBy?: string;
  updatedBy?: string;
}

export interface User {
  id: string;
  username: string;
  email: string;
  password: string;
  role: 'admin' | 'user';
  createdAt: string;
}
