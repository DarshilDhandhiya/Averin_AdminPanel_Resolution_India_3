import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { mongoApi, mongoAuth } from "@/lib/mongodb";
import { Lead, LeadProduct } from "@/types";
import { toast } from "sonner";
import { Combobox } from "@/components/ui/combobox";
import { Plus, Trash2 } from "lucide-react";
import { CustomerFormDialog } from "./CustomerFormDialog";
import { ProductFormDialogInline } from "./ProductFormDialogInline";

interface LeadFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
  editingLead?: Lead | null;
}

interface Customer {
  _id: string;
  name: string;
  phone: string;
  email: string;
}

interface Product {
  _id: string;
  name: string;
  category: string;
  hsnCode: string;
  price: number;
  stock: number;
}

interface ProductSelection {
  productId: string;
  quantity: number;
}

export function LeadFormDialog({ open, onOpenChange, onSuccess, editingLead }: LeadFormDialogProps) {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [showAddCustomer, setShowAddCustomer] = useState(false);
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [productSelections, setProductSelections] = useState<ProductSelection[]>([{ productId: "", quantity: 1 }]);
  const [formData, setFormData] = useState({
    customerId: "",
    status: "Pending" as "Pending" | "Quoted" | "Ordered" | "Completed",
    notes: "",
  });

  useEffect(() => {
    if (open) {
      loadData();
      if (editingLead) {
        setFormData({
          customerId: editingLead.customerId,
          status: editingLead.status,
          notes: editingLead.notes || "",
        });
        // Load products for this lead
        loadLeadProducts(editingLead.id);
      } else {
        setProductSelections([{ productId: "", quantity: 1 }]);
      }
    }
  }, [open, editingLead]);

  const loadData = async () => {
    const { data: { user } } = await mongoAuth.getUser();
    if (!user) return;

    // Load customers and products
    const { data: customersData } = await mongoApi
      .from<any>('customers')
      .select('*');

    const { data: productsData } = await mongoApi
      .from<any>('products')
      .select('*');

    setCustomers((customersData || []).map((c: any) => ({
      _id: c._id,
      name: c.name,
      phone: c.phone,
      email: c.email,
    })));
    setProducts((productsData || []).map((p: any) => ({
      _id: p._id,
      name: p.name,
      category: p.category,
      hsnCode: p.hsnCode,
      price: p.price,
      stock: p.stock,
    })));
  };

  const loadLeadProducts = async (leadId: string) => {
    const { data } = await mongoApi
      .from<any>('lead_products')
      .eq('leadId', leadId)
      .select('*');

    if (data && data.length > 0) {
      setProductSelections(data.map((lp: any) => ({
        productId: lp.productId,
        quantity: lp.quantityOrdered,
      })));
    } else {
      // Fallback to single product if no lead_products exist
      setProductSelections([{ productId: editingLead?.productId || "", quantity: editingLead?.quantityOrdered || 1 }]);
    }
  };

  const handleAddProduct = () => {
    setProductSelections([...productSelections, { productId: "", quantity: 1 }]);
  };

  const handleRemoveProduct = (index: number) => {
    if (productSelections.length > 1) {
      setProductSelections(productSelections.filter((_, i) => i !== index));
    }
  };

  const handleProductChange = (index: number, field: keyof ProductSelection, value: string | number) => {
    const updated = [...productSelections];
    updated[index] = { ...updated[index], [field]: value };
    setProductSelections(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const { data: { user } } = await mongoAuth.getUser();
    if (!user) return;

    const selectedCustomer = customers.find(c => c._id === formData.customerId);
    
    if (!selectedCustomer) {
      toast.error("Please select a customer");
      return;
    }

    const validProducts = productSelections.filter(ps => ps.productId && ps.quantity > 0);
    if (validProducts.length === 0) {
      toast.error("Please add at least one product");
      return;
    }

    // Validate all products exist
    for (const ps of validProducts) {
      if (!products.find(p => p._id === ps.productId)) {
        toast.error("Invalid product selected");
        return;
      }
    }

    try {
      if (editingLead) {
        // Update lead
        const firstProduct = products.find(p => p._id === validProducts[0].productId)!;
        const { error: leadError } = await mongoApi
          .from<any>('leads')
          .eq('_id', editingLead.id)
          .update({
            customerId: selectedCustomer._id,
            customerName: selectedCustomer.name,
            customerEmail: selectedCustomer.email,
            customerPhone: selectedCustomer.phone,
            productId: firstProduct._id,
            productName: firstProduct.name,
            category: firstProduct.category,
            hsnCode: firstProduct.hsnCode,
            quantityOrdered: validProducts[0].quantity,
            availableStock: firstProduct.stock,
            requiredQuantity: Math.max(0, validProducts[0].quantity - firstProduct.stock),
            pricePerUnit: firstProduct.price,
            totalValue: validProducts[0].quantity * firstProduct.price,
            status: formData.status,
            notes: formData.notes,
          });

        if (leadError) throw leadError;

        // Delete old lead_products
        await mongoApi
          .from('lead_products')
          .eq('leadId', editingLead.id)
          .delete();

        // Insert new lead_products
        for (const ps of validProducts) {
          const product = products.find(p => p._id === ps.productId)!;
          await mongoApi
            .from('lead_products')
            .insert({
              leadId: editingLead.id,
              productId: product._id,
              quantityOrdered: ps.quantity,
              availableStock: product.stock,
              requiredQuantity: Math.max(0, ps.quantity - product.stock),
              pricePerUnit: product.price,
              totalValue: ps.quantity * product.price,
            });
        }

        toast.success("Lead updated successfully!");
      } else {
        // Create new lead
        const firstProduct = products.find(p => p._id === validProducts[0].productId)!;
        const leadId = `LEAD-${Date.now()}`;

        const { data: newLead, error: leadError } = await mongoApi
          .from('leads')
          .insert({
            leadId: leadId,
            customerId: selectedCustomer._id,
            customerName: selectedCustomer.name,
            customerEmail: selectedCustomer.email,
            customerPhone: selectedCustomer.phone,
            productId: firstProduct._id,
            productName: firstProduct.name,
            category: firstProduct.category,
            hsnCode: firstProduct.hsnCode,
            quantityOrdered: validProducts[0].quantity,
            availableStock: firstProduct.stock,
            requiredQuantity: Math.max(0, validProducts[0].quantity - firstProduct.stock),
            pricePerUnit: firstProduct.price,
            totalValue: validProducts[0].quantity * firstProduct.price,
            status: formData.status,
            notes: formData.notes,
            userId: user._id,
            createdBy: user._id,
          });

        if (leadError) throw leadError;

        // Insert lead_products
        const insertedLeadId = (newLead as any)?._id || leadId;
        for (const ps of validProducts) {
          const product = products.find(p => p._id === ps.productId)!;
          await mongoApi
            .from('lead_products')
            .insert({
              leadId: insertedLeadId,
              productId: product._id,
              quantityOrdered: ps.quantity,
              availableStock: product.stock,
              requiredQuantity: Math.max(0, ps.quantity - product.stock),
              pricePerUnit: product.price,
              totalValue: ps.quantity * product.price,
            });
        }

        toast.success("Lead added successfully!");
      }
      
      setFormData({ 
        customerId: "",
        status: "Pending",
        notes: "",
      });
      setProductSelections([{ productId: "", quantity: 1 }]);
      onOpenChange(false);
      onSuccess?.();
    } catch (error: any) {
      toast.error(error.message || "Failed to save lead");
    }
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="bg-card border-border max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-foreground">{editingLead ? "Edit Lead" : "Add New Lead"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label>Customer *</Label>
              <div className="flex gap-2">
                <div className="flex-1">
                  <Combobox
                    options={customers.map(c => ({ value: c._id, label: `${c.name} (${c.phone})` }))}
                    value={formData.customerId}
                    onValueChange={(value) => setFormData({ ...formData, customerId: value })}
                    placeholder="Select customer"
                    searchPlaceholder="Search customers..."
                  />
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setShowAddCustomer(true)}
                  className="border-primary text-primary hover:bg-primary/10"
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <Label>Products *</Label>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setShowAddProduct(true)}
                    className="border-primary text-primary hover:bg-primary/10 h-7"
                  >
                    <Plus className="w-3 h-3 mr-1" />
                    Add New Product
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleAddProduct}
                    className="border-primary text-primary hover:bg-primary/10 h-7"
                  >
                    <Plus className="w-3 h-3 mr-1" />
                    Add Product
                  </Button>
                </div>
              </div>
              <div className="space-y-2">
                {productSelections.map((selection, index) => (
                  <Card key={index} className="p-3 bg-secondary/50 border-border">
                    <div className="flex gap-2">
                      <div className="flex-1">
                        <Label className="text-xs">Product</Label>
                        <Combobox
                          options={products.map(p => ({ value: p._id, label: `${p.name} - Stock: ${p.stock} (${p.category})` }))}
                          value={selection.productId}
                          onValueChange={(value) => handleProductChange(index, 'productId', value)}
                          placeholder="Select product"
                          searchPlaceholder="Search products..."
                        />
                      </div>
                      <div className="w-28">
                        <Label className="text-xs">Quantity</Label>
                        <Input
                          type="number"
                          min="1"
                          value={selection.quantity}
                          onChange={(e) => handleProductChange(index, 'quantity', parseInt(e.target.value) || 1)}
                          className="bg-card border-border h-9"
                        />
                      </div>
                      {productSelections.length > 1 && (
                        <div className="flex items-end">
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => handleRemoveProduct(index)}
                            className="h-9 w-9 p-0 text-destructive"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      )}
                    </div>
                  </Card>
                ))}
              </div>
            </div>

            <div>
              <Label htmlFor="status">Status</Label>
              <Select value={formData.status} onValueChange={(value: any) => setFormData({ ...formData, status: value })}>
                <SelectTrigger className="bg-secondary border-border">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-popover border-border">
                  <SelectItem value="Pending">Pending</SelectItem>
                  <SelectItem value="Quoted">Quoted</SelectItem>
                  <SelectItem value="Ordered">Ordered</SelectItem>
                  <SelectItem value="Completed">Completed</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                id="notes"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                className="bg-secondary border-border"
                rows={3}
              />
            </div>

            <div className="flex justify-end gap-2 pt-4">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" className="bg-gradient-primary">{editingLead ? "Update Lead" : "Add Lead"}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
      
      <CustomerFormDialog 
        open={showAddCustomer} 
        onOpenChange={setShowAddCustomer}
        onSuccess={() => {
          loadData();
        }}
      />
      
      <ProductFormDialogInline 
        open={showAddProduct} 
        onOpenChange={setShowAddProduct}
        onSuccess={() => {
          loadData();
        }}
      />
    </>
  );
}
