import { z } from "zod";

// Common validation patterns
const phoneRegex = /^[0-9]{10}$/;
const gstRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;

// Custom error messages
const requiredMessage = "This field is required";
const invalidEmailMessage = "Please enter a valid email address";
const invalidPhoneMessage = "Please enter a valid 10-digit phone number";

// Customer validation schema
export const customerSchema = z.object({
  name: z.string()
    .min(1, requiredMessage)
    .max(100, "Name must be less than 100 characters")
    .trim(),
  companyName: z.string().max(100).optional().or(z.literal("")),
  email: z.string()
    .email(invalidEmailMessage)
    .max(255)
    .optional()
    .or(z.literal("")),
  phone: z.string()
    .min(1, requiredMessage)
    .regex(phoneRegex, invalidPhoneMessage),
  address: z.string().max(500).optional().or(z.literal("")),
  gstNo: z.string()
    .regex(gstRegex, "Please enter a valid GST number (e.g., 22AAAAA0000A1Z5)")
    .optional()
    .or(z.literal("")),
});

// Category validation schema
export const categorySchema = z.object({
  name: z.string()
    .min(1, requiredMessage)
    .max(100, "Category name must be less than 100 characters")
    .trim(),
  description: z.string().max(500).optional().or(z.literal("")),
});

// Product validation schema
export const productSchema = z.object({
  name: z.string()
    .min(1, requiredMessage)
    .max(200, "Product name must be less than 200 characters")
    .trim(),
  category: z.string().min(1, "Please select a category"),
  company: z.string().max(100).optional().or(z.literal("")),
  hsnCode: z.string()
    .min(1, requiredMessage)
    .max(20, "HSN code must be less than 20 characters"),
  price: z.number()
    .min(0, "Price must be 0 or greater")
    .max(99999999, "Price is too high"),
  stock: z.number()
    .int("Stock must be a whole number")
    .min(0, "Stock cannot be negative"),
  unit: z.string().min(1, requiredMessage).max(50),
  shortDescription: z.string().max(500).optional().or(z.literal("")),
  technicalSpecification: z.string().max(5000).optional().or(z.literal("")),
  availability: z.enum(["In Stock", "Ready to Ship", "Out of Stock", "Pre-Order"]),
});

// Supplier validation schema
export const supplierSchema = z.object({
  companyName: z.string()
    .min(1, requiredMessage)
    .max(200, "Company name must be less than 200 characters")
    .trim(),
  address: z.string().max(500).optional().or(z.literal("")),
  gstNo: z.string()
    .regex(gstRegex, "Please enter a valid GST number")
    .optional()
    .or(z.literal("")),
  panNo: z.string()
    .regex(panRegex, "Please enter a valid PAN number (e.g., AAAAA0000A)")
    .optional()
    .or(z.literal("")),
  rating: z.number().min(1).max(5),
  notes: z.string().max(1000).optional().or(z.literal("")),
});

// Supplier contact validation schema
export const supplierContactSchema = z.object({
  name: z.string()
    .min(1, requiredMessage)
    .max(100, "Name must be less than 100 characters")
    .trim(),
  phone: z.string()
    .min(1, requiredMessage)
    .regex(phoneRegex, invalidPhoneMessage),
  email: z.string()
    .email(invalidEmailMessage)
    .optional()
    .or(z.literal("")),
});

// Lead validation schema
export const leadSchema = z.object({
  customerId: z.string().min(1, "Please select a customer"),
  productId: z.string().min(1, "Please select a product"),
  quantityOrdered: z.number()
    .int("Quantity must be a whole number")
    .min(1, "Quantity must be at least 1"),
  pricePerUnit: z.number().min(0, "Price must be 0 or greater"),
  status: z.enum(["Pending", "In Progress", "Quoted", "Won", "Lost"]),
  notes: z.string().max(2000).optional().or(z.literal("")),
  dueDate: z.string().optional().or(z.literal("")),
});

// Quotation validation schema
export const quotationSchema = z.object({
  customerId: z.string().min(1, "Please select a customer"),
  subject: z.string()
    .min(1, requiredMessage)
    .max(200, "Subject must be less than 200 characters"),
  preparedBy: z.string().min(1, requiredMessage).max(100),
  contactNumber: z.string()
    .min(1, requiredMessage)
    .regex(phoneRegex, invalidPhoneMessage),
  companyName: z.string().min(1, requiredMessage).max(200),
  companyEmail: z.string().email(invalidEmailMessage),
  gstPercentage: z.number().min(0).max(100),
});

// Order validation schema
export const orderSchema = z.object({
  orderNo: z.string().min(1, requiredMessage),
  customerId: z.string().min(1, "Please select a customer"),
  paymentStatus: z.enum(["Pending", "Partial", "Paid"]),
  orderStatus: z.enum(["Processing", "Confirmed", "Shipped", "Delivered", "Cancelled"]),
  shippedNo: z.string().max(100).optional().or(z.literal("")),
  invoiceNo: z.string().max(100).optional().or(z.literal("")),
});

// Validation helper function
export function validateForm<T>(
  schema: z.ZodSchema<T>,
  data: unknown
): { success: true; data: T } | { success: false; errors: Record<string, string> } {
  const result = schema.safeParse(data);
  
  if (result.success) {
    return { success: true, data: result.data };
  }
  
  const errors: Record<string, string> = {};
  result.error.errors.forEach((err) => {
    const path = err.path.join(".");
    if (!errors[path]) {
      errors[path] = err.message;
    }
  });
  
  return { success: false, errors };
}

// Check for duplicate helper - MongoDB version
export async function checkDuplicate(
  mongoApi: any,
  table: string,
  field: string,
  value: string,
  userId?: string,
  excludeId?: string
): Promise<boolean> {
  let query = mongoApi.from(table);
  
  // Add field filter (case-insensitive match)
  query = query.eq(field, value);
  
  if (userId) {
    query = query.eq("userId", userId);
  }
  
  const { data } = await query.limit(1).select();
  
  if (data?.length && excludeId && data[0]._id === excludeId) {
    return false;
  }
  
  return data?.length > 0;
}
