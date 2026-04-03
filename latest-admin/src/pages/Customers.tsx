import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Search, Plus, Edit2, Trash2, Mail, Phone } from "lucide-react";
import { Customer } from "@/types";
import { toast } from "sonner";
import { mongoApi } from "@/lib/mongodb";
import { useAuth } from "@/contexts/AuthContext";
import { PageLoading } from "@/components/ui/loading-spinner";
import { EmptyCustomers, EmptySearch } from "@/components/ui/empty-state";
import { FormField } from "@/components/ui/form-error";
import { customerSchema, validateForm } from "@/lib/validations";
import { usePagination } from "@/hooks/usePagination";
import { DataTablePagination } from "@/components/ui/data-table-pagination";
import { useUserProfiles } from "@/hooks/useUserProfiles";
import { AuditTableHeaders, AuditTableCells } from "@/components/AuditInfo";
import { BulkDeleteButton } from "@/components/BulkDeleteButton";
import { Checkbox } from "@/components/ui/checkbox";

const Customers = () => {
  const { user } = useAuth();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [updateConfirmOpen, setUpdateConfirmOpen] = useState(false);
  const [pendingUpdate, setPendingUpdate] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const { getUserName } = useUserProfiles();

  const [formData, setFormData] = useState({
    name: "",
    companyName: "",
    email: "",
    phone: "",
    address: "",
    gstNo: "",
  });

  useEffect(() => {
    if (user) {
      loadCustomers();
    }
  }, [user]);

  const loadCustomers = async () => {
    if (!user) return;
    try {
      setLoading(true);
      const { data, error } = await mongoApi
        .from<any>('customers')
        .eq('userId', user._id)
        .select('*');

      if (error) {
        toast.error('Failed to load customers');
        return;
      }

      if (data) {
        setCustomers(data.map((c: any) => ({
          id: c._id,
          name: c.name,
          companyName: c.companyName || '',
          email: c.email,
          phone: c.phone,
          address: c.address,
          gstNo: c.gstNo || '',
          createdAt: c.createdAt,
          updatedAt: c.updatedAt || undefined,
          createdBy: c.createdBy || undefined,
          updatedBy: c.updatedBy || undefined,
        })));
      }
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({ name: "", companyName: "", email: "", phone: "", address: "", gstNo: "" });
    setEditingCustomer(null);
    setFormErrors({});
  };

  const handleOpenModal = (customer?: Customer) => {
    if (customer) {
      setEditingCustomer(customer);
      setFormData({
        name: customer.name,
        companyName: customer.companyName || "",
        email: customer.email,
        phone: customer.phone,
        address: customer.address,
        gstNo: customer.gstNo || "",
      });
    } else {
      resetForm();
    }
    setIsModalOpen(true);
  };

  const handleSave = async () => {
    if (!user) return;
    
    const cleanPhone = formData.phone.replace(/[^0-9]/g, '');
    const dataToValidate = { ...formData, phone: cleanPhone };
    
    const validation = validateForm(customerSchema, dataToValidate);
    if (!validation.success) {
      const errors = (validation as { success: false; errors: Record<string, string> }).errors;
      setFormErrors(errors);
      const firstError = Object.values(errors)[0];
      toast.error(firstError as string);
      return;
    }
    
    setFormErrors({});
    setSaving(true);

    try {
      // Check for duplicate phone
      if (!editingCustomer || editingCustomer.phone !== cleanPhone) {
        const { data: existing } = await mongoApi
          .from<any>('customers')
          .eq('userId', user._id)
          .eq('phone', cleanPhone)
          .select('*');
        
        if (existing && existing.length > 0 && existing[0]._id !== editingCustomer?.id) {
          setFormErrors({ phone: "A customer with this phone number already exists" });
          toast.error("A customer with this phone number already exists!");
          return;
        }
      }

      if (editingCustomer) {
        setPendingUpdate({ id: editingCustomer.id, data: { ...formData, phone: cleanPhone } });
        setUpdateConfirmOpen(true);
      } else {
        const { error } = await mongoApi
          .from('customers')
          .insert({
            name: formData.name,
            companyName: formData.companyName || null,
            email: formData.email || "",
            phone: cleanPhone,
            address: formData.address || "",
            gstNo: formData.gstNo || null,
            userId: user._id,
            createdBy: user._id,
          });

        if (error) {
          toast.error("Failed to add customer");
          return;
        }

        toast.success("Customer added successfully");
        setIsModalOpen(false);
        resetForm();
        loadCustomers();
      }
    } finally {
      setSaving(false);
    }
  };

  const confirmUpdate = async () => {
    if (pendingUpdate) {
      const { error } = await mongoApi
        .from('customers')
        .eq('_id', pendingUpdate.id)
        .update({
          name: pendingUpdate.data.name,
          companyName: pendingUpdate.data.companyName || null,
          email: pendingUpdate.data.email,
          phone: pendingUpdate.data.phone,
          address: pendingUpdate.data.address,
          gstNo: pendingUpdate.data.gstNo || null,
        });

      if (error) {
        toast.error("Failed to update customer");
        return;
      }

      toast.success("Customer updated successfully");
      setIsModalOpen(false);
      resetForm();
      loadCustomers();
      setPendingUpdate(null);
      setUpdateConfirmOpen(false);
    }
  };

  const handleDelete = async (id: string) => {
    // Check if customer is used in leads, quotations, or orders
    const { data: leads } = await mongoApi
      .from<any>('leads')
      .eq('customerId', id)
      .select('*');

    const { data: quotations } = await mongoApi
      .from<any>('quotations')
      .eq('customerId', id)
      .select('*');

    const { data: orders } = await mongoApi
      .from<any>('orders')
      .eq('customerId', id)
      .select('*');

    if (leads?.length || quotations?.length || orders?.length) {
      toast.error("Cannot delete customer. They are referenced in leads, quotations, or orders.");
      setDeleteConfirmId(null);
      return;
    }
    
    const { error } = await mongoApi
      .from('customers')
      .eq('_id', id)
      .delete();

    if (error) {
      toast.error("Failed to delete customer");
      return;
    }

    loadCustomers();
    toast.success("Customer deleted successfully");
    setDeleteConfirmId(null);
  };

  const handleBulkDelete = async () => {
    const idsToDelete = Array.from(selectedIds);
    let deletedCount = 0;
    let skippedCount = 0;

    for (const id of idsToDelete) {
      const { data: leads } = await mongoApi.from<any>('leads').eq('customerId', id).select('*');
      const { data: quotations } = await mongoApi.from<any>('quotations').eq('customerId', id).select('*');
      const { data: orders } = await mongoApi.from<any>('orders').eq('customerId', id).select('*');

      if (leads?.length || quotations?.length || orders?.length) {
        skippedCount++;
        continue;
      }

      const { error } = await mongoApi.from('customers').eq('_id', id).delete();
      if (!error) deletedCount++;
    }

    setSelectedIds(new Set());
    loadCustomers();

    if (skippedCount > 0) {
      toast.warning(`Deleted ${deletedCount}, skipped ${skippedCount} (referenced elsewhere)`);
    } else {
      toast.success(`Deleted ${deletedCount} customers successfully`);
    }
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === filteredCustomers.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredCustomers.map(c => c.id)));
    }
  };

  const toggleSelectItem = (id: string) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedIds(newSelected);
  };

  const filteredCustomers = customers.filter(customer =>
    customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.phone.includes(searchTerm)
  );

  const {
    currentPage,
    totalPages,
    paginatedItems: paginatedCustomers,
    goToPage,
    startIndex,
    endIndex,
    totalItems,
  } = usePagination({ items: filteredCustomers, itemsPerPage: 10 });

  return (
    <div className="p-4 md:p-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Customers</h1>
          <p className="text-muted-foreground">Manage customer information and contacts</p>
        </div>

        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogTrigger asChild>
            <Button
              onClick={() => handleOpenModal()}
              className="bg-gradient-primary hover:opacity-90 text-primary-foreground"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Customer
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-card border-border">
            <DialogHeader>
              <DialogTitle className="text-foreground">
                {editingCustomer ? "Edit Customer" : "Add New Customer"}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-foreground">Name *</Label>
                  <Input
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="bg-secondary border-border text-foreground"
                  />
                </div>
                <div>
                  <Label className="text-foreground">Company Name</Label>
                  <Input
                    value={formData.companyName}
                    onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                    className="bg-secondary border-border text-foreground"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-foreground">Phone *</Label>
                  <Input
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="bg-secondary border-border text-foreground"
                  />
                </div>
                <div>
                  <Label className="text-foreground">Email</Label>
                  <Input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="bg-secondary border-border text-foreground"
                    placeholder="customer@example.com (optional)"
                  />
                </div>
              </div>
              <div>
                <Label className="text-foreground">Address</Label>
                <Input
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  className="bg-secondary border-border text-foreground"
                />
              </div>
              <div>
                <Label className="text-foreground">GST No.</Label>
                <Input
                  value={formData.gstNo}
                  onChange={(e) => setFormData({ ...formData, gstNo: e.target.value })}
                  className="bg-secondary border-border text-foreground"
                />
              </div>

              <div className="flex gap-2 pt-4">
                <Button onClick={handleSave} className="flex-1 bg-gradient-primary hover:opacity-90 text-primary-foreground">
                  {editingCustomer ? "Update Customer" : "Add Customer"}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setIsModalOpen(false)}
                  className="border-border text-foreground hover:bg-secondary"
                >
                  Cancel
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="mb-6 flex gap-4 items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
          <Input
            type="text"
            placeholder="Search customers..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 bg-card border-border text-foreground"
          />
        </div>
        <BulkDeleteButton
          selectedCount={selectedIds.size}
          onDelete={handleBulkDelete}
          entityName="customers"
        />
      </div>

      {loading ? (
        <PageLoading text="Loading customers..." />
      ) : customers.length === 0 ? (
        <EmptyCustomers onAction={() => handleOpenModal()} />
      ) : filteredCustomers.length === 0 ? (
        <EmptySearch />
      ) : (
        <Card className="bg-card border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px]">
              <thead className="bg-secondary border-b border-border">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium text-foreground">
                    <Checkbox
                      checked={selectedIds.size === filteredCustomers.length && filteredCustomers.length > 0}
                      onCheckedChange={toggleSelectAll}
                      className="border-border"
                    />
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-foreground border-l border-border/40">Name</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-foreground border-l border-border/40">Company</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-foreground border-l border-border/40">Phone</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-foreground border-l border-border/40">Email</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-foreground border-l border-border/40">Address</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-foreground border-l border-border/40">GST No.</th>
                  <AuditTableHeaders />
                  <th className="px-4 py-3 text-left text-sm font-medium text-foreground border-l border-border/40">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedCustomers.map(customer => (
                  <tr key={customer.id} className={`border-b border-border hover:bg-secondary/50 transition-colors ${selectedIds.has(customer.id) ? 'bg-primary/5' : ''}`}>
                    <td className="px-4 py-3 text-sm">
                      <Checkbox
                        checked={selectedIds.has(customer.id)}
                        onCheckedChange={() => toggleSelectItem(customer.id)}
                        className="border-border"
                      />
                    </td>
                    <td className="px-4 py-3 text-sm text-foreground font-medium border-l border-border/40">{customer.name}</td>
                    <td className="px-4 py-3 text-sm text-muted-foreground border-l border-border/40">{customer.companyName || '-'}</td>
                    <td className="px-4 py-3 text-sm text-foreground border-l border-border/40">
                      <div className="flex items-center gap-2">
                        <Phone className="w-4 h-4 text-muted-foreground" />
                        {customer.phone}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-foreground border-l border-border/40">
                      <div className="flex items-center gap-2">
                        <Mail className="w-4 h-4 text-muted-foreground" />
                        {customer.email || '-'}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-muted-foreground border-l border-border/40">{customer.address || '-'}</td>
                    <td className="px-4 py-3 text-sm text-muted-foreground border-l border-border/40">{customer.gstNo || '-'}</td>
                    <AuditTableCells
                      createdAt={customer.createdAt}
                      updatedAt={customer.updatedAt}
                      createdBy={customer.createdBy}
                      updatedBy={customer.updatedBy}
                      getUserName={getUserName}
                    />
                    <td className="px-4 py-3 text-sm border-l border-border/40">
                      <div className="flex gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-primary hover:text-primary"
                          onClick={() => handleOpenModal(customer)}
                        >
                          <Edit2 className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-destructive hover:text-destructive"
                          onClick={() => setDeleteConfirmId(customer.id)}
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
          <DataTablePagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={totalItems}
            startIndex={startIndex}
            endIndex={endIndex}
            onPageChange={goToPage}
          />
        </Card>
      )}

      <AlertDialog open={deleteConfirmId !== null} onOpenChange={() => setDeleteConfirmId(null)}>
        <AlertDialogContent className="bg-card border-border">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-foreground">Delete Customer</AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground">
              Are you sure you want to delete this customer? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-border text-foreground hover:bg-secondary">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteConfirmId && handleDelete(deleteConfirmId)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={updateConfirmOpen} onOpenChange={setUpdateConfirmOpen}>
        <AlertDialogContent className="bg-card border-border">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-foreground">Update Customer</AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground">
              Are you sure you want to update this customer's information?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-border text-foreground hover:bg-secondary">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmUpdate}
              className="bg-gradient-primary text-primary-foreground hover:opacity-90"
            >
              Update
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default Customers;
