import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, Plus, Eye, Send, FileText, Trash2, Mail, Edit2, Filter, UserPlus, CalendarDays } from "lucide-react";
import { Lead, Customer, Product, Supplier, Quotation, QuotationItem, SupplierContact } from "@/types";
import { toast } from "sonner";
import { LeadFormDialog } from "@/components/forms/LeadFormDialog";
import { ContactSelectorDialog } from "@/components/ContactSelectorDialog";
import { LeadsFilter, LeadFilters } from "@/components/LeadsFilter";
import { LeadProductsTable } from "@/components/LeadProductsTable";
import { mongoApi } from "@/lib/mongodb";
import { useAuth } from "@/contexts/AuthContext";
import LeadAssignmentDialog from "@/components/LeadAssignmentDialog";
import { useUserRole } from "@/hooks/useUserRole";
import { format } from "date-fns";
import { PageLoading } from "@/components/ui/loading-spinner";
import { usePagination } from "@/hooks/usePagination";
import { DataTablePagination } from "@/components/ui/data-table-pagination";
import { useUserProfiles } from "@/hooks/useUserProfiles";
import { AuditTableHeaders, AuditTableCells } from "@/components/AuditInfo";
import { BulkDeleteButton } from "@/components/BulkDeleteButton";
import { Checkbox } from "@/components/ui/checkbox";

const Leads = () => {
  const { user } = useAuth();
  const { getUserName } = useUserProfiles();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isSupplierModalOpen, setIsSupplierModalOpen] = useState(false);
  const [selectedSuppliers, setSelectedSuppliers] = useState<string[]>([]);
  const [whatsappMessage, setWhatsappMessage] = useState("");
  const [emailSubject, setEmailSubject] = useState("");
  const [emailMessage, setEmailMessage] = useState("");
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const [contactSelectorOpen, setContactSelectorOpen] = useState(false);
  const [selectedSupplierForContact, setSelectedSupplierForContact] = useState<Supplier | null>(null);
  const [supplierContacts, setSupplierContacts] = useState<SupplierContact[]>([]);
  const [filters, setFilters] = useState<LeadFilters>({});
  const [showFilters, setShowFilters] = useState(false);
  const [assignmentDialogOpen, setAssignmentDialogOpen] = useState(false);
  const [selectedLeadForAssignment, setSelectedLeadForAssignment] = useState<Lead | null>(null);
  const [userProfiles, setUserProfiles] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [leadProductCategories, setLeadProductCategories] = useState<string[]>([]);
  const { isAdmin } = useUserRole();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      if (!user) return;

      const [leadsData, customersData, productsData, suppliersData, profilesData] = await Promise.all([
        mongoApi.from<any>('leads').order('createdAt', { ascending: false }).select(),
        mongoApi.from<any>('customers').select(),
        mongoApi.from<any>('products').select(),
        mongoApi.from<any>('suppliers').eq('userId', user.id).select(),
        mongoApi.from<any>('profiles').select(),
      ]);

      // Build user profiles map
      if (profilesData.data) {
        const profileMap: Record<string, string> = {};
        profilesData.data.forEach((p: any) => {
          profileMap[p._id] = p.username;
        });
        setUserProfiles(profileMap);
      }

      if (leadsData.data) {
        setLeads(leadsData.data.map((l: any) => ({
          id: l._id,
          leadId: l.leadId,
          customerId: l.customerId,
          customerName: l.customerName,
          customerEmail: l.customerEmail,
          customerPhone: l.customerPhone,
          productId: l.productId,
          productName: l.productName,
          category: l.category,
          hsnCode: l.hsnCode,
          pricePerUnit: l.pricePerUnit,
          quantityOrdered: l.quantityOrdered,
          availableStock: l.availableStock,
          requiredQuantity: l.requiredQuantity,
          totalValue: l.totalValue,
          status: l.status as Lead['status'],
          notes: l.notes || undefined,
          assignedTo: l.assignedTo || undefined,
          dueDate: l.dueDate || undefined,
          createdAt: l.createdTime || l.createdAt,
          updatedAt: l.updatedTime || l.updatedAt || undefined,
          createdBy: l.createdBy,
          updatedBy: l.updatedBy,
        })));
      }

      if (customersData.data) {
        setCustomers(customersData.data.map((c: any) => ({
          id: c._id,
          name: c.name,
          companyName: c.companyName || '',
          email: c.email,
          phone: c.phone,
          address: c.address,
          gstNo: c.gstNo || '',
          createdAt: c.createdAt,
        })));
      }

      if (productsData.data) {
        setProducts(productsData.data.map((p: any) => ({
          id: p._id,
          name: p.name,
          category: p.category,
          company: p.company || undefined,
          hsnCode: p.hsnCode,
          price: p.price,
          stock: p.stock,
          unit: p.unit,
          shortDescription: p.shortDescription || undefined,
          technicalSpecification: p.technicalSpecification || undefined,
          availability: p.availability as Product['availability'],
          onSale: p.onSale || false,
          saleDiscount: p.saleDiscount || undefined,
          images: p.images || [],
          quantityPricing: p.quantityPricing || [],
          certifications: p.certifications || [],
          filterValues: p.filterValues || {},
          createdAt: p.createdAt,
        })));
      }

      if (suppliersData.data) {
        setSuppliers(suppliersData.data.map((s: any) => ({
          id: s._id,
          companyName: s.companyName,
          contactPerson: s.contactPerson,
          phone: s.phone,
          email: s.email,
          address: s.address,
          productCategories: s.productCategories || [],
          gstNo: s.gstNo || undefined,
          panNo: s.panNo || undefined,
          rating: s.rating || 5,
          notes: s.notes || undefined,
          lastInteraction: s.lastInteraction || undefined,
          createdAt: s.createdAt,
        })));
      }
    } finally {
      setLoading(false);
    }
  };

  const handleConvertToQuotation = async (lead: Lead) => {
    const customer = customers.find(c => c.id === lead.customerId);
    
    if (!customer) {
      toast.error("Customer not found");
      return;
    }

    if (!user) return;

    // Get all products for this lead
    const { data: leadProducts } = await mongoApi
      .from<any>('lead_products')
      .eq('leadId', lead.id)
      .select();

    if (!leadProducts || leadProducts.length === 0) {
      toast.error("No products found for this lead");
      return;
    }

    // Get quotation count for numbering
    const { data: quotations } = await mongoApi
      .from<any>('quotations')
      .select();

    const count = quotations?.length || 0;
    const quotationNo = `RE/2026-27/PP/QUO-TR-${String(count + 1).padStart(3, '0')}`;
    
    // Build items from lead_products
    const items: QuotationItem[] = [];
    for (const lp of leadProducts) {
      const product = products.find(p => p.id === lp.productId);
      if (product) {
        items.push({
          productId: product.id,
          productName: product.name,
          description: product.shortDescription || "",
          quantity: lp.quantityOrdered,
          rate: lp.pricePerUnit,
          amount: lp.totalValue
        });
      }
    }

    const subtotal = items.reduce((sum, item) => sum + item.amount, 0);
    const gst = subtotal * 0.18;
    const total = subtotal + gst;

    const { error } = await mongoApi
      .from('quotations')
      .insert({
        quotationNo: quotationNo,
        date: new Date().toISOString().split('T')[0],
        referenceNo: lead.leadId,
        leadId: lead.id,
        customerId: customer.id,
        customerName: customer.name,
        customerEmail: customer.email,
        customerPhone: customer.phone,
        endUser: "",
        subject: items.length > 0 ? `Quotation for ${items[0].productName}${items.length > 1 ? ` and ${items.length - 1} more` : ''}` : "Quotation",
        assignedSalesperson: "",
        items: items,
        subtotal,
        gstPercentage: 18,
        gst,
        discount: 0,
        total,
        status: 'Draft',
        notes: lead.notes || null,
        preparedBy: "Admin",
        contactNumber: "6356444496",
        companyName: "Resolution India",
        companyEmail: "sales@resolutionindia.net",
        termsConditions: {
          gst: "GST extra at actual (18%)",
          payment: "100% Advance with PO",
          freight: "Actual paid by customer",
          validity: "7 days",
          delivery: "7–10 days after confirmed order & advance payment",
          additionalTerms: "Field wiring / installation charges extra\nTransport / boarding / lodging extra at actuals"
        },
        userId: user.id,
        createdBy: user.id,
      });

    if (error) {
      toast.error("Failed to create quotation");
      return;
    }

    handleUpdateStatus(lead.id, 'Quoted');
    toast.success(`Quotation ${quotationNo} created successfully!`);
  };

  const handleSendSupplierRequest = async (method: 'whatsapp' | 'email') => {
    if (selectedSuppliers.length === 0) {
      toast.error("Please select at least one supplier");
      return;
    }

    for (const supplierId of selectedSuppliers) {
      const supplier = suppliers.find(s => s.id === supplierId);
      if (!supplier) continue;

      // Load contacts for this supplier
      const { data: contacts } = await mongoApi
        .from<any>('supplier_contacts')
        .eq('supplierId', supplierId)
        .select();

      if (contacts && contacts.length > 1) {
        // Multiple contacts - show selector
        setSelectedSupplierForContact(supplier);
        setSupplierContacts(contacts.map((c: any) => ({
          id: c._id,
          supplierId: c.supplierId,
          name: c.name,
          phone: c.phone,
          email: c.email || undefined,
          isPrimary: c.isPrimary || false,
          createdAt: c.createdAt,
        })));
        // Store the method to use after contact selection
        (window as any).__pendingMessageMethod = method;
        setContactSelectorOpen(true);
        return;
      } else if (contacts && contacts.length === 1) {
        // Single contact - send directly
        const contact = contacts[0];
        sendMessageToContact(contact.phone, contact.email, supplier.companyName, method);
      } else {
        // No contacts - use primary supplier info
        sendMessageToContact(supplier.phone, supplier.email, supplier.companyName, method);
      }
    }

    setIsSupplierModalOpen(false);
    setSelectedSuppliers([]);
  };

  const sendMessageToContact = (phone: string, email: string | undefined, supplierName: string, method: 'whatsapp' | 'email') => {
    if (method === 'whatsapp') {
      const cleanPhone = phone.replace(/[^0-9+]/g, '');
      const phoneNumber = cleanPhone.startsWith('+') ? cleanPhone.substring(1) : cleanPhone;
      const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(whatsappMessage)}`;
      window.open(whatsappUrl, '_blank');
      toast.success(`WhatsApp opened for ${supplierName}`);
    } else {
      if (email) {
        const mailtoUrl = `mailto:${email}?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(emailMessage)}`;
        window.open(mailtoUrl, '_blank');
        toast.success(`Email opened for ${supplierName}`);
      } else {
        toast.error(`No email available for ${supplierName}`);
      }
    }
  };

  const handleContactSelected = (contact: SupplierContact) => {
    const method = (window as any).__pendingMessageMethod || 'whatsapp';
    sendMessageToContact(contact.phone, contact.email, selectedSupplierForContact?.companyName || '', method);
    setContactSelectorOpen(false);
    setIsSupplierModalOpen(false);
    setSelectedSuppliers([]);
  };

  const handleUpdateStatus = async (id: string, status: Lead['status']) => {
    const { error } = await mongoApi
      .from<any>('leads')
      .eq('_id', id)
      .update({ status, updatedBy: user?.id });

    if (error) {
      toast.error("Failed to update status");
      return;
    }

    loadData();
    toast.success("Lead status updated");
  };

  const handleDeleteLead = async (id: string) => {
    // Check if lead is used in quotations
    const { data: quotations } = await mongoApi
      .from<any>('quotations')
      .eq('leadId', id)
      .select();

    if (quotations?.length) {
      toast.error("Cannot delete lead. It is used in quotations.");
      setDeleteConfirmId(null);
      return;
    }
    
    // Delete lead_products first
    await mongoApi.from<any>('lead_products').eq('leadId', id).delete();

    // Delete lead
    const { error } = await mongoApi.from<any>('leads').eq('_id', id).delete();

    if (error) {
      toast.error("Failed to delete lead");
      return;
    }

    loadData();
    toast.success("Lead deleted successfully");
    setDeleteConfirmId(null);
  };

  const handleBulkDelete = async () => {
    const idsToDelete = Array.from(selectedIds);
    let deletedCount = 0;
    let skippedCount = 0;

    for (const id of idsToDelete) {
      const { data: quotations } = await mongoApi
        .from<any>('quotations')
        .eq('leadId', id)
        .select();

      if (quotations?.length) {
        skippedCount++;
        continue;
      }

      await mongoApi.from<any>('lead_products').eq('leadId', id).delete();
      const { error } = await mongoApi.from<any>('leads').eq('_id', id).delete();
      if (!error) deletedCount++;
    }

    setSelectedIds(new Set());
    loadData();

    if (skippedCount > 0) {
      toast.warning(`Deleted ${deletedCount}, skipped ${skippedCount} (used in quotations)`);
    } else {
      toast.success(`Deleted ${deletedCount} leads successfully`);
    }
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === filteredLeads.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredLeads.map(l => l.id)));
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

  const applyFilters = (lead: Lead) => {
    if (filters.status && lead.status !== filters.status) return false;
    if (filters.customerId && lead.customerId !== filters.customerId) return false;
    if (filters.productId && lead.productId !== filters.productId) return false;
    if (filters.minValue && lead.totalValue < filters.minValue) return false;
    if (filters.maxValue && lead.totalValue > filters.maxValue) return false;
    return true;
  };

  const filteredLeads = leads.filter(lead =>
    (lead.leadId.toLowerCase().includes(searchTerm.toLowerCase()) ||
    lead.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    lead.productName.toLowerCase().includes(searchTerm.toLowerCase())) &&
    applyFilters(lead)
  );

  const {
    currentPage,
    totalPages,
    paginatedItems: paginatedLeads,
    goToPage,
    startIndex,
    endIndex,
    totalItems,
  } = usePagination({ items: filteredLeads, itemsPerPage: 10 });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Pending': return 'bg-yellow-500/20 text-yellow-400';
      case 'Quoted': return 'bg-blue-500/20 text-blue-400';
      case 'Ordered': return 'bg-purple-500/20 text-purple-400';
      case 'Completed': return 'bg-green-500/20 text-green-400';
      default: return 'bg-gray-500/20 text-gray-400';
    }
  };

  const handleLoadLeadProducts = async (leadId: string) => {
    const { data: leadProducts } = await mongoApi
      .from<any>('lead_products')
      .eq('leadId', leadId)
      .select();
    
    if (leadProducts && leadProducts.length > 0) {
      const productIds = leadProducts.map((lp: any) => lp.productId);
      const leadCategories = products
        .filter(p => productIds.includes(p.id))
        .map(p => p.category)
        .filter((v, i, a) => a.indexOf(v) === i);
      setLeadProductCategories(leadCategories);
    } else {
      // Fallback to single product category
      const lead = leads.find(l => l.id === leadId);
      if (lead) {
        setLeadProductCategories([lead.category]);
      }
    }
  };

  const getRelatedSuppliers = () => {
    if (leadProductCategories.length === 0 && selectedLead) {
      return suppliers.filter(s => 
        s.productCategories?.some(cat => cat === selectedLead.category)
      );
    }
    return suppliers.filter(s => 
      s.productCategories?.some(cat => leadProductCategories.includes(cat))
    );
  };

  const handleOpenLeadDetails = async (lead: Lead) => {
    setSelectedLead(lead);
    await handleLoadLeadProducts(lead.id);
  };

  const handleOpenAssignment = (lead: Lead) => {
    setSelectedLeadForAssignment(lead);
    setAssignmentDialogOpen(true);
  };

  const handleFilterChange = (newFilters: LeadFilters) => {
    setFilters(newFilters);
  };

  if (loading) {
    return <PageLoading text="Loading leads..." />;
  }

  return (
    <div className="p-4 md:p-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Leads</h1>
          <p className="text-muted-foreground">Manage customer leads and requirements</p>
        </div>

        <div className="flex gap-2">
          <BulkDeleteButton
            selectedCount={selectedIds.size}
            onDelete={handleBulkDelete}
            entityName="leads"
          />
          <Button
            variant="outline"
            onClick={() => setShowFilters(!showFilters)}
            className="border-border text-foreground hover:bg-secondary"
          >
            <Filter className="w-4 h-4 mr-2" />
            Filters
          </Button>
          <LeadFormDialog
            open={isAddModalOpen}
            onOpenChange={setIsAddModalOpen}
            editingLead={editingLead}
            onSuccess={() => {
              setIsAddModalOpen(false);
              setEditingLead(null);
              loadData();
            }}
          />
          <Button 
            onClick={() => setIsAddModalOpen(true)}
            className="bg-gradient-primary hover:opacity-90 text-primary-foreground"
          >
            <Plus className="w-4 h-4 mr-2" />
            New Lead
          </Button>
        </div>
      </div>

      {showFilters && (
        <LeadsFilter
          onFilterChange={handleFilterChange}
          customers={customers}
          products={products}
        />
      )}

      <div className="mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
          <Input
            type="text"
            placeholder="Search leads..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 bg-card border-border text-foreground"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-secondary">
              <th className="text-left p-3 text-foreground font-medium">
                <Checkbox
                  checked={selectedIds.size === filteredLeads.length && filteredLeads.length > 0}
                  onCheckedChange={toggleSelectAll}
                />
              </th>
              <th className="text-left p-3 text-foreground font-medium">Lead ID</th>
              <th className="text-left p-3 text-foreground font-medium">Customer</th>
              <th className="text-left p-3 text-foreground font-medium">Product</th>
              <th className="text-left p-3 text-foreground font-medium">Quantity</th>
              <th className="text-left p-3 text-foreground font-medium">Value</th>
              <th className="text-left p-3 text-foreground font-medium">Status</th>
              <th className="text-left p-3 text-foreground font-medium">Due Date</th>
              <th className="text-left p-3 text-foreground font-medium">Assigned To</th>
              <AuditTableHeaders />
              <th className="text-left p-3 text-foreground font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {paginatedLeads.map((lead) => (
              <tr key={lead.id} className="border-b border-border hover:bg-secondary/50">
                <td className="p-3">
                  <Checkbox
                    checked={selectedIds.has(lead.id)}
                    onCheckedChange={() => toggleSelectItem(lead.id)}
                  />
                </td>
                <td className="p-3 text-foreground font-mono text-sm">{lead.leadId}</td>
                <td className="p-3 text-foreground">{lead.customerName}</td>
                <td className="p-3 text-foreground">{lead.productName}</td>
                <td className="p-3 text-foreground">{lead.quantityOrdered}</td>
                <td className="p-3 text-foreground">₹{lead.totalValue.toLocaleString()}</td>
                <td className="p-3">
                  <Badge className={getStatusColor(lead.status)}>{lead.status}</Badge>
                </td>
                <td className="p-3 text-foreground">
                  {lead.dueDate ? format(new Date(lead.dueDate), 'dd MMM yyyy') : '-'}
                </td>
                <td className="p-3 text-foreground">
                  {lead.assignedTo ? getUserName(lead.assignedTo) : '-'}
                </td>
                <AuditTableCells
                  createdAt={lead.createdAt}
                  updatedAt={lead.updatedAt}
                  createdBy={lead.createdBy}
                  updatedBy={lead.updatedBy}
                  getUserName={getUserName}
                />
                <td className="p-3">
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleOpenLeadDetails(lead)}
                      className="h-8 w-8 p-0"
                    >
                      <Eye className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setEditingLead(lead);
                        setIsAddModalOpen(true);
                      }}
                      className="h-8 w-8 p-0"
                    >
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    {isAdmin && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleOpenAssignment(lead)}
                        className="h-8 w-8 p-0"
                      >
                        <UserPlus className="w-4 h-4" />
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleConvertToQuotation(lead)}
                      className="h-8 w-8 p-0"
                    >
                      <FileText className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setDeleteConfirmId(lead.id)}
                      className="h-8 w-8 p-0 text-destructive hover:text-destructive"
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

      {paginatedLeads.length === 0 && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No leads found</p>
        </div>
      )}

      <DataTablePagination
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={totalItems}
        startIndex={startIndex}
        endIndex={endIndex}
        onPageChange={goToPage}
      />

      {/* Lead Details Dialog */}
      <Dialog open={selectedLead !== null} onOpenChange={() => setSelectedLead(null)}>
        <DialogContent className="bg-card border-border max-w-4xl max-h-[90vh] overflow-y-auto">
          {selectedLead && (
            <>
              <DialogHeader>
                <DialogTitle className="text-foreground">Lead Details - {selectedLead.leadId}</DialogTitle>
              </DialogHeader>
              <Tabs defaultValue="details">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="details">Details</TabsTrigger>
                  <TabsTrigger value="products">Products</TabsTrigger>
                  <TabsTrigger value="suppliers">Suppliers</TabsTrigger>
                </TabsList>
                
                <TabsContent value="details" className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label className="text-muted-foreground">Customer</Label>
                      <p className="text-foreground font-medium">{selectedLead.customerName}</p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">Email</Label>
                      <p className="text-foreground">{selectedLead.customerEmail}</p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">Phone</Label>
                      <p className="text-foreground">{selectedLead.customerPhone}</p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">Product</Label>
                      <p className="text-foreground font-medium">{selectedLead.productName}</p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">Category</Label>
                      <p className="text-foreground">{selectedLead.category}</p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">HSN Code</Label>
                      <p className="text-foreground font-mono">{selectedLead.hsnCode}</p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">Quantity</Label>
                      <p className="text-foreground">{selectedLead.quantityOrdered}</p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">Price/Unit</Label>
                      <p className="text-foreground">₹{selectedLead.pricePerUnit.toLocaleString()}</p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">Total Value</Label>
                      <p className="text-foreground font-bold">₹{selectedLead.totalValue.toLocaleString()}</p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">Status</Label>
                      <Select
                        value={selectedLead.status}
                        onValueChange={(value) => handleUpdateStatus(selectedLead.id, value as Lead['status'])}
                      >
                        <SelectTrigger className="w-full mt-1 bg-secondary border-border">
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
                  </div>
                  {selectedLead.notes && (
                    <div>
                      <Label className="text-muted-foreground">Notes</Label>
                      <p className="text-foreground">{selectedLead.notes}</p>
                    </div>
                  )}
                </TabsContent>
                
                <TabsContent value="products">
                  <LeadProductsTable leadId={selectedLead.id} />
                </TabsContent>
                
                <TabsContent value="suppliers" className="space-y-4">
                  <div className="flex justify-between items-center">
                    <p className="text-muted-foreground text-sm">
                      Showing suppliers that match the product categories in this lead
                    </p>
                    <Button
                      variant="outline"
                      onClick={() => setIsSupplierModalOpen(true)}
                      disabled={getRelatedSuppliers().length === 0}
                      className="border-border text-foreground"
                    >
                      <Send className="w-4 h-4 mr-2" />
                      Send Request
                    </Button>
                  </div>
                  
                  {getRelatedSuppliers().length > 0 ? (
                    <div className="space-y-2">
                      {getRelatedSuppliers().map(supplier => (
                        <Card key={supplier.id} className="p-4 bg-secondary/50 border-border">
                          <div className="flex justify-between items-start">
                            <div>
                              <h4 className="font-medium text-foreground">{supplier.companyName}</h4>
                              <p className="text-sm text-muted-foreground">{supplier.contactPerson}</p>
                              <p className="text-sm text-muted-foreground">{supplier.phone}</p>
                            </div>
                            <div className="flex gap-2">
                              <Checkbox
                                checked={selectedSuppliers.includes(supplier.id)}
                                onCheckedChange={(checked) => {
                                  if (checked) {
                                    setSelectedSuppliers([...selectedSuppliers, supplier.id]);
                                  } else {
                                    setSelectedSuppliers(selectedSuppliers.filter(id => id !== supplier.id));
                                  }
                                }}
                              />
                            </div>
                          </div>
                        </Card>
                      ))}
                    </div>
                  ) : (
                    <p className="text-muted-foreground text-center py-8">
                      No suppliers found for the product categories in this lead
                    </p>
                  )}
                </TabsContent>
              </Tabs>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Supplier Request Dialog */}
      <Dialog open={isSupplierModalOpen} onOpenChange={setIsSupplierModalOpen}>
        <DialogContent className="bg-card border-border max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-foreground">Send Request to Suppliers</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label className="text-foreground">WhatsApp Message</Label>
              <Textarea
                value={whatsappMessage}
                onChange={(e) => setWhatsappMessage(e.target.value)}
                placeholder="Enter your WhatsApp message..."
                className="bg-secondary border-border text-foreground"
                rows={4}
              />
            </div>
            <div>
              <Label className="text-foreground">Email Subject</Label>
              <Input
                value={emailSubject}
                onChange={(e) => setEmailSubject(e.target.value)}
                placeholder="Enter email subject..."
                className="bg-secondary border-border text-foreground"
              />
            </div>
            <div>
              <Label className="text-foreground">Email Message</Label>
              <Textarea
                value={emailMessage}
                onChange={(e) => setEmailMessage(e.target.value)}
                placeholder="Enter your email message..."
                className="bg-secondary border-border text-foreground"
                rows={4}
              />
            </div>
            <div className="flex gap-2">
              <Button
                onClick={() => handleSendSupplierRequest('whatsapp')}
                className="flex-1 bg-green-600 hover:bg-green-700 text-white"
              >
                <Send className="w-4 h-4 mr-2" />
                WhatsApp
              </Button>
              <Button
                onClick={() => handleSendSupplierRequest('email')}
                className="flex-1"
                variant="outline"
              >
                <Mail className="w-4 h-4 mr-2" />
                Email
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Contact Selector Dialog */}
      <ContactSelectorDialog
        open={contactSelectorOpen}
        onOpenChange={setContactSelectorOpen}
        contacts={supplierContacts}
        onSelectContact={handleContactSelected}
        supplierName={selectedSupplierForContact?.companyName || ''}
      />

      {/* Assignment Dialog */}
      {selectedLeadForAssignment && (
        <LeadAssignmentDialog
          open={assignmentDialogOpen}
          onOpenChange={setAssignmentDialogOpen}
          leadId={selectedLeadForAssignment.id}
          leadTitle={selectedLeadForAssignment.leadId}
          currentAssignee={selectedLeadForAssignment.assignedTo}
          currentDueDate={selectedLeadForAssignment.dueDate}
          onSuccess={loadData}
        />
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteConfirmId !== null} onOpenChange={() => setDeleteConfirmId(null)}>
        <AlertDialogContent className="bg-card border-border">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-foreground">Are you sure?</AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground">
              This will permanently delete this lead. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-border text-foreground hover:bg-secondary">Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={() => deleteConfirmId && handleDeleteLead(deleteConfirmId)}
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

export default Leads;
