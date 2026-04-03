// MongoDB-compatible types for the application
// These mirror your database collections

export interface MongoDocument {
  _id: string;
  createdAt: string;
  updatedAt?: string;
}

export interface User extends MongoDocument {
  email: string;
  username: string;
  passwordHash?: string; // Never expose to client
  role: 'admin' | 'user';
  isActive: boolean;
}

export interface Profile extends MongoDocument {
  userId: string;
  username: string;
  email: string;
}

export interface UserRole extends MongoDocument {
  userId: string;
  role: 'admin' | 'user';
  isActive: boolean;
}

export interface Customer extends MongoDocument {
  userId: string;
  name: string;
  companyName?: string;
  email: string;
  phone: string;
  address: string;
  gstNo?: string;
  createdBy?: string;
  updatedBy?: string;
}

export interface Category extends MongoDocument {
  name: string;
  description?: string;
  image?: string;
  filters?: string[];
  createdBy?: string;
  updatedBy?: string;
}

export interface Product extends MongoDocument {
  userId: string;
  name: string;
  category: string;
  company?: string;
  hsnCode: string;
  barcodeNo?: string;
  price: number;
  stock: number;
  unit: string;
  shortDescription?: string;
  technicalSpecification?: string;
  availability: 'In Stock' | 'Ready to Ship' | 'Out of Stock' | 'Pre-Order';
  onSale?: boolean;
  saleDiscount?: number;
  images?: string[];
  quantityPricing?: { quantity: number; price: number }[];
  certifications?: string[];
  filterValues?: Record<string, string>;
  createdBy?: string;
  updatedBy?: string;
}

export interface Supplier extends MongoDocument {
  userId: string;
  companyName: string;
  contactPerson: string;
  phone: string;
  email: string;
  address: string;
  productCategories?: string[];
  gstNo?: string;
  panNo?: string;
  rating?: number;
  notes?: string;
  lastInteraction?: string;
  createdBy?: string;
  updatedBy?: string;
}

export interface SupplierContact extends MongoDocument {
  supplierId: string;
  name: string;
  phone: string;
  email?: string;
  isPrimary?: boolean;
}

export interface Lead extends MongoDocument {
  userId: string;
  leadId: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  productId: string;
  productName: string;
  category: string;
  hsnCode: string;
  pricePerUnit: number;
  quantityOrdered: number;
  availableStock: number;
  requiredQuantity: number;
  totalValue: number;
  status: 'Pending' | 'Quoted' | 'Ordered' | 'Completed';
  notes?: string;
  assignedTo?: string;
  dueDate?: string;
  createdBy?: string;
  updatedBy?: string;
}

export interface LeadProduct extends MongoDocument {
  leadId: string;
  productId: string;
  quantityOrdered: number;
  availableStock: number;
  requiredQuantity: number;
  pricePerUnit: number;
  totalValue: number;
}

export interface Quotation extends MongoDocument {
  userId: string;
  quotationNo: string;
  date: string;
  referenceNo?: string;
  leadId?: string;
  customerId: string;
  customerName: string;
  customerEmail?: string;
  customerPhone?: string;
  endUser?: string;
  subject: string;
  assignedSalesperson?: string;
  items: QuotationItem[];
  subtotal: number;
  gstPercentage: number;
  gst: number;
  discount?: number;
  total: number;
  status: 'Draft' | 'Sent' | 'Accepted' | 'Rejected';
  notes?: string;
  preparedBy: string;
  contactNumber: string;
  companyName: string;
  companyEmail: string;
  termsConditions: Record<string, string>;
  attachments?: string[];
  revisionNo?: number;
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

export interface Order extends MongoDocument {
  userId: string;
  orderNo: string;
  quotationId?: string;
  customerId: string;
  customerName: string;
  items: QuotationItem[];
  subtotal: number;
  gst: number;
  total: number;
  paymentAmount: number;
  paymentStatus: 'Pending' | 'Partial' | 'Paid';
  orderStatus: 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';
  invoiceNo?: string;
  shippedNo?: string;
  createdBy?: string;
  updatedBy?: string;
}

export interface Notification extends MongoDocument {
  userId: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error' | 'lead_assigned';
  link?: string;
  read: boolean;
}

export interface PriceList extends MongoDocument {
  userId: string;
  name: string;
  description?: string;
  imageUrl: string;
  documentUrl: string;
  documentName: string;
  documentType: string;
  documentSize: number;
  createdBy?: string;
  updatedBy?: string;
}

export interface QuotationFile extends MongoDocument {
  userId: string;
  fileName: string;
  fileUrl: string;
  fileType: string;
  fileSize: number;
  description?: string;
  tags?: string[];
  createdBy?: string;
  updatedBy?: string;
}

export interface ProductGroup extends MongoDocument {
  userId: string;
  seriesName: string;
  description?: string;
  specTableData: {
    columns: string[];
    rows: Record<string, string>[];
  };
  createdBy?: string;
  updatedBy?: string;
}

export interface AuditLog extends MongoDocument {
  userId: string;
  action: 'INSERT' | 'UPDATE' | 'DELETE';
  tableName: string;
  recordId?: string;
  oldData?: Record<string, unknown>;
  newData?: Record<string, unknown>;
  ipAddress?: string;
  userAgent?: string;
}
