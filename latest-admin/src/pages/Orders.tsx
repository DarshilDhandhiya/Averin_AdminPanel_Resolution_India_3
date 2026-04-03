import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Search, Plus, Eye, Package, Trash2, Grid3x3, List } from "lucide-react";
import { Order, Quotation } from "@/types";
import { toast } from "sonner";
import { mongoApi } from "@/lib/mongodb";
import { useAuth } from "@/contexts/AuthContext";
import { PageLoading } from "@/components/ui/loading-spinner";
import { usePagination } from "@/hooks/usePagination";
import { DataTablePagination } from "@/components/ui/data-table-pagination";
import { useUserProfiles } from "@/hooks/useUserProfiles";
import { AuditInfo, AuditTableHeaders, AuditTableCells } from "@/components/AuditInfo";
import { BulkDeleteButton } from "@/components/BulkDeleteButton";
import { Checkbox } from "@/components/ui/checkbox";
import { BarcodeDisplay } from "@/components/BarcodeDisplay";

const Orders = () => {
  const { user } = useAuth();
  const { getUserName } = useUserProfiles();
  const [orders, setOrders] = useState<Order[]>([]);
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [selectedQuotationId, setSelectedQuotationId] = useState("");
  const [viewMode, setViewMode] = useState<"card" | "list">("list");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [editingShippedNo, setEditingShippedNo] = useState("");
  const [editingInvoiceNo, setEditingInvoiceNo] = useState("");
  const [editingPaidAmount, setEditingPaidAmount] = useState("");
  const [isEditingShippedNo, setIsEditingShippedNo] = useState(false);
  const [isEditingInvoiceNo, setIsEditingInvoiceNo] = useState(false);
  const [isEditingPaidAmount, setIsEditingPaidAmount] = useState(false);
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [productBarcodes, setProductBarcodes] = useState<Record<string, string>>({});

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      if (!user) return;

      const [ordersData, quotationsData, productsData] = await Promise.all([
        mongoApi.from<any>('orders').order('createdAt', { ascending: false }).select(),
        mongoApi.from<any>('quotations').select(),
        mongoApi.from<any>('products').select(),
      ]);

      // Build barcode lookup map
      if (productsData.data) {
        const barcodeMap: Record<string, string> = {};
        productsData.data.forEach((p: any) => {
          if (p.barcodeNo) {
            barcodeMap[p._id] = p.barcodeNo;
          }
        });
        setProductBarcodes(barcodeMap);
      }

      if (ordersData.data) {
        setOrders(ordersData.data.map((o: any) => ({
          id: o._id,
          orderNo: o.orderNo,
          quotationId: o.quotationId || undefined,
          customerId: o.customerId,
          customerName: o.customerName,
          items: Array.isArray(o.items) ? (o.items as unknown as any[]) : [],
          subtotal: Number(o.subtotal),
          gst: Number(o.gst),
          total: Number(o.total),
          paymentStatus: o.paymentStatus as Order['paymentStatus'],
          paymentAmount: Number(o.paymentAmount),
          orderStatus: o.orderStatus as Order['orderStatus'],
          shippedNo: o.shippedNo || undefined,
          invoiceNo: o.invoiceNo || undefined,
          createdAt: o.createdAt,
          updatedAt: o.updatedAt || undefined,
          createdBy: o.createdBy || undefined,
          updatedBy: o.updatedBy || undefined,
        })));
      }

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
          items: Array.isArray(q.items) ? (q.items as unknown as any[]) : [],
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
        })));
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCreateFromQuotation = async () => {
    const quotation = quotations.find(q => q.id === selectedQuotationId);
    if (!quotation) {
      toast.error("Please select a valid quotation");
      return;
    }

    if (quotation.status !== 'Approved') {
      toast.error("Only approved quotations can be converted to orders");
      return;
    }

    // Check if order already exists for this quotation
    const existingOrder = orders.find(o => o.quotationId === quotation.id);
    if (existingOrder) {
      toast.error("An order already exists for this quotation");
      return;
    }

    if (!user) return;

    const { error } = await mongoApi.from('orders').insert({
      orderNo: `O-${new Date().getFullYear()}-${Date.now().toString().slice(-4)}`,
      quotationId: quotation.id,
      customerId: quotation.customerId,
      customerName: quotation.customerName,
      items: quotation.items as any,
      subtotal: quotation.subtotal,
      gst: quotation.gst,
      total: quotation.total,
      paymentStatus: 'Pending',
      paymentAmount: 0,
      orderStatus: 'Processing',
      userId: user.id,
      createdBy: user.id,
    });

    if (error) {
      toast.error("Failed to create order");
      return;
    }

    toast.success("Order created successfully");
    setIsModalOpen(false);
    setSelectedQuotationId("");
    loadData();
  };

  const handleDelete = async (id: string) => {
    const { error } = await mongoApi.from<any>('orders').eq('_id', id).delete();

    if (error) {
      toast.error("Failed to delete order");
      return;
    }

    loadData();
    toast.success("Order deleted successfully");
    setDeleteConfirmId(null);
  };

  const handleBulkDelete = async () => {
    const idsToDelete = Array.from(selectedIds);
    let deletedCount = 0;
    for (const id of idsToDelete) {
      const { error } = await mongoApi.from<any>('orders').eq('_id', id).delete();
      if (!error) deletedCount++;
    }
    setSelectedIds(new Set());
    loadData();
    toast.success(`Deleted ${deletedCount} orders successfully`);
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === filteredOrders.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredOrders.map(o => o.id)));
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

  const handleUpdateOrderStatus = async (id: string, orderStatus: Order['orderStatus']) => {
    // Validate Shipped No. and Invoice No. if changing status to Shipped
    if (orderStatus === 'Shipped') {
      // Re-fetch the latest order data to check for updates
      const { data: latestOrder } = await mongoApi
        .from<any>('orders')
        .eq('_id', id)
        .single();
      
      if (!latestOrder?.shippedNo || !latestOrder?.invoiceNo) {
        toast.error("Please add Shipped No. and Invoice No. before marking as Shipped");
        return;
      }
    }

    const { error } = await mongoApi
      .from<any>('orders')
      .eq('_id', id)
      .update({ orderStatus, updatedBy: user?.id, updatedAt: new Date().toISOString() });

    if (error) {
      toast.error("Failed to update order status");
      return;
    }

    loadData();
    toast.success("Order status updated");
  };

  const handleUpdatePaymentStatus = async (id: string, paymentStatus: Order['paymentStatus']) => {
    const { error } = await mongoApi
      .from<any>('orders')
      .eq('_id', id)
      .update({ paymentStatus, updatedBy: user?.id, updatedAt: new Date().toISOString() });

    if (error) {
      toast.error("Failed to update payment status");
      return;
    }

    loadData();
    toast.success("Payment status updated");
  };

  const getPaymentStatusColor = (status: string) => {
    switch (status) {
      case 'Paid': return 'bg-green-500/20 text-green-400';
      case 'Partial': return 'bg-yellow-500/20 text-yellow-400';
      case 'Pending': return 'bg-red-500/20 text-red-400';
      default: return 'bg-gray-500/20 text-gray-400';
    }
  };

  const getOrderStatusColor = (status: string) => {
    switch (status) {
      case 'Delivered': return 'bg-green-500/20 text-green-400';
      case 'Shipped': return 'bg-blue-500/20 text-blue-400';
      case 'Processing': return 'bg-yellow-500/20 text-yellow-400';
      case 'Cancelled': return 'bg-red-500/20 text-red-400';
      default: return 'bg-gray-500/20 text-gray-400';
    }
  };

  const filteredOrders = orders.filter(order =>
    order.orderNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.customerName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const {
    currentPage,
    totalPages,
    paginatedItems: paginatedOrders,
    goToPage,
    startIndex,
    endIndex,
    totalItems,
  } = usePagination({ items: filteredOrders, itemsPerPage: 10 });

  // Get accepted quotations that haven't been converted to orders yet
  const acceptedQuotations = quotations.filter(quot => 
    quot.status === 'Approved' && !orders.some(o => o.quotationId === quot.id)
  );

  const handleOpenDetails = (order: Order) => {
    setSelectedOrder(order);
    setEditingShippedNo(order.shippedNo || '');
    setEditingInvoiceNo(order.invoiceNo || '');
    setEditingPaidAmount(order.paymentAmount.toString());
    setIsEditingShippedNo(false);
    setIsEditingInvoiceNo(false);
    setIsEditingPaidAmount(false);
    setIsDetailsOpen(true);
  };

  const handleSaveShippedNo = async () => {
    if (!selectedOrder) return;
    if (!editingShippedNo.trim()) {
      toast.error("Shipped No. cannot be empty");
      return;
    }
    // Check for uniqueness
    const { data: existingOrders } = await mongoApi
      .from<any>('orders')
      .eq('shippedNo', editingShippedNo.trim())
      .neq('_id', selectedOrder.id)
      .select();
    
    if (existingOrders && existingOrders.length > 0) {
      toast.error("This Shipped No. is already used by another order");
      return;
    }

    const { error } = await mongoApi
      .from<any>('orders')
      .eq('_id', selectedOrder.id)
      .update({ shippedNo: editingShippedNo.trim(), updatedBy: user?.id, updatedAt: new Date().toISOString() });
    
    if (error) {
      toast.error("Failed to update shipping number");
    } else {
      setSelectedOrder({ ...selectedOrder, shippedNo: editingShippedNo.trim() });
      setIsEditingShippedNo(false);
      toast.success("Shipped No. saved");
      loadData();
    }
  };

  const handleSaveInvoiceNo = async () => {
    if (!selectedOrder) return;
    if (!editingInvoiceNo.trim()) {
      toast.error("Invoice No. cannot be empty");
      return;
    }
    // Check for uniqueness
    const { data: existingOrders } = await mongoApi
      .from<any>('orders')
      .eq('invoiceNo', editingInvoiceNo.trim())
      .neq('_id', selectedOrder.id)
      .select();
    
    if (existingOrders && existingOrders.length > 0) {
      toast.error("This Invoice No. is already used by another order");
      return;
    }

    const { error } = await mongoApi
      .from<any>('orders')
      .eq('_id', selectedOrder.id)
      .update({ invoiceNo: editingInvoiceNo.trim(), updatedBy: user?.id, updatedAt: new Date().toISOString() });
    
    if (error) {
      toast.error("Failed to update invoice number");
    } else {
      setSelectedOrder({ ...selectedOrder, invoiceNo: editingInvoiceNo.trim() });
      setIsEditingInvoiceNo(false);
      toast.success("Invoice No. saved");
      loadData();
    }
  };

  const handleSavePaidAmount = async () => {
    if (!selectedOrder) return;
    const amount = parseFloat(editingPaidAmount) || 0;
    if (amount < 0) {
      toast.error("Paid amount cannot be negative");
      return;
    }
    if (amount > selectedOrder.total) {
      toast.error("Paid amount cannot exceed total");
      return;
    }
    const { error } = await mongoApi
      .from<any>('orders')
      .eq('_id', selectedOrder.id)
      .update({ paymentAmount: amount, updatedBy: user?.id, updatedAt: new Date().toISOString() });
    
    if (error) {
      toast.error("Failed to update paid amount");
    } else {
      setSelectedOrder({ ...selectedOrder, paymentAmount: amount });
      setIsEditingPaidAmount(false);
      toast.success("Paid amount saved");
      loadData();
    }
  };

  if (loading) {
    return <PageLoading text="Loading orders..." />;
  }

  return (
    <div className="p-4 md:p-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Orders</h1>
          <p className="text-muted-foreground">Manage customer orders and deliveries</p>
        </div>

        <div className="flex gap-2">
          <BulkDeleteButton
            selectedCount={selectedIds.size}
            onDelete={handleBulkDelete}
            entityName="orders"
          />
          <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
            <DialogTrigger asChild>
              <Button className="bg-gradient-primary hover:opacity-90 text-primary-foreground">
                <Plus className="w-4 h-4 mr-2" />
                Create Order
              </Button>
            </DialogTrigger>
          <DialogContent className="bg-card border-border">
            <DialogHeader>
              <DialogTitle className="text-foreground">Create Order from Quotation</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label className="text-foreground">Select Accepted Quotation *</Label>
                <Select value={selectedQuotationId} onValueChange={setSelectedQuotationId}>
                  <SelectTrigger className="bg-secondary border-border text-foreground">
                    <SelectValue placeholder="Select an accepted quotation" />
                  </SelectTrigger>
                  <SelectContent className="bg-popover border-border">
                    {acceptedQuotations.map(quot => (
                      <SelectItem key={quot.id} value={quot.id}>
                        {quot.quotationNo} - {quot.customerName} - ₹{quot.total.toLocaleString()}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex gap-2 pt-4">
                <Button 
                  onClick={handleCreateFromQuotation}
                  className="flex-1 bg-gradient-primary hover:opacity-90 text-primary-foreground"
                  disabled={!selectedQuotationId}
                >
                  Create Order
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
      </div>

      <div className="mb-6 flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
          <Input
            type="text"
            placeholder="Search orders..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 bg-card border-border text-foreground"
          />
        </div>
        <div className="flex gap-2">
          <Button
            variant={viewMode === "card" ? "default" : "outline"}
            size="sm"
            onClick={() => setViewMode("card")}
            className={viewMode === "card" ? "bg-primary text-primary-foreground" : "border-border"}
          >
            <Grid3x3 className="w-4 h-4" />
          </Button>
          <Button
            variant={viewMode === "list" ? "default" : "outline"}
            size="sm"
            onClick={() => setViewMode("list")}
            className={viewMode === "list" ? "bg-primary text-primary-foreground" : "border-border"}
          >
            <List className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {acceptedQuotations.length > 0 && (
        <Card className="bg-card border-border p-4 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-foreground mb-1">Ready to Order</h2>
              <p className="text-sm text-muted-foreground">
                {acceptedQuotations.length} quotation(s) ready to convert
              </p>
            </div>
            <Button 
              variant="outline" 
              size="sm"
              className="border-primary text-primary hover:bg-primary/10"
              onClick={() => setIsModalOpen(true)}
            >
              <Package className="w-4 h-4 mr-2" />
              Convert
            </Button>
          </div>
        </Card>
      )}

      {viewMode === "card" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-4">
          {paginatedOrders.map(order => (
            <Card key={order.id} className="bg-card border-border p-4 hover:shadow-glow transition-all">
              <div className="mb-3">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h3 className="text-sm font-medium text-foreground">{order.orderNo}</h3>
                    <p className="text-xs text-muted-foreground">{order.customerName}</p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                    onClick={() => setDeleteConfirmId(order.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <Label className="text-xs text-muted-foreground">Order Status</Label>
                    <Select
                      value={order.orderStatus}
                      onValueChange={(value) => handleUpdateOrderStatus(order.id, value as Order['orderStatus'])}
                    >
                      <SelectTrigger className="h-7 bg-secondary border-border text-foreground text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-popover border-border">
                        <SelectItem value="Processing" className="bg-yellow-500/20 text-yellow-400">Processing</SelectItem>
                        <SelectItem value="Shipped" className="bg-blue-500/20 text-blue-400">Shipped</SelectItem>
                        <SelectItem value="Delivered" className="bg-green-500/20 text-green-400">Delivered</SelectItem>
                        <SelectItem value="Cancelled" className="bg-red-500/20 text-red-400">Cancelled</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Payment</Label>
                    <Select
                      value={order.paymentStatus}
                      onValueChange={(value) => handleUpdatePaymentStatus(order.id, value as Order['paymentStatus'])}
                    >
                      <SelectTrigger className="h-7 bg-secondary border-border text-foreground text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-popover border-border">
                        <SelectItem value="Pending" className="bg-red-500/20 text-red-400">Pending</SelectItem>
                        <SelectItem value="Partial" className="bg-yellow-500/20 text-yellow-400">Partial</SelectItem>
                        <SelectItem value="Paid" className="bg-green-500/20 text-green-400">Paid</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
              <div className="flex justify-between items-center pt-2 border-t border-border">
                <span className="text-lg font-bold text-foreground">₹{order.total.toLocaleString()}</span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleOpenDetails(order)}
                >
                  <Eye className="w-4 h-4 mr-1" />
                  View
                </Button>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-secondary">
                <TableHead className="w-12">
                  <Checkbox
                    checked={selectedIds.size === filteredOrders.length && filteredOrders.length > 0}
                    onCheckedChange={toggleSelectAll}
                  />
                </TableHead>
                <TableHead>Order No</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Items</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Order Status</TableHead>
                <TableHead>Payment</TableHead>
                <AuditTableHeaders />
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedOrders.map(order => (
                <TableRow key={order.id} className="border-b border-border">
                  <TableCell>
                    <Checkbox
                      checked={selectedIds.has(order.id)}
                      onCheckedChange={() => toggleSelectItem(order.id)}
                    />
                  </TableCell>
                  <TableCell className="font-mono text-sm">{order.orderNo}</TableCell>
                  <TableCell>{order.customerName}</TableCell>
                  <TableCell>{order.items.length} items</TableCell>
                  <TableCell className="font-semibold">₹{order.total.toLocaleString()}</TableCell>
                  <TableCell>
                    <Select
                      value={order.orderStatus}
                      onValueChange={(value) => handleUpdateOrderStatus(order.id, value as Order['orderStatus'])}
                    >
                      <SelectTrigger className="h-7 w-28 bg-secondary border-border text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-popover border-border">
                        <SelectItem value="Processing">Processing</SelectItem>
                        <SelectItem value="Shipped">Shipped</SelectItem>
                        <SelectItem value="Delivered">Delivered</SelectItem>
                        <SelectItem value="Cancelled">Cancelled</SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell>
                    <Badge className={getPaymentStatusColor(order.paymentStatus)}>
                      {order.paymentStatus}
                    </Badge>
                  </TableCell>
                  <AuditTableCells
                    createdAt={order.createdAt}
                    updatedAt={order.updatedAt}
                    createdBy={order.createdBy}
                    updatedBy={order.updatedBy}
                    getUserName={getUserName}
                  />
                  <TableCell>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleOpenDetails(order)}
                        className="h-8 w-8 p-0"
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setDeleteConfirmId(order.id)}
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
      )}

      {paginatedOrders.length === 0 && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No orders found</p>
        </div>
      )}

      {/* Order Details Dialog */}
      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="bg-card border-border max-w-4xl max-h-[90vh] overflow-y-auto">
          {selectedOrder && (
            <>
              <DialogHeader>
                <DialogTitle className="text-foreground">Order Details - {selectedOrder.orderNo}</DialogTitle>
              </DialogHeader>
              <div className="space-y-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <Label className="text-muted-foreground text-sm">Customer</Label>
                    <p className="text-foreground font-medium">{selectedOrder.customerName}</p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground text-sm">Total</Label>
                    <p className="text-foreground font-bold text-lg">₹{selectedOrder.total.toLocaleString()}</p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground text-sm">Order Status</Label>
                    <Badge className={getOrderStatusColor(selectedOrder.orderStatus)}>
                      {selectedOrder.orderStatus}
                    </Badge>
                  </div>
                  <div>
                    <Label className="text-muted-foreground text-sm">Payment Status</Label>
                    <Badge className={getPaymentStatusColor(selectedOrder.paymentStatus)}>
                      {selectedOrder.paymentStatus}
                    </Badge>
                  </div>
                </div>

                <div>
                  <Label className="text-muted-foreground text-sm mb-2 block">Order Items</Label>
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-secondary">
                        <TableHead>Product</TableHead>
                        <TableHead>Qty</TableHead>
                        <TableHead>Rate</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Barcode</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {selectedOrder.items.map((item: any, index: number) => (
                        <TableRow key={index}>
                          <TableCell>{item.productName}</TableCell>
                          <TableCell>{item.quantity}</TableCell>
                          <TableCell>₹{item.rate?.toLocaleString()}</TableCell>
                          <TableCell>₹{item.amount?.toLocaleString()}</TableCell>
                          <TableCell>
                            {productBarcodes[item.productId] && (
                              <BarcodeDisplay value={productBarcodes[item.productId]} />
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <Label className="text-muted-foreground text-sm">Shipped No.</Label>
                    <div className="flex gap-2 mt-1">
                      <Input
                        value={editingShippedNo}
                        onChange={(e) => {
                          setEditingShippedNo(e.target.value);
                          setIsEditingShippedNo(true);
                        }}
                        placeholder="Enter shipping number"
                        className="bg-secondary border-border text-foreground text-sm h-8"
                      />
                      {isEditingShippedNo && editingShippedNo !== (selectedOrder.shippedNo || '') && (
                        <>
                          <Button size="sm" onClick={handleSaveShippedNo} className="bg-primary text-primary-foreground h-8">
                            Save
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setEditingShippedNo(selectedOrder.shippedNo || '');
                              setIsEditingShippedNo(false);
                            }}
                            className="border-border h-8"
                          >
                            Cancel
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="col-span-2">
                    <Label className="text-muted-foreground text-sm">Invoice No.</Label>
                    <div className="flex gap-2 mt-1">
                      <Input
                        value={editingInvoiceNo}
                        onChange={(e) => {
                          setEditingInvoiceNo(e.target.value);
                          setIsEditingInvoiceNo(true);
                        }}
                        placeholder="Enter invoice number"
                        className="bg-secondary border-border text-foreground text-sm h-8"
                      />
                      {isEditingInvoiceNo && editingInvoiceNo !== (selectedOrder.invoiceNo || '') && (
                        <>
                          <Button size="sm" onClick={handleSaveInvoiceNo} className="bg-primary text-primary-foreground h-8">
                            Save
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setEditingInvoiceNo(selectedOrder.invoiceNo || '');
                              setIsEditingInvoiceNo(false);
                            }}
                            className="border-border h-8"
                          >
                            Cancel
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="bg-secondary/50 rounded-lg p-4">
                  <h4 className="font-medium text-foreground mb-3">Payment Summary</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Subtotal:</span>
                      <span className="text-foreground">₹{selectedOrder.subtotal.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">GST:</span>
                      <span className="text-foreground">₹{selectedOrder.gst.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between font-bold border-t border-border pt-2">
                      <span className="text-foreground">Total:</span>
                      <span className="text-foreground">₹{selectedOrder.total.toLocaleString()}</span>
                    </div>
                    <div className="col-span-2">
                      <Label className="text-muted-foreground text-sm">Paid Amount</Label>
                      <div className="flex gap-2 mt-1">
                        <Input
                          type="number"
                          value={editingPaidAmount}
                          onChange={(e) => {
                            setEditingPaidAmount(e.target.value);
                            setIsEditingPaidAmount(true);
                          }}
                          placeholder="0"
                          className="bg-secondary border-border text-foreground text-sm h-8"
                        />
                        {isEditingPaidAmount && editingPaidAmount !== selectedOrder.paymentAmount.toString() && (
                          <>
                            <Button size="sm" onClick={handleSavePaidAmount} className="bg-primary text-primary-foreground h-8">
                              Save
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setEditingPaidAmount(selectedOrder.paymentAmount.toString());
                                setIsEditingPaidAmount(false);
                              }}
                              className="border-border h-8"
                            >
                              Cancel
                            </Button>
                          </>
                        )}
                      </div>
                    </div>
                    <div className="flex justify-between pt-2">
                      <span className="text-muted-foreground">Balance:</span>
                      <span className="text-destructive font-medium">₹{(selectedOrder.total - (parseFloat(editingPaidAmount) || selectedOrder.paymentAmount)).toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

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
              This will permanently delete this order. This action cannot be undone.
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

export default Orders;
