import { useEffect, useState } from "react";
import { mongoApi } from "@/lib/mongodb";
import { useAuth } from "@/contexts/AuthContext";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Search, Plus, Edit2, Trash2, MessageCircle, Star, Building2 } from "lucide-react";
import { toast } from "sonner";
import { SupplierContact } from "@/types";
import { SupplierFormDialog } from "@/components/forms/SupplierFormDialog";
import { PageLoading } from "@/components/ui/loading-spinner";
import { usePagination } from "@/hooks/usePagination";
import { DataTablePagination } from "@/components/ui/data-table-pagination";
import { useUserProfiles } from "@/hooks/useUserProfiles";
import { AuditTableHeaders, AuditTableCells } from "@/components/AuditInfo";
import { BulkDeleteButton } from "@/components/BulkDeleteButton";

interface Supplier {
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
  notes?: string;
  createdAt?: string;
  updatedAt?: string;
  createdBy?: string;
  updatedBy?: string;
}

interface Category {
  id: string;
  name: string;
}

const Suppliers = () => {
  const { user } = useAuth();
  const { getUserName } = useUserProfiles();
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [supplierContacts, setSupplierContacts] = useState<SupplierContact[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (user) {
      loadData();
    }
  }, [user]);

  const loadData = async () => {
    if (!user) return;
    try {
      setLoading(true);
      const { data: suppliersData } = await mongoApi
        .from<any>('suppliers')
        .eq('userId', user._id)
        .select('*');

      const { data: categoriesData } = await mongoApi
        .from<any>('categories')
        .select('*');

      setSuppliers((suppliersData || []).map((s: any) => ({
        id: s._id,
        companyName: s.companyName,
        contactPerson: s.contactPerson,
        phone: s.phone,
        email: s.email,
        address: s.address,
        productCategories: s.productCategories || [],
        gstNo: s.gstNo,
        panNo: s.panNo,
        rating: s.rating || 5,
        notes: s.notes,
        createdAt: s.createdAt,
        updatedAt: s.updatedAt,
        createdBy: s.createdBy,
        updatedBy: s.updatedBy,
      })));
      setCategories((categoriesData || []).map((c: any) => ({ id: c._id, name: c.name })));
    } finally {
      setLoading(false);
    }
  };

  const loadSupplierContacts = async (supplierId: string) => {
    const { data } = await mongoApi
      .from<any>('supplier_contacts')
      .eq('supplierId', supplierId)
      .select('*');
    return data || [];
  };

  const resetForm = () => {
    setSupplierContacts([]);
    setEditingSupplier(null);
  };

  const handleOpenModal = async (supplier?: Supplier) => {
    if (supplier) {
      setEditingSupplier(supplier);
      const contacts = await loadSupplierContacts(supplier.id);
      setSupplierContacts(contacts.map((c: any) => ({
        id: c._id,
        supplierId: c.supplierId,
        name: c.name,
        phone: c.phone,
        email: c.email,
        isPrimary: c.isPrimary,
        createdAt: c.createdAt,
      })));
    } else {
      resetForm();
    }
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    // Delete supplier contacts first
    await mongoApi.from('supplier_contacts').eq('supplierId', id).delete();
    
    const { error } = await mongoApi
      .from('suppliers')
      .eq('_id', id)
      .delete();

    if (error) {
      toast.error("Failed to delete supplier");
      return;
    }

    loadData();
    toast.success("Supplier deleted successfully");
    setDeleteConfirmId(null);
  };

  const handleBulkDelete = async () => {
    const idsToDelete = Array.from(selectedIds);
    let deletedCount = 0;

    for (const id of idsToDelete) {
      await mongoApi.from('supplier_contacts').eq('supplierId', id).delete();
      const { error } = await mongoApi.from('suppliers').eq('_id', id).delete();
      if (!error) deletedCount++;
    }

    setSelectedIds(new Set());
    loadData();
    toast.success(`Deleted ${deletedCount} suppliers successfully`);
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === filteredSuppliers.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredSuppliers.map(s => s.id)));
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

  const handleWhatsApp = (phone: string, companyName: string) => {
    const message = `Hello ${companyName}, this is Resolution India. We would like to discuss a potential procurement requirement.`;
    const cleanPhone = phone.replace(/[^0-9+]/g, '');
    const phoneNumber = cleanPhone.startsWith('+') ? cleanPhone.substring(1) : cleanPhone;
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
    toast.success("WhatsApp opened");
  };

  const filteredSuppliers = suppliers.filter(supplier =>
    supplier.companyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    supplier.contactPerson.toLowerCase().includes(searchTerm.toLowerCase()) ||
    supplier.productCategories?.some(cat => cat.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const {
    currentPage,
    totalPages,
    paginatedItems: paginatedSuppliers,
    goToPage,
    startIndex,
    endIndex,
    totalItems,
  } = usePagination({ items: filteredSuppliers, itemsPerPage: 10 });

  if (loading) {
    return <PageLoading text="Loading suppliers..." />;
  }

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Supplier Management</h1>
          <p className="text-muted-foreground">Maintain your supplier directory for fast procurement and communication</p>
        </div>

        <div className="flex gap-2">
          <BulkDeleteButton
            selectedCount={selectedIds.size}
            onDelete={handleBulkDelete}
            entityName="suppliers"
          />
          <Button
            onClick={() => {
              resetForm();
              setIsModalOpen(true);
            }}
            className="bg-gradient-primary hover:opacity-90 text-primary-foreground"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Supplier
          </Button>
        </div>
      </div>

      <SupplierFormDialog 
        open={isModalOpen}
        onOpenChange={(open) => {
          setIsModalOpen(open);
          if (!open) {
            resetForm();
          }
        }}
        onSuccess={loadData}
        editingSupplier={editingSupplier ? {
          id: editingSupplier.id,
          company_name: editingSupplier.companyName,
          contact_person: editingSupplier.contactPerson,
          phone: editingSupplier.phone,
          email: editingSupplier.email,
          address: editingSupplier.address,
          product_categories: editingSupplier.productCategories,
          gst_no: editingSupplier.gstNo,
          pan_no: editingSupplier.panNo,
          rating: editingSupplier.rating,
          notes: editingSupplier.notes,
        } : undefined}
        existingContacts={supplierContacts.map(c => ({
          name: c.name,
          phone: c.phone,
          email: c.email || "",
        }))}
      />

      {/* Search */}
      <div className="mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
          <Input
            type="text"
            placeholder="Search by Company, Contact Person, or Category..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 bg-card border-border text-foreground"
          />
        </div>
      </div>

      {/* Suppliers Table */}
      <Card className="bg-card border-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-secondary border-b border-border">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-medium text-foreground w-10">
                  <Checkbox
                    checked={selectedIds.size === filteredSuppliers.length && filteredSuppliers.length > 0}
                    onCheckedChange={toggleSelectAll}
                    className="border-border"
                  />
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-foreground border-l border-border/40">Company</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-foreground border-l border-border/40">Contact Person</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-foreground border-l border-border/40">Phone</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-foreground border-l border-border/40">Email</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-foreground border-l border-border/40">Categories</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-foreground border-l border-border/40">Rating</th>
                <AuditTableHeaders />
                <th className="px-4 py-3 text-left text-sm font-medium text-foreground border-l border-border/40">Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginatedSuppliers.map(supplier => (
                <tr key={supplier.id} className="border-b border-border hover:bg-secondary/50 transition-colors">
                  <td className="px-4 py-3">
                    <Checkbox
                      checked={selectedIds.has(supplier.id)}
                      onCheckedChange={() => toggleSelectItem(supplier.id)}
                      className="border-border"
                    />
                  </td>
                  <td className="px-4 py-3 text-sm text-foreground font-medium border-l border-border/40">{supplier.companyName}</td>
                  <td className="px-4 py-3 text-sm text-foreground border-l border-border/40">{supplier.contactPerson}</td>
                  <td className="px-4 py-3 text-sm text-foreground border-l border-border/40">{supplier.phone}</td>
                  <td className="px-4 py-3 text-sm text-foreground border-l border-border/40">{supplier.email}</td>
                  <td className="px-4 py-3 text-sm border-l border-border/40">
                    <div className="flex flex-wrap gap-1">
                      {supplier.productCategories?.map((cat, idx) => (
                        <Badge key={idx} variant="secondary" className="bg-secondary text-foreground">
                          {cat}
                        </Badge>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm border-l border-border/40">
                    <div className="flex gap-0.5">
                      {[...Array(supplier.rating || 5)].map((_, i) => (
                        <Star key={i} className="w-4 h-4 text-yellow-400" fill="currentColor" />
                      ))}
                    </div>
                  </td>
                  <AuditTableCells
                    createdAt={supplier.createdAt}
                    updatedAt={supplier.updatedAt}
                    createdBy={supplier.createdBy}
                    updatedBy={supplier.updatedBy}
                    getUserName={getUserName}
                  />
                  <td className="px-4 py-3 text-sm border-l border-border/40">
                    <div className="flex gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-primary hover:text-primary"
                        onClick={() => handleOpenModal(supplier)}
                      >
                        <Edit2 className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-green-400 hover:text-green-400"
                        onClick={() => handleWhatsApp(supplier.phone, supplier.companyName)}
                      >
                        <MessageCircle className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-destructive hover:text-destructive"
                        onClick={() => setDeleteConfirmId(supplier.id)}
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

      <AlertDialog open={deleteConfirmId !== null} onOpenChange={() => setDeleteConfirmId(null)}>
        <AlertDialogContent className="bg-card border-border">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-foreground">Delete Supplier</AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground">
              Are you sure you want to delete this supplier? This will also remove all associated contacts.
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
    </div>
  );
};

export default Suppliers;
