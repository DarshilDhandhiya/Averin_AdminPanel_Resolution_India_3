import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { mongoApi, mongoAuth } from "@/lib/mongodb";
import { SupplierContact } from "@/types";
import { toast } from "sonner";
import { Pencil, Trash2, Star, Plus } from "lucide-react";

interface SupplierFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
  editingSupplier?: {
    id: string;
    company_name: string;
    contact_person: string;
    phone: string;
    email: string;
    address: string;
    product_categories: string[];
    gst_no?: string;
    pan_no?: string;
    rating: number;
    notes?: string;
  } | null;
  existingContacts?: Array<{ name: string; phone: string; email: string }>;
}

export function SupplierFormDialog({ open, onOpenChange, onSuccess, editingSupplier, existingContacts }: SupplierFormDialogProps) {
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [contacts, setContacts] = useState<Array<{ name: string; phone: string; email: string; isEditing?: boolean }>>([
    { name: "", phone: "", email: "" }
  ]);
  const [formData, setFormData] = useState({
    companyName: "",
    address: "",
    gstNo: "",
    panNo: "",
    rating: 5,
    notes: "",
  });

  useEffect(() => {
    if (open) {
      loadCategories();
      
      // Preload data when editing
      if (editingSupplier) {
        setFormData({
          companyName: editingSupplier.company_name,
          address: editingSupplier.address,
          gstNo: editingSupplier.gst_no || "",
          panNo: editingSupplier.pan_no || "",
          rating: editingSupplier.rating,
          notes: editingSupplier.notes || "",
        });
        setSelectedCategories(editingSupplier.product_categories || []);
        
        if (existingContacts && existingContacts.length > 0) {
          setContacts(existingContacts);
        }
      } else {
        // Reset form when adding new
        setFormData({
          companyName: "",
          address: "",
          gstNo: "",
          panNo: "",
          rating: 5,
          notes: "",
        });
        setSelectedCategories([]);
        setContacts([{ name: "", phone: "", email: "" }]);
      }
    }
  }, [open, editingSupplier, existingContacts]);

  const loadCategories = async () => {
    const { data } = await mongoApi.from<any>('categories').select('*');
    if (data) {
      setCategories(data.map((c: any) => c.name));
    }
  };

  const handleAddContact = () => {
    setContacts([...contacts, { name: "", phone: "", email: "" }]);
  };

  const handleRemoveContact = (index: number) => {
    if (contacts.length > 1) {
      setContacts(contacts.filter((_, i) => i !== index));
    }
  };

  const handleContactChange = (index: number, field: string, value: string) => {
    const updated = [...contacts];
    updated[index] = { ...updated[index], [field]: value };
    setContacts(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const { data: { user } } = await mongoAuth.getUser();
    if (!user) return;

    // Validate at least one contact
    const validContacts = contacts.filter(c => c.name.trim() && c.phone.trim());
    if (validContacts.length === 0) {
      toast.error("Please add at least one contact person");
      return;
    }

    if (editingSupplier) {
      // Update mode
      const { error: supplierError } = await mongoApi
        .from<any>('suppliers')
        .eq('_id', editingSupplier.id)
        .update({
          companyName: formData.companyName,
          contactPerson: validContacts[0].name,
          phone: validContacts[0].phone,
          email: validContacts[0].email || "",
          address: formData.address,
          gstNo: formData.gstNo,
          panNo: formData.panNo,
          productCategories: selectedCategories,
          rating: formData.rating,
          notes: formData.notes,
        });

      if (supplierError) {
        toast.error(supplierError.message);
        return;
      }

      // Delete existing contacts and insert new ones
      await mongoApi
        .from('supplier_contacts')
        .eq('supplierId', editingSupplier.id)
        .delete();

      for (let i = 0; i < validContacts.length; i++) {
        const contact = validContacts[i];
        await mongoApi
          .from('supplier_contacts')
          .insert({
            supplierId: editingSupplier.id,
            name: contact.name,
            phone: contact.phone,
            email: contact.email || null,
            isPrimary: i === 0,
          });
      }

      toast.success("Supplier updated successfully!");
    } else {
      // Check for duplicate phone number
      const { data: existingSupplier } = await mongoApi
        .from<any>('suppliers')
        .eq('phone', validContacts[0].phone)
        .single();
      
      if (existingSupplier) {
        toast.error("A supplier with this phone number already exists!");
        return;
      }

      // Insert supplier
      const { data: newSupplier, error: supplierError } = await mongoApi
        .from('suppliers')
        .insert({
          companyName: formData.companyName,
          contactPerson: validContacts[0].name,
          phone: validContacts[0].phone,
          email: validContacts[0].email,
          address: formData.address,
          gstNo: formData.gstNo,
          panNo: formData.panNo,
          productCategories: selectedCategories,
          rating: formData.rating,
          notes: formData.notes,
          userId: user._id,
          createdBy: user._id,
        });

      if (supplierError) {
        toast.error(supplierError.message);
        return;
      }

      // Insert contact persons
      const supplierId = (newSupplier as any)?._id;
      for (let i = 0; i < validContacts.length; i++) {
        const contact = validContacts[i];
        await mongoApi
          .from('supplier_contacts')
          .insert({
            supplierId: supplierId,
            name: contact.name,
            phone: contact.phone,
            email: contact.email || null,
            isPrimary: i === 0,
          });
      }
      
      toast.success("Supplier added successfully!");
    }
    
    setFormData({ 
      companyName: "", 
      address: "", 
      gstNo: "", 
      panNo: "", 
      rating: 5,
      notes: "" 
    });
    setContacts([{ name: "", phone: "", email: "" }]);
    setSelectedCategories([]);
    onOpenChange(false);
    onSuccess?.();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-card border-border max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-foreground">
            {editingSupplier ? "Edit Supplier" : "Add New Supplier"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            <div>
              <Label htmlFor="companyName" className="text-foreground">Company Name *</Label>
              <Input
                id="companyName"
                value={formData.companyName}
                onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                required
                className="bg-secondary border-border"
              />
            </div>
            <div>
              <Label htmlFor="address" className="text-foreground">Address</Label>
              <Input
                id="address"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                className="bg-secondary border-border"
              />
            </div>
          </div>

          {/* Contact Persons Table */}
          <div className="space-y-3">
            <Label className="text-foreground">Contact Person:</Label>
            <div className="border border-border rounded-lg overflow-hidden">
              <table className="w-full">
                <thead className="bg-secondary">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-medium text-foreground border-r border-border">Name</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-foreground border-r border-border">Phone</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-foreground border-r border-border">Email(Optional)</th>
                    <th className="px-4 py-3 text-center text-sm font-medium text-foreground w-24">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {contacts.map((contact, index) => (
                    <tr key={index} className="border-t border-border">
                      <td className="px-4 py-2 border-r border-border">
                        <Input
                          value={contact.name}
                          onChange={(e) => handleContactChange(index, 'name', e.target.value)}
                          className="bg-card border-border h-9"
                          placeholder="Name"
                        />
                      </td>
                      <td className="px-4 py-2 border-r border-border">
                        <Input
                          value={contact.phone}
                          onChange={(e) => handleContactChange(index, 'phone', e.target.value)}
                          className="bg-card border-border h-9"
                          placeholder="Phone"
                        />
                      </td>
                      <td className="px-4 py-2 border-r border-border">
                        <Input
                          type="email"
                          value={contact.email}
                          onChange={(e) => handleContactChange(index, 'email', e.target.value)}
                          className="bg-card border-border h-9"
                          placeholder="Email"
                        />
                      </td>
                      <td className="px-4 py-2">
                        <div className="flex justify-center gap-2">
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => handleRemoveContact(index)}
                            className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                            disabled={contacts.length === 1}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Button
              type="button"
              variant="outline"
              onClick={handleAddContact}
              className="w-full border-primary text-primary hover:bg-primary/10"
            >
              + Add New Contact
            </Button>
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <Label htmlFor="categories" className="text-foreground">Product Categories</Label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowAddCategory(!showAddCategory)}
                className="border-primary text-primary hover:bg-primary/10"
              >
                <Plus className="w-4 h-4 mr-1" />
                Add Category
              </Button>
            </div>
            
            {showAddCategory && (
              <div className="mb-3 flex gap-2">
                <Input
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  className="bg-secondary border-border text-foreground"
                  placeholder="New category name"
                />
                <Button
                  type="button"
                  size="sm"
                  onClick={async () => {
                    if (!newCategoryName.trim()) {
                      toast.error("Category name is required");
                      return;
                    }

                    const { data: existing } = await mongoApi
                      .from<any>('categories')
                      .select('*');
                    
                    const exists = (existing || []).some((c: any) => 
                      c.name.toLowerCase() === newCategoryName.trim().toLowerCase()
                    );
                    
                    if (exists) {
                      toast.error("A category with this name already exists!");
                      return;
                    }

                    const { error } = await mongoApi
                      .from('categories')
                      .insert({
                        name: newCategoryName.trim(),
                        filters: [],
                      });

                    if (error) {
                      toast.error("Failed to add category");
                      return;
                    }

                    setCategories([...categories, newCategoryName.trim()]);
                    setSelectedCategories([...selectedCategories, newCategoryName.trim()]);
                    setNewCategoryName("");
                    setShowAddCategory(false);
                    toast.success("Category added successfully");
                  }}
                  className="bg-gradient-primary hover:opacity-90 text-primary-foreground"
                >
                  Add
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setShowAddCategory(false);
                    setNewCategoryName("");
                  }}
                  className="border-border"
                >
                  Cancel
                </Button>
              </div>
            )}
            
            <div className="grid grid-cols-2 gap-3 p-4 bg-secondary/50 border border-border rounded-lg">
              {categories.map((category) => (
                <div key={category} className="flex items-center space-x-2">
                  <Checkbox
                    id={category}
                    checked={selectedCategories.includes(category)}
                    onCheckedChange={(checked) => {
                      if (checked) {
                        setSelectedCategories([...selectedCategories, category]);
                      } else {
                        setSelectedCategories(selectedCategories.filter(c => c !== category));
                      }
                    }}
                  />
                  <label htmlFor={category} className="text-sm text-foreground cursor-pointer">
                    {category}
                  </label>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="gstNo" className="text-foreground">GST No.</Label>
              <Input
                id="gstNo"
                value={formData.gstNo}
                onChange={(e) => setFormData({ ...formData, gstNo: e.target.value })}
                className="bg-secondary border-border"
                placeholder="22AAAAA0000A1Z5"
              />
            </div>
            <div>
              <Label htmlFor="panNo" className="text-foreground">PAN No.</Label>
              <Input
                id="panNo"
                value={formData.panNo}
                onChange={(e) => setFormData({ ...formData, panNo: e.target.value })}
                className="bg-secondary border-border"
                placeholder="AAAAA0000A"
              />
            </div>
          </div>

          {/* Rating */}
          <div className="flex items-center gap-4">
            <Label className="text-foreground">Rating (1-5)</Label>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <Button
                  key={star}
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setFormData({ ...formData, rating: star })}
                  className={`w-10 h-10 ${formData.rating >= star ? 'bg-primary text-primary-foreground' : 'bg-secondary'}`}
                >
                  <Star className="w-4 h-4" fill={formData.rating >= star ? "currentColor" : "none"} />
                </Button>
              ))}
            </div>
          </div>

          <div>
            <Label htmlFor="notes" className="text-foreground">Notes</Label>
            <Input
              id="notes"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="bg-secondary border-border"
              placeholder="Additional notes..."
            />
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" className="bg-gradient-primary">
              {editingSupplier ? "Update Supplier" : "Add Supplier"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
