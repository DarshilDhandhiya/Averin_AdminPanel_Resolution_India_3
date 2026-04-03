import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Combobox } from "@/components/ui/combobox";
import { cn } from "@/lib/utils";
import { Search, Plus, Edit2, Download, Trash2, X, Mail, ChevronsUpDown, Check } from "lucide-react";
import { Quotation, Lead, Customer, Product, QuotationItem } from "@/types";
import { toast } from "sonner";
import { downloadAsPDF, downloadAsImage, downloadAsWord } from "@/lib/exportUtils";
import { sendQuotationEmail } from "@/lib/emailUtils";
import { mongoApi } from "@/lib/mongodb";
import { useAuth } from "@/contexts/AuthContext";
import { PageLoading } from "@/components/ui/loading-spinner";
import { usePagination } from "@/hooks/usePagination";
import { DataTablePagination } from "@/components/ui/data-table-pagination";
import { useUserProfiles } from "@/hooks/useUserProfiles";
import { AuditInfo, AuditTableHeaders, AuditTableCells } from "@/components/AuditInfo";
import { BulkDeleteButton } from "@/components/BulkDeleteButton";

const Quotations = () => {
  const { user } = useAuth();
  const { getUserName } = useUserProfiles();
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [selectedQuotations, setSelectedQuotations] = useState<string[]>([]);
  const [editingQuotation, setEditingQuotation] = useState<Quotation | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Payment Terms management state
  const [paymentTerms, setPaymentTerms] = useState<string[]>([
    "100% Advance with PO",
    "50% Advance with PO, Balance against delivery",
    "50% Advance, 50% against PI"
  ]);
  const [paymentTermsSearch, setPaymentTermsSearch] = useState("");
  const [editingPaymentTerm, setEditingPaymentTerm] = useState<string | null>(null);
  const [editPaymentTermValue, setEditPaymentTermValue] = useState("");
  const [paymentTermsPopoverOpen, setPaymentTermsPopoverOpen] = useState(false);

  // Load payment terms from localStorage
  useEffect(() => {
    const savedTerms = localStorage.getItem("quotation_payment_terms");
    if (savedTerms) {
      setPaymentTerms(JSON.parse(savedTerms));
    }
  }, []);

  // Update localStorage when payment terms change
  useEffect(() => {
    if (paymentTerms.length > 0) {
      localStorage.setItem("quotation_payment_terms", JSON.stringify(paymentTerms));
    }
  }, [paymentTerms]);

  const handleAddPaymentTerm = (name: string) => {
    const trimmed = name.trim();
    if (trimmed && !paymentTerms.includes(trimmed)) {
      setPaymentTerms(prev => [...prev, trimmed]);
      setFormData(prev => ({ ...prev, termsConditions: { ...prev.termsConditions, payment: trimmed } }));
      setPaymentTermsSearch("");
    } else if (paymentTerms.includes(trimmed)) {
      setFormData(prev => ({ ...prev, termsConditions: { ...prev.termsConditions, payment: trimmed } }));
      setPaymentTermsSearch("");
    }
  };

  const handleEditPaymentTerm = (oldName: string, newName: string) => {
    const trimmed = newName.trim();
    if (trimmed && trimmed !== oldName && !paymentTerms.includes(trimmed)) {
      setPaymentTerms(prev => prev.map(t => t === oldName ? trimmed : t));
      if (formData.termsConditions.payment === oldName) {
        setFormData(prev => ({ ...prev, termsConditions: { ...prev.termsConditions, payment: trimmed } }));
      }
    }
    setEditingPaymentTerm(null);
    setEditPaymentTermValue("");
  };

  const handleDeletePaymentTerm = (name: string) => {
    setPaymentTerms(prev => prev.filter(t => t !== name));
    if (formData.termsConditions.payment === name) {
      setFormData(prev => ({ ...prev, termsConditions: { ...prev.termsConditions, payment: "" } }));
    }
  };

  const filteredPaymentTerms = paymentTerms.filter(t => 
    t.toLowerCase().includes(paymentTermsSearch.toLowerCase())
  );

  const [formData, setFormData] = useState({
    quotationNo: "",
    date: new Date().toISOString().split('T')[0],
    referenceNo: "",
    leadId: "",
    subject: "",
    customerId: "",
    endUser: "",
    assignedSalesperson: "",
    gstPercentage: 18,
    discount: 0,
    notes: "",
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
    }
  });

  const [items, setItems] = useState<QuotationItem[]>([{
    productId: "",
    productName: "",
    description: "",
    quantity: 1,
    rate: 0,
    amount: 0
  }]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      if (!user) return;

      const [quotationsData, leadsData, customersData, productsData] = await Promise.all([
        mongoApi.from('quotations').eq('userId', user.id).order('createdAt', { ascending: false }).select(),
        mongoApi.from('leads').eq('userId', user.id).select(),
        mongoApi.from('customers').eq('userId', user.id).select(),
        mongoApi.from('products').eq('userId', user.id).select(),
      ]);

      if (quotationsData.data) {
        setQuotations(quotationsData.data.map((q: any) => ({
          id: q._id,
          quotationNo: q.quotationNo,
          date: q.date,
          referenceNo: q.referenceNo || undefined,
          leadId: q.leadId || undefined,
          subject: q.subject,
          customerId: q.customerId,
          customerName: q.customerName,
          customerEmail: q.customerEmail || undefined,
          customerPhone: q.customerPhone || undefined,
          endUser: q.endUser || undefined,
          assignedSalesperson: q.assignedSalesperson || undefined,
          items: Array.isArray(q.items) ? (q.items as unknown as QuotationItem[]) : [],
          subtotal: Number(q.subtotal),
          gst: Number(q.gst),
          gstPercentage: Number(q.gstPercentage),
          total: Number(q.total),
          discount: q.discount ? Number(q.discount) : undefined,
          notes: q.notes || undefined,
          termsConditions: q.termsConditions as any,
          preparedBy: q.preparedBy,
          contactNumber: q.contactNumber,
          companyName: q.companyName,
          companyEmail: q.companyEmail,
          status: q.status as Quotation['status'],
          attachments: q.attachments || [],
          revisionNo: q.revisionNo || 0,
          createdAt: q.createdAt,
          updatedAt: q.updatedAt || undefined,
          createdBy: q.createdBy || undefined,
          updatedBy: q.updatedBy || undefined,
        })));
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
          createdAt: l.createdTime || l.createdAt,
          updatedAt: l.updatedTime || l.updatedAt || undefined,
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
          quantityPricing: p.quantityPricing as any || [],
          certifications: p.certifications || [],
          filterValues: p.filterValues as any || {},
          createdAt: p.createdAt,
        })));
      }
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      quotationNo: `RE/2026-27/PP/QUO-TR-${String(quotations.length + 1).padStart(3, '0')}`,
      date: new Date().toISOString().split('T')[0],
      referenceNo: "",
      leadId: "",
      subject: "",
      customerId: "",
      endUser: "",
      assignedSalesperson: "",
      gstPercentage: 18,
      discount: 0,
      notes: "",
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
      }
    });
    setItems([{
      productId: "",
      productName: "",
      description: "",
      quantity: 1,
      rate: 0,
      amount: 0
    }]);
    setEditingQuotation(null);
  };

  const handleOpenModal = (quotation?: Quotation) => {
    if (quotation) {
      setEditingQuotation(quotation);
      setFormData({
        quotationNo: quotation.quotationNo,
        date: quotation.date,
        referenceNo: quotation.referenceNo || "",
        leadId: quotation.leadId || "",
        subject: quotation.subject,
        customerId: quotation.customerId,
        endUser: quotation.endUser || "",
        assignedSalesperson: quotation.assignedSalesperson || "",
        gstPercentage: quotation.gstPercentage,
        discount: quotation.discount || 0,
        notes: quotation.notes || "",
        preparedBy: quotation.preparedBy,
        contactNumber: quotation.contactNumber,
        companyName: quotation.companyName,
        companyEmail: quotation.companyEmail,
        termsConditions: {
          ...quotation.termsConditions,
          additionalTerms: quotation.termsConditions.additionalTerms || ""
        }
      });
      setItems(quotation.items);
    } else {
      resetForm();
    }
    setIsModalOpen(true);
  };

  const handleLoadFromLead = (leadId: string) => {
    const lead = leads.find(l => l.id === leadId);
    if (lead) {
      setFormData({
        ...formData,
        leadId: lead.id,
        customerId: lead.customerId,
        subject: `Quotation for ${lead.productName}`
      });
      
      setItems([{
        productId: lead.productId,
        productName: lead.productName,
        description: "",
        quantity: lead.quantityOrdered,
        rate: lead.pricePerUnit,
        amount: lead.quantityOrdered * lead.pricePerUnit
      }]);
    }
  };

  const handleItemChange = (index: number, field: keyof QuotationItem, value: string | number) => {
    const newItems = [...items];
    newItems[index] = { ...newItems[index], [field]: value };
    
    if (field === 'quantity' || field === 'rate') {
      newItems[index].amount = newItems[index].quantity * newItems[index].rate;
    }
    
    setItems(newItems);
  };

  const handleAddItem = () => {
    setItems([...items, {
      productId: "",
      productName: "",
      description: "",
      quantity: 1,
      rate: 0,
      amount: 0
    }]);
  };

  const handleRemoveItem = (index: number) => {
    if (items.length > 1) {
      setItems(items.filter((_, i) => i !== index));
    }
  };

  const handleProductSelect = (index: number, productId: string) => {
    const product = products.find(p => p.id === productId);
    if (product) {
      const newItems = [...items];
      newItems[index] = {
        ...newItems[index],
        productId: productId,
        productName: product.name,
        rate: product.price,
        amount: newItems[index].quantity * product.price
      };
      setItems(newItems);
    }
  };

  const calculateTotals = () => {
    const subtotal = items.reduce((sum, item) => sum + item.amount, 0);
    const gst = (subtotal * formData.gstPercentage) / 100;
    const discount = (subtotal * (formData.discount || 0)) / 100;
    const total = subtotal + gst - discount;
    return { subtotal, gst, total };
  };

  const handleSave = async () => {
    if (!formData.customerId || !formData.subject || items.length === 0) {
      toast.error("Please fill all required fields");
      return;
    }

    const customer = customers.find(c => c.id === formData.customerId);
    if (!customer) {
      toast.error("Invalid customer selected");
      return;
    }

    if (!user) return;

    const { subtotal, gst, total } = calculateTotals();

    const quotationData = {
      quotationNo: formData.quotationNo || `RE/2026-27/PP/QUO-TR-${String(quotations.length + 1).padStart(3, '0')}`,
      date: formData.date,
      referenceNo: formData.referenceNo || null,
      leadId: formData.leadId || null,
      subject: formData.subject,
      customerId: formData.customerId,
      customerName: customer.name,
      customerEmail: customer.email,
      customerPhone: customer.phone,
      endUser: formData.endUser || null,
      assignedSalesperson: formData.assignedSalesperson || null,
      items: items as any,
      subtotal,
      gstPercentage: formData.gstPercentage,
      gst,
      discount: formData.discount || 0,
      total,
      status: editingQuotation?.status || 'Draft',
      notes: formData.notes || null,
      preparedBy: formData.preparedBy,
      contactNumber: formData.contactNumber,
      companyName: formData.companyName,
      companyEmail: formData.companyEmail,
      termsConditions: formData.termsConditions as any,
      userId: user.id,
    };

    if (editingQuotation) {
      // Increment revision number on edit
      const { error } = await mongoApi
        .from('quotations')
        .eq('_id', editingQuotation.id)
        .update({
          ...quotationData,
          revisionNo: (editingQuotation.revisionNo || 0) + 1,
          updatedBy: user.id,
          updatedAt: new Date().toISOString(),
        });

      if (error) {
        toast.error("Failed to update quotation");
        return;
      }
      toast.success("Quotation updated successfully");
    } else {
      const { error } = await mongoApi
        .from('quotations')
        .insert({
          ...quotationData,
          revisionNo: 0,
          createdBy: user.id,
        });

      if (error) {
        toast.error("Failed to create quotation");
        return;
      }
      toast.success("Quotation created successfully");
    }

    if (formData.leadId) {
      await mongoApi.from('leads').eq('_id', formData.leadId).update({ status: 'Quoted' });
    }

    setIsModalOpen(false);
    resetForm();
    loadData();
  };

  const handleDelete = async (id: string) => {
    const { data: orders } = await mongoApi
      .from('orders')
      .eq('quotationId', id)
      .limit(1)
      .select();

    if (orders?.length) {
      toast.error("Cannot delete quotation. It is used in orders.");
      setDeleteConfirmId(null);
      return;
    }
    
    const { error } = await mongoApi.from('quotations').eq('_id', id).delete();

    if (error) {
      toast.error("Failed to delete quotation");
      return;
    }

    loadData();
    toast.success("Quotation deleted successfully");
    setDeleteConfirmId(null);
  };

  const handleBulkDeleteQuotations = async () => {
    const idsToDelete = Array.from(selectedIds);
    let deletedCount = 0;
    let skippedCount = 0;
    for (const id of idsToDelete) {
      const { data: orders } = await mongoApi.from('orders').eq('quotationId', id).limit(1).select();
      if (orders?.length) { skippedCount++; continue; }
      const { error } = await mongoApi.from('quotations').eq('_id', id).delete();
      if (!error) deletedCount++;
    }
    setSelectedIds(new Set());
    loadData();
    if (skippedCount > 0) {
      toast.warning(`Deleted ${deletedCount}, skipped ${skippedCount} (used in orders)`);
    } else {
      toast.success(`Deleted ${deletedCount} quotations successfully`);
    }
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === filteredQuotations.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredQuotations.map(q => q.id)));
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

  const handleUpdateStatus = async (id: string, status: Quotation['status']) => {
    const { error } = await mongoApi
      .from('quotations')
      .eq('_id', id)
      .update({ status });

    if (error) {
      toast.error("Failed to update status");
      return;
    }

    loadData();
    toast.success("Quotation status updated");
  };

  const handleBulkDownload = async (format: 'pdf' | 'word' | 'image') => {
    if (selectedQuotations.length === 0) {
      toast.error("Please select quotations to download");
      return;
    }

    for (const id of selectedQuotations) {
      const quotation = quotations.find(q => q.id === id);
      if (quotation) {
        if (format === 'pdf') await downloadAsPDF(quotation);
        else if (format === 'word') await downloadAsWord(quotation);
        else await downloadAsImage(quotation);
        await new Promise(resolve => setTimeout(resolve, 500));
      }
    }
    
    toast.success(`${selectedQuotations.length} quotation(s) downloaded`);
    setSelectedQuotations([]);
  };

  const handleExport = async (quotation: Quotation, format: 'pdf' | 'word' | 'image') => {
    if (format === 'pdf') await downloadAsPDF(quotation);
    else if (format === 'word') await downloadAsWord(quotation);
    else await downloadAsImage(quotation);
    toast.success(`Quotation exported as ${format.toUpperCase()}`);
  };

  const handleSendEmail = async (quotation: Quotation) => {
    if (!quotation.customerEmail) {
      toast.error("Customer email not found");
      return;
    }

    const success = await sendQuotationEmail(
      quotation.customerEmail,
      quotation.quotationNo,
      quotation.customerName
    );

    if (success) {
      handleUpdateStatus(quotation.id, 'Sent');
      toast.success("Email client opened. Quotation marked as Sent");
    } else {
      toast.error("Failed to open email client");
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Draft': return 'bg-gray-500/20 text-gray-400';
      case 'Sent': return 'bg-blue-500/20 text-blue-400';
      case 'Approved': return 'bg-green-500/20 text-green-400';
      case 'Rejected': return 'bg-red-500/20 text-red-400';
      case 'Converted': return 'bg-purple-500/20 text-purple-400';
      default: return 'bg-gray-500/20 text-gray-400';
    }
  };

  const filteredQuotations = quotations.filter(quot =>
    quot.quotationNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
    quot.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    quot.subject.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const {
    currentPage,
    totalPages,
    paginatedItems: paginatedQuotations,
    goToPage,
    startIndex,
    endIndex,
    totalItems,
  } = usePagination({ items: filteredQuotations, itemsPerPage: 10 });

  const availableLeads = leads; // Show all leads, not just completed
  const { subtotal, gst, total } = calculateTotals();

  if (loading) {
    return <PageLoading text="Loading quotations..." />;
  }

  return (
    <div className="p-4 md:p-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Quotations</h1>
          <p className="text-muted-foreground">Create and manage customer quotations</p>
        </div>

        <div className="flex gap-2">
          <BulkDeleteButton
            selectedCount={selectedIds.size}
            onDelete={handleBulkDeleteQuotations}
            entityName="quotations"
          />
          <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
            <DialogTrigger asChild>
              <Button 
                className="bg-gradient-primary hover:opacity-90 text-primary-foreground"
                onClick={() => handleOpenModal()}
              >
                <Plus className="w-4 h-4 mr-2" />
                New Quotation
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-card border-border max-w-4xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="text-foreground">
                  {editingQuotation ? 'Edit Quotation' : 'Create New Quotation'}
                </DialogTitle>
              </DialogHeader>
              
              <div className="space-y-6">
                {/* Quotation Info */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label className="text-foreground">Quotation No</Label>
                    <Input
                      value={formData.quotationNo}
                      onChange={(e) => setFormData({...formData, quotationNo: e.target.value})}
                      className="bg-secondary border-border text-foreground"
                    />
                  </div>
                  <div>
                    <Label className="text-foreground">Date *</Label>
                    <Input
                      type="date"
                      value={formData.date}
                      onChange={(e) => setFormData({...formData, date: e.target.value})}
                      className="bg-secondary border-border text-foreground"
                    />
                  </div>
                  <div>
                    <Label className="text-foreground">Load from Lead</Label>
                    <Select value={formData.leadId} onValueChange={handleLoadFromLead}>
                      <SelectTrigger className="bg-secondary border-border text-foreground">
                        <SelectValue placeholder="Select lead" />
                      </SelectTrigger>
                      <SelectContent className="bg-popover border-border">
                        {availableLeads.map(lead => (
                          <SelectItem key={lead.id} value={lead.id}>
                            {lead.leadId} - {lead.customerName}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-foreground">Customer *</Label>
                    <Select value={formData.customerId} onValueChange={(value) => setFormData({...formData, customerId: value})}>
                      <SelectTrigger className="bg-secondary border-border text-foreground">
                        <SelectValue placeholder="Select customer" />
                      </SelectTrigger>
                      <SelectContent className="bg-popover border-border">
                        {customers.map(customer => (
                          <SelectItem key={customer.id} value={customer.id}>
                            {customer.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="md:col-span-2">
                    <Label className="text-foreground">Subject *</Label>
                    <Input
                      value={formData.subject}
                      onChange={(e) => setFormData({...formData, subject: e.target.value})}
                      placeholder="Quotation subject"
                      className="bg-secondary border-border text-foreground"
                    />
                  </div>
                </div>

                {/* Items */}
                <div>
                  <div className="flex justify-between items-center mb-4">
                    <Label className="text-foreground text-lg">Products</Label>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleAddItem}
                      className="border-border text-foreground"
                    >
                      <Plus className="w-4 h-4 mr-1" />
                      Add Item
                    </Button>
                  </div>
                  
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-secondary">
                        <TableHead className="text-foreground">Product</TableHead>
                        <TableHead className="text-foreground">Description</TableHead>
                        <TableHead className="text-foreground w-24">Qty</TableHead>
                        <TableHead className="text-foreground w-32">Rate</TableHead>
                        <TableHead className="text-foreground w-32">Amount</TableHead>
                        <TableHead className="text-foreground w-16"></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {items.map((item, index) => (
                        <TableRow key={index}>
                          <TableCell>
                            <Combobox
                              options={products.map(p => ({
                                value: p.id,
                                label: `${p.name} (Stock: ${p.stock})`
                              }))}
                              value={item.productId}
                              onValueChange={(value) => handleProductSelect(index, value)}
                              placeholder="Select product"
                              searchPlaceholder="Search products..."
                              emptyText="No products found"
                            />
                          </TableCell>
                          <TableCell>
                            <Input
                              value={item.description}
                              onChange={(e) => handleItemChange(index, 'description', e.target.value)}
                              placeholder="Description"
                              className="bg-secondary border-border text-foreground"
                            />
                          </TableCell>
                          <TableCell>
                            <Input
                              type="number"
                              value={item.quantity}
                              onChange={(e) => handleItemChange(index, 'quantity', parseFloat(e.target.value) || 0)}
                              className="bg-secondary border-border text-foreground"
                            />
                          </TableCell>
                          <TableCell>
                            <Input
                              type="number"
                              value={item.rate}
                              onChange={(e) => handleItemChange(index, 'rate', parseFloat(e.target.value) || 0)}
                              className="bg-secondary border-border text-foreground"
                            />
                          </TableCell>
                          <TableCell className="text-foreground font-medium">
                            ₹{item.amount.toLocaleString()}
                          </TableCell>
                          <TableCell>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => handleRemoveItem(index)}
                              className="text-destructive hover:text-destructive"
                            >
                              <X className="w-4 h-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                {/* Summary */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <Label className="text-foreground">GST %</Label>
                      <Input
                        type="number"
                        value={formData.gstPercentage}
                        onChange={(e) => setFormData({...formData, gstPercentage: parseFloat(e.target.value) || 0})}
                        className="bg-secondary border-border text-foreground w-24"
                      />
                    </div>
                    <div>
                      <Label className="text-foreground">Discount %</Label>
                      <Input
                        type="number"
                        value={formData.discount}
                        onChange={(e) => setFormData({...formData, discount: parseFloat(e.target.value) || 0})}
                        className="bg-secondary border-border text-foreground w-24"
                      />
                    </div>
                  </div>
                  
                  <Card className="bg-secondary border-border p-4">
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Subtotal:</span>
                        <span className="text-foreground">₹{subtotal.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">GST ({formData.gstPercentage}%):</span>
                        <span className="text-foreground">₹{gst.toLocaleString()}</span>
                      </div>
                      {formData.discount > 0 && (
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Discount ({formData.discount}%):</span>
                          <span className="text-destructive">-₹{((subtotal * formData.discount) / 100).toLocaleString()}</span>
                        </div>
                      )}
                      <div className="flex justify-between border-t border-border pt-2">
                        <span className="text-foreground font-bold">Total:</span>
                        <span className="text-foreground font-bold">₹{total.toLocaleString()}</span>
                      </div>
                    </div>
                  </Card>
                </div>

                {/* Terms & Conditions */}
                <div>
                  <Label className="text-foreground text-lg mb-4 block">Terms & Conditions</Label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label className="text-muted-foreground text-sm">GST</Label>
                      <Input
                        value={formData.termsConditions.gst}
                        onChange={(e) => setFormData({
                          ...formData,
                          termsConditions: {...formData.termsConditions, gst: e.target.value}
                        })}
                        className="bg-secondary border-border text-foreground"
                      />
                    </div>
                    <div>
                      <Label className="text-muted-foreground text-sm">Payment Terms</Label>
                      <Popover open={paymentTermsPopoverOpen} onOpenChange={setPaymentTermsPopoverOpen}>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            role="combobox"
                            className="w-full justify-between bg-secondary border-border text-foreground"
                          >
                            {formData.termsConditions.payment || "Select payment term..."}
                            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-full p-0 bg-popover border-border">
                          <Command>
                            <CommandInput
                              placeholder="Search or add term..."
                              value={paymentTermsSearch}
                              onValueChange={setPaymentTermsSearch}
                            />
                            <CommandList>
                              <CommandEmpty>
                                {paymentTermsSearch.trim() && (
                                  <Button
                                    variant="ghost"
                                    className="w-full justify-start"
                                    onClick={() => {
                                      handleAddPaymentTerm(paymentTermsSearch);
                                      setPaymentTermsPopoverOpen(false);
                                    }}
                                  >
                                    <Plus className="w-4 h-4 mr-2" />
                                    Add "{paymentTermsSearch}"
                                  </Button>
                                )}
                              </CommandEmpty>
                              <CommandGroup>
                                {filteredPaymentTerms.map((term) => (
                                  <CommandItem
                                    key={term}
                                    value={term}
                                    onSelect={() => {
                                      setFormData({
                                        ...formData,
                                        termsConditions: {...formData.termsConditions, payment: term}
                                      });
                                      setPaymentTermsPopoverOpen(false);
                                    }}
                                    className="flex items-center justify-between"
                                  >
                                    <div className="flex items-center">
                                      <Check
                                        className={cn(
                                          "mr-2 h-4 w-4",
                                          formData.termsConditions.payment === term ? "opacity-100" : "opacity-0"
                                        )}
                                      />
                                      {editingPaymentTerm === term ? (
                                        <Input
                                          value={editPaymentTermValue}
                                          onChange={(e) => setEditPaymentTermValue(e.target.value)}
                                          onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                              handleEditPaymentTerm(term, editPaymentTermValue);
                                            } else if (e.key === 'Escape') {
                                              setEditingPaymentTerm(null);
                                            }
                                          }}
                                          onClick={(e) => e.stopPropagation()}
                                          className="h-6 py-0"
                                          autoFocus
                                        />
                                      ) : (
                                        <span>{term}</span>
                                      )}
                                    </div>
                                    <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        className="h-6 w-6 p-0"
                                        onClick={() => {
                                          setEditingPaymentTerm(term);
                                          setEditPaymentTermValue(term);
                                        }}
                                      >
                                        <Edit2 className="h-3 w-3" />
                                      </Button>
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        className="h-6 w-6 p-0 text-destructive"
                                        onClick={() => handleDeletePaymentTerm(term)}
                                      >
                                        <Trash2 className="h-3 w-3" />
                                      </Button>
                                    </div>
                                  </CommandItem>
                                ))}
                              </CommandGroup>
                            </CommandList>
                          </Command>
                        </PopoverContent>
                      </Popover>
                    </div>
                    <div>
                      <Label className="text-muted-foreground text-sm">Freight</Label>
                      <Input
                        value={formData.termsConditions.freight}
                        onChange={(e) => setFormData({
                          ...formData,
                          termsConditions: {...formData.termsConditions, freight: e.target.value}
                        })}
                        className="bg-secondary border-border text-foreground"
                      />
                    </div>
                    <div>
                      <Label className="text-muted-foreground text-sm">Validity</Label>
                      <Input
                        value={formData.termsConditions.validity}
                        onChange={(e) => setFormData({
                          ...formData,
                          termsConditions: {...formData.termsConditions, validity: e.target.value}
                        })}
                        className="bg-secondary border-border text-foreground"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <Label className="text-muted-foreground text-sm">Delivery</Label>
                      <Input
                        value={formData.termsConditions.delivery}
                        onChange={(e) => setFormData({
                          ...formData,
                          termsConditions: {...formData.termsConditions, delivery: e.target.value}
                        })}
                        className="bg-secondary border-border text-foreground"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <Label className="text-muted-foreground text-sm">Additional Terms</Label>
                      <Textarea
                        value={formData.termsConditions.additionalTerms}
                        onChange={(e) => setFormData({
                          ...formData,
                          termsConditions: {...formData.termsConditions, additionalTerms: e.target.value}
                        })}
                        className="bg-secondary border-border text-foreground"
                        rows={3}
                      />
                    </div>
                  </div>
                </div>

                {/* Footer */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label className="text-foreground">Prepared By</Label>
                    <Input
                      value={formData.preparedBy}
                      onChange={(e) => setFormData({...formData, preparedBy: e.target.value})}
                      className="bg-secondary border-border text-foreground"
                    />
                  </div>
                  <div>
                    <Label className="text-foreground">Contact Number</Label>
                    <Input
                      value={formData.contactNumber}
                      onChange={(e) => setFormData({...formData, contactNumber: e.target.value})}
                      className="bg-secondary border-border text-foreground"
                    />
                  </div>
                  <div>
                    <Label className="text-foreground">Company Email</Label>
                    <Input
                      value={formData.companyEmail}
                      onChange={(e) => setFormData({...formData, companyEmail: e.target.value})}
                      className="bg-secondary border-border text-foreground"
                    />
                  </div>
                </div>

                <div>
                  <Label className="text-foreground">Notes</Label>
                  <Textarea
                    value={formData.notes}
                    onChange={(e) => setFormData({...formData, notes: e.target.value})}
                    placeholder="Additional notes..."
                    className="bg-secondary border-border text-foreground"
                  />
                </div>

                <div className="flex gap-2 pt-4">
                  <Button 
                    onClick={handleSave}
                    className="flex-1 bg-gradient-primary hover:opacity-90 text-primary-foreground"
                  >
                    {editingQuotation ? 'Update Quotation' : 'Create Quotation'}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setIsModalOpen(false);
                      resetForm();
                    }}
                    className="border-border text-foreground hover:bg-secondary"
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
          <Input
            type="text"
            placeholder="Search quotations..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 bg-card border-border text-foreground"
          />
        </div>
      </div>

      <div className="overflow-x-auto border border-border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow className="bg-secondary">
              <TableHead className="text-foreground">
                <Checkbox
                  checked={selectedIds.size === filteredQuotations.length && filteredQuotations.length > 0}
                  onCheckedChange={toggleSelectAll}
                />
              </TableHead>
              <TableHead className="text-foreground">Quotation No</TableHead>
              <TableHead className="text-foreground">Customer</TableHead>
              <TableHead className="text-foreground">Subject</TableHead>
              <TableHead className="text-foreground">Total</TableHead>
              <TableHead className="text-foreground">Status</TableHead>
              <TableHead className="text-foreground">Date</TableHead>
              <AuditTableHeaders />
              <TableHead className="text-foreground">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedQuotations.map(quotation => (
              <TableRow key={quotation.id} className="hover:bg-secondary/50">
                <TableCell>
                  <Checkbox
                    checked={selectedIds.has(quotation.id)}
                    onCheckedChange={() => toggleSelectItem(quotation.id)}
                  />
                </TableCell>
                <TableCell className="font-mono text-foreground">{quotation.quotationNo}</TableCell>
                <TableCell className="text-foreground">{quotation.customerName}</TableCell>
                <TableCell className="text-foreground max-w-[200px] truncate">{quotation.subject}</TableCell>
                <TableCell className="text-foreground font-medium">₹{quotation.total.toLocaleString()}</TableCell>
                <TableCell>
                  <Select value={quotation.status} onValueChange={(value) => handleUpdateStatus(quotation.id, value as Quotation['status'])}>
                    <SelectTrigger className="w-28 h-7 bg-secondary border-border text-foreground text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-popover border-border">
                      <SelectItem value="Draft">Draft</SelectItem>
                      <SelectItem value="Sent">Sent</SelectItem>
                      <SelectItem value="Approved">Approved</SelectItem>
                      <SelectItem value="Rejected">Rejected</SelectItem>
                    </SelectContent>
                  </Select>
                </TableCell>
                <TableCell className="text-foreground text-sm">{new Date(quotation.date).toLocaleDateString()}</TableCell>
                <AuditTableCells
                  createdAt={quotation.createdAt}
                  updatedAt={quotation.updatedAt}
                  createdBy={quotation.createdBy}
                  updatedBy={quotation.updatedBy}
                  getUserName={getUserName}
                />
                <TableCell>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleOpenModal(quotation)}
                      className="h-8 w-8 p-0"
                    >
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Select onValueChange={(format) => handleExport(quotation, format as 'pdf' | 'word' | 'image')}>
                      <SelectTrigger className="h-8 w-8 p-0 border-0 bg-transparent">
                        <Download className="w-4 h-4" />
                      </SelectTrigger>
                      <SelectContent className="bg-popover border-border">
                        <SelectItem value="pdf">PDF</SelectItem>
                        <SelectItem value="word">Word</SelectItem>
                        <SelectItem value="image">Image</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleSendEmail(quotation)}
                      className="h-8 w-8 p-0"
                    >
                      <Mail className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setDeleteConfirmId(quotation.id)}
                      className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {filteredQuotations.length === 0 && (
        <div className="text-center py-12">
          <Download className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-20" />
          <p className="text-muted-foreground">No quotations found. Create your first quotation to get started.</p>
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

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteConfirmId !== null} onOpenChange={() => setDeleteConfirmId(null)}>
        <AlertDialogContent className="bg-card border-border">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-foreground">Are you sure?</AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground">
              This will permanently delete this quotation. This action cannot be undone.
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

export default Quotations;
