import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  Search,
  Plus,
  Edit2,
  Trash2,
  Package,
  Upload,
  X as XIcon,
  Grid3x3,
  List,
  Download,
  FileSpreadsheet,
} from "lucide-react";
import { toast } from "sonner";
import * as XLSX from "xlsx";
import { mongoApi } from "@/lib/mongodb";
import { useAuth } from "@/contexts/AuthContext";
import { PageLoading } from "@/components/ui/loading-spinner";
import { usePagination } from "@/hooks/usePagination";
import { DataTablePagination } from "@/components/ui/data-table-pagination";
import { useUserProfiles } from "@/hooks/useUserProfiles";
import { AuditInfo, AuditTableHeaders, AuditTableCells } from "@/components/AuditInfo";
import { BulkDeleteButton } from "@/components/BulkDeleteButton";

interface ProductGroup {
  id: string;
  seriesName: string;
  description: string;
  specTableColumns: string[];
  specTableRows: Record<string, string>[];
  createdAt: string;
  updatedAt?: string;
  createdBy?: string;
  updatedBy?: string;
}

const ProductsGroup = () => {
  const { user } = useAuth();
  const { getUserName } = useUserProfiles();
  const [productGroups, setProductGroups] = useState<ProductGroup[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingGroup, setEditingGroup] = useState<ProductGroup | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"card" | "list">("list");
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const [formData, setFormData] = useState({
    seriesName: "",
    description: "",
  });

  const [specTableColumns, setSpecTableColumns] = useState<string[]>([]);
  const [specTableRows, setSpecTableRows] = useState<Record<string, string>[]>([]);
  const [selectedRowIndices, setSelectedRowIndices] = useState<Set<number>>(new Set());
  const [deleteColumnConfirm, setDeleteColumnConfirm] = useState<string | null>(null);
  const [deleteRowConfirm, setDeleteRowConfirm] = useState<number | null>(null);

  useEffect(() => {
    if (user) {
      loadProductGroups();
    }
  }, [user]);

  const loadProductGroups = async () => {
    if (!user) return;

    try {
      setLoading(true);
      const { data, error } = await mongoApi
        .from<any>('product_groups')
        .eq('userId', user._id)
        .order('createdAt', { ascending: false })
        .select('*');

      if (error) {
        toast.error('Failed to load product groups');
        return;
      }

      if (data) {
        setProductGroups(data.map((g: any) => ({
          id: g._id,
          seriesName: g.seriesName,
          description: g.description || '',
          specTableColumns: g.specTableData?.columns || [],
          specTableRows: g.specTableData?.rows || [],
          createdAt: g.createdAt,
          updatedAt: g.updatedAt,
          createdBy: g.createdBy || undefined,
          updatedBy: g.updatedBy || undefined,
        })));
      }
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      seriesName: "",
      description: "",
    });
    setSpecTableColumns([]);
    setSpecTableRows([]);
    setSelectedRowIndices(new Set());
    setEditingGroup(null);
  };

  const handleOpenModal = (group?: ProductGroup) => {
    if (group) {
      setEditingGroup(group);
      setFormData({
        seriesName: group.seriesName,
        description: group.description,
      });
      setSpecTableColumns(group.specTableColumns);
      setSpecTableRows(group.specTableRows);
    } else {
      resetForm();
    }
    setIsModalOpen(true);
  };

  const handleExcelUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = new Uint8Array(event.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: "array" });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as string[][];

        if (jsonData.length > 0) {
          const headers = jsonData[0].map((h) => String(h || ""));
          const rows = jsonData.slice(1).map((row) => {
            const rowData: Record<string, string> = {};
            headers.forEach((header, idx) => {
              rowData[header] = String(row[idx] || "");
            });
            return rowData;
          });

          setSpecTableColumns(headers);
          setSpecTableRows(rows);
          toast.success("Excel data imported successfully");
        }
      } catch (error) {
        toast.error("Failed to parse Excel file");
      }
    };
    reader.readAsArrayBuffer(file);
    e.target.value = "";
  };

  const downloadSampleExcel = () => {
    const sampleData = [
      {
        "Product Name": "FR-E720S-008SC-EC",
        "Category": "VFDs",
        "HSN Code": "7000",
        "Unit": "Piece",
        "Stock": "10",
        "Price": "280.00",
        "Barcode No": "FRE720S008SC",
        "Brand": "Mitsubishi",
        "Capacity,kW": "0.1",
        "Current,A": "0.8",
        "Dimensions (WxHxD), mm": "68x128x86.5",
        "Weight": "0.6 kg",
      },
      {
        "Product Name": "FR-E720S-015-EC",
        "Category": "VFDs",
        "HSN Code": "7000",
        "Unit": "Piece",
        "Stock": "10",
        "Price": "275.00",
        "Barcode No": "FRE720S015EC",
        "Brand": "Mitsubishi",
        "Capacity,kW": "0.2",
        "Current,A": "1.5",
        "Dimensions (WxHxD), mm": "68x128x86.5",
        "Weight": "0.6 kg",
      },
      {
        "Product Name": "FR-E720S-030SC-EC",
        "Category": "VFDs",
        "HSN Code": "7000",
        "Unit": "Piece",
        "Stock": "10",
        "Price": "323.00",
        "Barcode No": "FRE720S030SC",
        "Brand": "Mitsubishi",
        "Capacity,kW": "0.4",
        "Current,A": "3",
        "Dimensions (WxHxD), mm": "68x128x148.5",
        "Weight": "0.9 kg",
      },
    ];

    const ws = XLSX.utils.json_to_sheet(sampleData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Products Template");
    XLSX.writeFile(wb, "products_import_template.xlsx");
    toast.success("Sample Excel template downloaded. Required columns: Product Name, Category, HSN Code, Unit, Stock, Price, Barcode No. All columns after Barcode No will be treated as category filters and auto-added to the category.");
  };

  const addSpecRow = () => {
    const newRow: Record<string, string> = {};
    specTableColumns.forEach((col) => {
      newRow[col] = "";
    });
    setSpecTableRows([...specTableRows, newRow]);
  };

  const addSpecColumn = () => {
    const newColumnName = `Column ${specTableColumns.length + 1}`;
    setSpecTableColumns([...specTableColumns, newColumnName]);
    setSpecTableRows(specTableRows.map((row) => ({ ...row, [newColumnName]: "" })));
  };

  const removeSpecColumn = (columnName: string) => {
    setSpecTableColumns(specTableColumns.filter((col) => col !== columnName));
    setSpecTableRows(
      specTableRows.map((row) => {
        const newRow = { ...row };
        delete newRow[columnName];
        return newRow;
      }),
    );
    setDeleteColumnConfirm(null);
    toast.success("Column deleted successfully");
  };

  const removeSpecRow = (index: number) => {
    setSpecTableRows(specTableRows.filter((_, idx) => idx !== index));
    setDeleteRowConfirm(null);
    toast.success("Row deleted successfully");
  };

  const removeSelectedRows = () => {
    if (selectedRowIndices.size === 0) {
      toast.error("No rows selected");
      return;
    }
    setSpecTableRows(specTableRows.filter((_, idx) => !selectedRowIndices.has(idx)));
    setSelectedRowIndices(new Set());
    toast.success(`${selectedRowIndices.size} row(s) deleted successfully`);
  };

  const toggleRowSelection = (index: number) => {
    const newSelection = new Set(selectedRowIndices);
    if (newSelection.has(index)) {
      newSelection.delete(index);
    } else {
      newSelection.add(index);
    }
    setSelectedRowIndices(newSelection);
  };

  const toggleAllRows = () => {
    if (selectedRowIndices.size === specTableRows.length) {
      setSelectedRowIndices(new Set());
    } else {
      setSelectedRowIndices(new Set(specTableRows.map((_, idx) => idx)));
    }
  };

  const exportSpecTableData = () => {
    if (specTableColumns.length === 0 || specTableRows.length === 0) {
      toast.error("No data to export");
      return;
    }

    const ws = XLSX.utils.json_to_sheet(specTableRows, { header: specTableColumns });
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Technical Specifications");
    XLSX.writeFile(wb, `product-group-${formData.seriesName || "export"}-${Date.now()}.xlsx`);
    toast.success("Data exported successfully");
  };

  const updateSpecCell = (rowIndex: number, column: string, value: string) => {
    const newRows = [...specTableRows];
    newRows[rowIndex][column] = value;
    setSpecTableRows(newRows);
  };

  const updateSpecColumnName = (oldName: string, newName: string) => {
    if (!newName.trim() || oldName === newName) return;

    const newColumns = specTableColumns.map((col) => (col === oldName ? newName : col));
    const newRows = specTableRows.map((row) => {
      const newRow: Record<string, string> = {};
      Object.keys(row).forEach((key) => {
        newRow[key === oldName ? newName : key] = row[key];
      });
      return newRow;
    });

    setSpecTableColumns(newColumns);
    setSpecTableRows(newRows);
  };

  const createProductsFromGroup = async () => {
    if (!user) {
      toast.error("You must be logged in");
      return;
    }

    if (specTableRows.length === 0) {
      toast.error("No products to create. Please add products to the table.");
      return;
    }

    // Required fields for product creation (columns 0-6)
    const requiredFields = ["Product Name", "Category", "HSN Code", "Unit", "Stock", "Price", "Barcode No"];
    const missingFields = requiredFields.filter((field) => !specTableColumns.includes(field));

    if (missingFields.length > 0) {
      toast.error(`Missing required columns: ${missingFields.join(", ")}`);
      return;
    }

    // Fetch all categories to validate and update
    const { data: categories } = await mongoApi
      .from<any>('categories')
      .select('*');

    interface CategoryInfo { id: string; name: string; filters: string[] }
    const categoryMap = new Map<string, CategoryInfo>(
      (categories || []).map((c: any) => [c.name.toLowerCase(), { id: c._id, name: c.name, filters: c.filters || [] }])
    );
    
    // Identify filter columns (all columns AFTER "Barcode No")
    const barcodeIndex = specTableColumns.indexOf("Barcode No");
    const filterColumns = barcodeIndex >= 0 
      ? specTableColumns.slice(barcodeIndex + 1)
      : [];

    if (filterColumns.length === 0) {
      toast.info("No filter columns found. All columns after 'Price' will be treated as category filters.");
    }

    const productsToCreate: any[] = [];
    const errors: string[] = [];
    const categoriesToUpdate = new Map<string, Set<string>>();
    const skippedDuplicates: string[] = [];

    // Fetch existing products to check for duplicates
    const { data: existingProducts } = await mongoApi
      .from<any>('products')
      .eq('userId', user._id)
      .select('*');

    const existingProductSet = new Set(
      (existingProducts || []).map((p: any) => `${p.name.toLowerCase()}|${p.category.toLowerCase()}`)
    );

    // First pass: validate and collect filter updates needed
    for (let i = 0; i < specTableRows.length; i++) {
      const row = specTableRows[i];
      const productName = row["Product Name"];
      const categoryName = row["Category"];

      // Validate category exists
      const categoryData = categoryMap.get(categoryName?.toLowerCase());
      if (!categoryName || !categoryData) {
        errors.push(`Row ${i + 1}: Category "${categoryName}" does not exist`);
        continue;
      }

      // Check for duplicate product
      const productKey = `${(productName || '').toLowerCase()}|${categoryData.name.toLowerCase()}`;
      if (existingProductSet.has(productKey)) {
        skippedDuplicates.push(`Row ${i + 1}: "${productName}" in "${categoryData.name}"`);
        continue;
      }
      // Add to set to prevent duplicates within the same import
      existingProductSet.add(productKey);

      // Check which filters need to be added to category
      const existingFilters = new Set(categoryData.filters);
      const newFilters = filterColumns.filter(col => !existingFilters.has(col));
      
      if (newFilters.length > 0) {
        if (!categoriesToUpdate.has(categoryData.id)) {
          categoriesToUpdate.set(categoryData.id, new Set(categoryData.filters));
        }
        const categoryFilters = categoriesToUpdate.get(categoryData.id)!;
        newFilters.forEach(filter => categoryFilters.add(filter));
      }

      // Build filter_values from columns after Price
      const filterValues: Record<string, string> = {};
      filterColumns.forEach(col => {
        if (row[col]) {
          filterValues[col] = row[col];
        }
      });

      productsToCreate.push({
        name: productName || "Unnamed Product",
        category: categoryData.name,
        hsnCode: row["HSN Code"] || "",
        price: parseFloat(row["Price"]) || 0,
        unit: row["Unit"] || "Piece",
        stock: parseInt(row["Stock"]) || 0,
        barcodeNo: row["Barcode No"] || null,
        filterValues: Object.keys(filterValues).length > 0 ? filterValues : null,
        availability: "In Stock",
        userId: user._id,
      });
    }

    if (skippedDuplicates.length > 0) {
      const skipMessage = skippedDuplicates.length > 3
        ? `Skipped ${skippedDuplicates.length} duplicate products (already exist)`
        : `Skipped duplicates: ${skippedDuplicates.join(', ')}`;
      toast.warning(skipMessage, { duration: 5000 });
    }

    if (errors.length > 0) {
      const errorMessage = errors.length > 5 
        ? `${errors.slice(0, 5).join('; ')}... and ${errors.length - 5} more errors`
        : errors.join('; ');
      
      toast.error(`Cannot create products: ${errorMessage}`, { duration: 10000 });
      return;
    }

    if (productsToCreate.length === 0) {
      toast.error("No valid products to create");
      return;
    }

    // Update categories with new filters if needed
    if (categoriesToUpdate.size > 0) {
      for (const [categoryId, filters] of categoriesToUpdate.entries()) {
        await mongoApi
          .from<any>('categories')
          .eq('_id', categoryId)
          .update({ filters: Array.from(filters) });
      }
      toast.success(`Auto-updated ${categoriesToUpdate.size} category filter(s)`);
    }

    // Create products one by one (mongoApi doesn't support bulk insert with select)
    let createdProductCount = 0;
    for (const product of productsToCreate) {
      const { error } = await mongoApi.from<any>('products').insert(product);
      if (!error) createdProductCount++;
    }

    if (createdProductCount === 0) {
      toast.error("Failed to create products");
      return;
    }

    toast.success(`Successfully created ${createdProductCount} products with ${filterColumns.length} filter fields!`);
    return createdProductCount;
  };

  const handleSave = async () => {
    if (!user) {
      toast.error("You must be logged in");
      return;
    }

    if (!formData.seriesName.trim()) {
      toast.error("Series Name is required");
      return;
    }

    if (specTableColumns.length === 0 || specTableRows.length === 0) {
      toast.error("Please add products to the table");
      return;
    }

    // Create products in the products table
    const createdCount = await createProductsFromGroup();

    if (!createdCount) return;

    const groupDbData = {
      userId: user._id,
      seriesName: formData.seriesName,
      description: formData.description || null,
      specTableData: {
        columns: specTableColumns,
        rows: specTableRows,
      },
    };

    if (editingGroup) {
      const { error } = await mongoApi
        .from<any>('product_groups')
        .eq('_id', editingGroup.id)
        .update(groupDbData);

      if (error) {
        toast.error("Failed to update product group");
        return;
      }

      toast.success("Product group updated successfully");
    } else {
      const { error } = await mongoApi
        .from<any>('product_groups')
        .insert(groupDbData);

      if (error) {
        toast.error("Failed to create product group");
        return;
      }

      toast.success("Product group created successfully");
    }

    setIsModalOpen(false);
    resetForm();
    loadProductGroups();
  };

  const handleDelete = async (id: string) => {
    const { error } = await mongoApi
      .from<any>('product_groups')
      .eq('_id', id)
      .delete();

    if (error) {
      toast.error("Failed to delete product group");
      return;
    }

    toast.success("Product group deleted successfully");
    setDeleteConfirmId(null);
    loadProductGroups();
  };

  const filteredGroups = productGroups.filter((group) =>
    group.seriesName.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const {
    currentPage,
    totalPages,
    paginatedItems: paginatedGroups,
    goToPage,
    startIndex,
    endIndex,
    totalItems,
  } = usePagination({ items: filteredGroups, itemsPerPage: 10 });

  const toggleSelectAll = () => {
    if (selectedIds.size === filteredGroups.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredGroups.map(g => g.id)));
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

  const handleBulkDelete = async () => {
    const idsToDelete = Array.from(selectedIds);
    let deletedCount = 0;
    for (const id of idsToDelete) {
      const { error } = await mongoApi.from<any>('product_groups').eq('_id', id).delete();
      if (!error) deletedCount++;
    }
    setSelectedIds(new Set());
    loadProductGroups();
    toast.success(`Deleted ${deletedCount} product groups successfully`);
  };

  if (loading) {
    return <PageLoading text="Loading product groups..." />;
  }

  return (
    <div className="p-4 md:p-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Products Group</h1>
          <p className="text-muted-foreground">Manage product groups and bulk import products</p>
        </div>

        <div className="flex gap-2">
          <BulkDeleteButton
            selectedCount={selectedIds.size}
            onDelete={handleBulkDelete}
            entityName="product groups"
          />
          <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
            <DialogTrigger asChild>
              <Button
                onClick={() => handleOpenModal()}
                className="bg-gradient-primary hover:opacity-90 text-primary-foreground"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Product Group
              </Button>
            </DialogTrigger>
          <DialogContent className="bg-card border-border max-w-6xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-foreground">
                {editingGroup ? "Edit Product Group" : "Add New Product Group"}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label className="text-foreground">Series Name *</Label>
                <Input
                  value={formData.seriesName}
                  onChange={(e) => setFormData({ ...formData, seriesName: e.target.value })}
                  className="bg-secondary border-border text-foreground"
                  placeholder="e.g., Industrial Motors Series A"
                />
              </div>

              <div>
                <Label className="text-foreground">Description</Label>
                <Textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="bg-secondary border-border text-foreground"
                  placeholder="Brief description of this product group"
                  rows={2}
                />
              </div>

              {/* Technical Specification Table */}
              <div className="p-3 md:p-4 border border-border rounded-lg bg-card/50">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-3">
                  <Label className="text-foreground font-semibold text-base">
                    Products to Import (Technical Specification Table)
                  </Label>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={downloadSampleExcel}
                      className="border-primary text-primary hover:bg-primary/10"
                    >
                      <FileSpreadsheet className="w-4 h-4 sm:mr-1" />
                      <span className="hidden sm:inline">Sample Excel</span>
                    </Button>
                    {selectedRowIndices.size > 0 && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={removeSelectedRows}
                        className="border-destructive text-destructive hover:bg-destructive/10"
                      >
                        <Trash2 className="w-4 h-4 sm:mr-1" />
                        <span className="hidden sm:inline">Delete ({selectedRowIndices.size})</span>
                      </Button>
                    )}
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={addSpecColumn}
                      className="border-primary text-primary hover:bg-primary/10"
                    >
                      <Plus className="w-4 h-4 sm:mr-1" />
                      <span className="hidden sm:inline">Add Column</span>
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={addSpecRow}
                      className="border-primary text-primary hover:bg-primary/10"
                    >
                      <Plus className="w-4 h-4 sm:mr-1" />
                      <span className="hidden sm:inline">Add Row</span>
                    </Button>
                    {specTableColumns.length > 0 && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={exportSpecTableData}
                        className="border-primary text-primary hover:bg-primary/10"
                      >
                        <Download className="w-4 h-4 sm:mr-1" />
                        <span className="hidden sm:inline">Download Excel</span>
                      </Button>
                    )}
                    <label htmlFor="excel-upload">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="border-primary text-primary hover:bg-primary/10"
                        asChild
                      >
                        <span className="cursor-pointer flex items-center gap-2">
                          <Upload className="w-4 h-4" />
                          <span className="hidden sm:inline">Upload Excel</span>
                        </span>
                      </Button>
                      <input
                        id="excel-upload"
                        type="file"
                        accept=".xlsx,.xls"
                        onChange={handleExcelUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                <div className="mb-3 p-3 bg-secondary/30 rounded-lg border border-border">
                  <p className="text-xs font-semibold text-foreground mb-1">📋 Required Columns:</p>
                  <div className="flex flex-wrap gap-2 mb-2">
                    <Badge variant="secondary">Product Name</Badge>
                    <Badge variant="secondary">Category</Badge>
                    <Badge variant="secondary">HSN Code</Badge>
                    <Badge variant="secondary">Unit</Badge>
                    <Badge variant="secondary">Stock</Badge>
                    <Badge variant="secondary">Price</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    ℹ️ Any additional columns (e.g., Brand, Power, Voltage) will be treated as <strong>Category Filters</strong> and stored with each product.
                  </p>
                  <p className="text-xs text-amber-600 dark:text-amber-400 mt-1">
                    ⚠️ Category must exist in Categories page, otherwise product creation will fail.
                  </p>
                </div>

                {specTableColumns.length > 0 && (
                  <div className="rounded-lg border border-border overflow-x-auto">
                    <Table className="w-full">
                      <TableHeader>
                        <TableRow className="bg-secondary/50">
                          <TableHead className="text-foreground font-semibold w-12 min-w-[48px] sticky left-0 bg-secondary/50 z-10">
                            <Checkbox
                              checked={selectedRowIndices.size === specTableRows.length && specTableRows.length > 0}
                              onCheckedChange={toggleAllRows}
                            />
                          </TableHead>
                          {specTableColumns.map((column, idx) => (
                            <TableHead key={idx} className="text-foreground font-semibold min-w-[150px]">
                              <div className="flex items-center gap-2">
                                <Input
                                  value={column}
                                  onChange={(e) => updateSpecColumnName(column, e.target.value)}
                                  className="bg-background border-border text-foreground h-8 text-xs font-semibold flex-1"
                                />
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => setDeleteColumnConfirm(column)}
                                  className="h-8 w-8 p-0 hover:bg-destructive/10 flex-shrink-0"
                                >
                                  <XIcon className="w-4 h-4 text-destructive" />
                                </Button>
                              </div>
                            </TableHead>
                          ))}
                          <TableHead className="text-foreground font-semibold w-20 text-center">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {specTableRows.map((row, rowIdx) => (
                          <TableRow key={rowIdx} className="hover:bg-secondary/30">
                            <TableCell className="p-2 sticky left-0 bg-card z-10">
                              <Checkbox
                                checked={selectedRowIndices.has(rowIdx)}
                                onCheckedChange={() => toggleRowSelection(rowIdx)}
                              />
                            </TableCell>
                            {specTableColumns.map((column, colIdx) => (
                              <TableCell key={colIdx} className="p-2">
                                <Input
                                  value={row[column] || ""}
                                  onChange={(e) => updateSpecCell(rowIdx, column, e.target.value)}
                                  className="bg-background border-border text-foreground h-9 text-sm"
                                  placeholder={`Enter ${column}`}
                                />
                              </TableCell>
                            ))}
                            <TableCell className="p-2">
                              <div className="flex justify-center">
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => setDeleteRowConfirm(rowIdx)}
                                  className="h-9 w-9 p-0 text-destructive hover:text-destructive/80 hover:bg-destructive/10"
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

                {specTableColumns.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    <Package className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p className="font-medium mb-1">No products added yet</p>
                    <p className="text-sm">
                      Upload an Excel file, download the sample template, or add rows/columns manually
                    </p>
                  </div>
                )}
              </div>

              <div className="flex flex-col sm:flex-row gap-2 pt-3">
                <Button
                  onClick={handleSave}
                  className="flex-1 bg-gradient-primary hover:opacity-90 text-primary-foreground"
                >
                  {editingGroup ? "Update Group" : "Create Group & Add Products"}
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

      <div className="mb-6 flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
          <Input
            type="text"
            placeholder="Search product groups..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 bg-card border-border text-foreground"
          />
        </div>
        <div className="flex gap-1 bg-secondary rounded-lg p-1">
          <Button
            variant={viewMode === "card" ? "default" : "ghost"}
            size="sm"
            onClick={() => setViewMode("card")}
            className={viewMode === "card" ? "bg-primary text-primary-foreground" : ""}
          >
            <Grid3x3 className="w-4 h-4" />
          </Button>
          <Button
            variant={viewMode === "list" ? "default" : "ghost"}
            size="sm"
            onClick={() => setViewMode("list")}
            className={viewMode === "list" ? "bg-primary text-primary-foreground" : ""}
          >
            <List className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {viewMode === "card" ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {paginatedGroups.map((group) => (
              <Card key={group.id} className="bg-card border-border hover:shadow-glow transition-all p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h3 className="font-semibold text-foreground text-base mb-1">{group.seriesName}</h3>
                    {group.description && (
                      <p className="text-xs text-muted-foreground line-clamp-2">{group.description}</p>
                    )}
                  </div>
                </div>

                <div className="mb-3 flex gap-2">
                  <Badge variant="secondary" className="text-xs">
                    {group.specTableRows.length} Products
                  </Badge>
                  <Badge variant="outline" className="text-xs">{group.specTableColumns.length} Columns</Badge>
                </div>

                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleOpenModal(group)}
                    className="flex-1 border-primary text-primary hover:bg-primary/10 h-8 text-xs"
                  >
                    <Edit2 className="w-3 h-3 mr-1" />
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setDeleteConfirmId(group.id)}
                    className="border-destructive text-destructive hover:bg-destructive/10 h-8 px-2"
                  >
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </div>
              </Card>
            ))}
          </div>
          <div className="mt-4">
            <DataTablePagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={totalItems}
              startIndex={startIndex}
              endIndex={endIndex}
              onPageChange={goToPage}
            />
          </div>
        </>
      ) : (
        <Card className="bg-card border-border">
          <Table>
            <TableHeader>
              <TableRow className="bg-secondary/50">
                <TableHead className="text-foreground font-semibold w-12">
                  <Checkbox
                    checked={selectedIds.size === filteredGroups.length && filteredGroups.length > 0}
                    onCheckedChange={toggleSelectAll}
                  />
                </TableHead>
                <TableHead className="text-foreground font-semibold">Series Name</TableHead>
                <TableHead className="text-foreground font-semibold">Description</TableHead>
                <TableHead className="text-foreground font-semibold">Products</TableHead>
                <TableHead className="text-foreground font-semibold">Created By</TableHead>
                <TableHead className="text-foreground font-semibold">Created</TableHead>
                <TableHead className="text-foreground font-semibold">Updated By</TableHead>
                <TableHead className="text-foreground font-semibold">Updated</TableHead>
                <TableHead className="text-foreground font-semibold text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedGroups.map((group) => (
                <TableRow key={group.id} className="hover:bg-secondary/30">
                  <TableCell>
                    <Checkbox
                      checked={selectedIds.has(group.id)}
                      onCheckedChange={() => toggleSelectItem(group.id)}
                    />
                  </TableCell>
                  <TableCell className="font-medium text-foreground">{group.seriesName}</TableCell>
                  <TableCell className="text-muted-foreground max-w-xs truncate">
                    {group.description || "-"}
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">{group.specTableRows.length}</Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {getUserName(group.createdBy)}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {new Date(group.createdAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {getUserName(group.updatedBy)}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {group.updatedAt ? new Date(group.updatedAt).toLocaleDateString() : '-'}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleOpenModal(group)}
                        className="text-primary hover:bg-primary/10"
                      >
                        <Edit2 className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setDeleteConfirmId(group.id)}
                        className="text-destructive hover:bg-destructive/10"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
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

      {filteredGroups.length === 0 && (
        <div className="text-center py-16">
          <Package className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-50" />
          <h3 className="text-lg font-medium text-foreground mb-2">No product groups found</h3>
          <p className="text-muted-foreground mb-4">
            {searchTerm
              ? "Try adjusting your search"
              : "Create your first product group to bulk import products"}
          </p>
        </div>
      )}

      {/* Delete Column Confirmation */}
      <AlertDialog open={deleteColumnConfirm !== null} onOpenChange={() => setDeleteColumnConfirm(null)}>
        <AlertDialogContent className="bg-card border-border">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-foreground">Delete Column</AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground">
              Are you sure you want to delete the column "{deleteColumnConfirm}"? This will remove all data in this
              column.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-border">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteColumnConfirm && removeSpecColumn(deleteColumnConfirm)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Row Confirmation */}
      <AlertDialog open={deleteRowConfirm !== null} onOpenChange={() => setDeleteRowConfirm(null)}>
        <AlertDialogContent className="bg-card border-border">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-foreground">Delete Row</AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground">
              Are you sure you want to delete this row? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-border">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteRowConfirm !== null && removeSpecRow(deleteRowConfirm)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Group Confirmation */}
      <AlertDialog open={deleteConfirmId !== null} onOpenChange={() => setDeleteConfirmId(null)}>
        <AlertDialogContent className="bg-card border-border">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-foreground">Delete Product Group</AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground">
              Are you sure you want to delete this product group? This will not delete the products already created.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-border">Cancel</AlertDialogCancel>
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

export default ProductsGroup;
