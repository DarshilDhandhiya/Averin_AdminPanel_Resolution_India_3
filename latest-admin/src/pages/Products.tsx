import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import {
  Search,
  Plus,
  Edit2,
  Trash2,
  Package,
  FolderPlus,
  Share2,
  Upload,
  X as XIcon,
  Filter,
  Grid3x3,
  List,
  Download,
  ChevronsUpDown,
  Check,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Product, Category } from "@/types";
import { toast } from "sonner";
import { Combobox } from "@/components/ui/combobox";
import { Checkbox } from "@/components/ui/checkbox";
import * as XLSX from "xlsx";
import { mongoApi, mongoStorage } from "@/lib/mongodb";
import { useAuth } from "@/contexts/AuthContext";
import { PageLoading } from "@/components/ui/loading-spinner";
import { EmptyProducts, EmptySearch } from "@/components/ui/empty-state";
import { usePagination } from "@/hooks/usePagination";
import { useUserProfiles } from "@/hooks/useUserProfiles";
import { AuditInfo, AuditTableHeaders, AuditTableCells } from "@/components/AuditInfo";
import { BulkDeleteButton } from "@/components/BulkDeleteButton";
import { SelectAllCheckbox, SelectRowCheckbox } from "@/components/SelectAllCheckbox";
import { BarcodeDisplay } from "@/components/BarcodeDisplay";
import axios from "axios";

const Products = () => {
  const { user } = useAuth();
  const { getUserName } = useUserProfiles();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [updateConfirmOpen, setUpdateConfirmOpen] = useState(false);
  const [pendingUpdate, setPendingUpdate] = useState<any>(null);
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [viewMode, setViewMode] = useState<"card" | "list">("list");
  const [filters, setFilters] = useState({
    category: "",
    priceMin: "",
    priceMax: "",
    availability: "",
  });
  const [showFilters, setShowFilters] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  
  // Company management state
  const [companies, setCompanies] = useState<string[]>([]);
  const [companySearch, setCompanySearch] = useState("");
  const [editingCompany, setEditingCompany] = useState<string | null>(null);
  const [editCompanyValue, setEditCompanyValue] = useState("");
  const [companyPopoverOpen, setCompanyPopoverOpen] = useState(false);
  
  // Load companies from localStorage
  useEffect(() => {
    const savedCompanies = localStorage.getItem("product_companies");
    if (savedCompanies) {
      setCompanies(JSON.parse(savedCompanies));
    } else {
      // Initialize with companies from existing products
      const productCompanies = Array.from(new Set(
        products.filter(p => p.company).map(p => p.company!)
      ));
      setCompanies(productCompanies);
    }
  }, []);
  
  // Update localStorage when companies change
  useEffect(() => {
    if (companies.length > 0) {
      localStorage.setItem("product_companies", JSON.stringify(companies));
    }
  }, [companies]);
  
  // Also add companies from products that aren't in the list
  useEffect(() => {
    const productCompanies = products.filter(p => p.company).map(p => p.company!);
    const newCompanies = productCompanies.filter(c => !companies.includes(c));
    if (newCompanies.length > 0) {
      setCompanies(prev => [...new Set([...prev, ...newCompanies])]);
    }
  }, [products]);
  
  const handleAddCompany = (name: string) => {
    const trimmed = name.trim();
    if (trimmed && !companies.includes(trimmed)) {
      setCompanies(prev => [...prev, trimmed]);
      setFormData(prev => ({ ...prev, company: trimmed }));
      setCompanySearch("");
    } else if (companies.includes(trimmed)) {
      setFormData(prev => ({ ...prev, company: trimmed }));
      setCompanySearch("");
    }
  };
  
  const handleEditCompany = (oldName: string, newName: string) => {
    const trimmed = newName.trim();
    if (trimmed && trimmed !== oldName && !companies.includes(trimmed)) {
      setCompanies(prev => prev.map(c => c === oldName ? trimmed : c));
      if (formData.company === oldName) {
        setFormData(prev => ({ ...prev, company: trimmed }));
      }
    }
    setEditingCompany(null);
    setEditCompanyValue("");
  };
  
  const handleDeleteCompany = (name: string) => {
    setCompanies(prev => prev.filter(c => c !== name));
    if (formData.company === name) {
      setFormData(prev => ({ ...prev, company: "" }));
    }
  };
  
  const filteredCompanies = companies.filter(c => 
    c.toLowerCase().includes(companySearch.toLowerCase())
  );

  const [formData, setFormData] = useState({
    name: "",
    category: "",
    company: "",
    hsnCode: "",
    barcodeNo: "",
    price: 0,
    stock: 0,
    unit: "",
    shortDescription: "",
    technicalSpecification: "",
    availability: "In Stock" as "In Stock" | "Ready to Ship" | "Out of Stock" | "Pre-Order",
    onSale: false,
    saleDiscount: 0,
    images: [] as string[],
    quantityPricing: [] as { quantity: number; price: number }[],
    certifications: [] as string[],
    filterValues: {} as Record<string, string>,
  });


  useEffect(() => {
    if (user) {
      loadData();
    }
  }, [user]);

  const loadData = async () => {
    if (!user) return;
    
    try {
      setLoading(true);

      // Load products
      const { data: productsData, error: productsError } = await mongoApi
        .from<any>('products')
        .eq('userId', user._id)
        .order('createdAt', { ascending: false })
        .select('*');

      if (productsError) {
        toast.error('Failed to load products');
        return;
      }

      if (productsData) {
        setProducts(productsData.map((p: any) => ({
          id: p._id,
          name: p.name,
          category: p.category,
          company: p.company || undefined,
          hsnCode: p.hsnCode,
          barcodeNo: p.barcodeNo || undefined,
          price: Number(p.price),
          stock: p.stock,
          unit: p.unit,
          shortDescription: p.shortDescription || undefined,
          technicalSpecification: p.technicalSpecification || undefined,
          availability: p.availability as any,
          onSale: p.onSale || false,
          saleDiscount: p.saleDiscount ? Number(p.saleDiscount) : undefined,
          images: p.images || [],
          quantityPricing: p.quantityPricing || [],
          certifications: p.certifications || [],
          filterValues: p.filterValues || {},
          createdAt: p.createdAt,
        })));
      }

      // Load categories
      const { data: categoriesData, error: categoriesError } = await mongoApi
        .from<any>('categories')
        .order('createdAt', { ascending: false })
        .select('*');

      if (categoriesError) {
        toast.error('Failed to load categories');
        return;
      }

      if (categoriesData) {
        setCategories(categoriesData.map((c: any) => ({
          id: c._id,
          name: c.name,
          description: c.description || undefined,
          image: c.image || undefined,
          filters: c.filters || [],
          createdAt: c.createdAt,
        })));
      }
    } finally {
      setLoading(false);
    }
  };

  const handleAddCategory = async () => {
    if (!newCategoryName.trim()) {
      toast.error("Category name is required");
      return;
    }

    // Check for duplicate name
    const { data: existingCategories } = await mongoApi
      .from<any>('categories')
      .select('*');
    
    const existing = existingCategories?.find((c: any) => 
      c.name.toLowerCase() === newCategoryName.trim().toLowerCase()
    );
    
    if (existing) {
      toast.error("A category with this name already exists!");
      return;
    }

    const { data, error } = await mongoApi
      .from<any>('categories')
      .insert({
        name: newCategoryName.trim(),
        filters: [],
      });

    if (error || !data) {
      toast.error("Failed to add category");
      return;
    }

    const newCategory: Category = {
      id: data._id,
      name: data.name,
      filters: data.filters || [],
      createdAt: data.createdAt,
    };

    setCategories([...categories, newCategory]);
    setFormData({ ...formData, category: newCategory.name });
    setNewCategoryName("");
    setShowAddCategory(false);
    toast.success("Category added successfully");
  };

  const resetForm = () => {
    setFormData({
      name: "",
      category: "",
      company: "",
      hsnCode: "",
      barcodeNo: "",
      price: 0,
      stock: 0,
      unit: "",
      shortDescription: "",
      technicalSpecification: "",
      availability: "In Stock",
      onSale: false,
      saleDiscount: 0,
      images: [],
      quantityPricing: [],
      certifications: [],
      filterValues: {},
    });
    setEditingProduct(null);
  };

  const handleOpenModal = (product?: Product) => {
    if (product) {
      setEditingProduct(product);
      setFormData({
        name: product.name,
        category: product.category,
        company: product.company || "",
        hsnCode: product.hsnCode,
        barcodeNo: product.barcodeNo || "",
        price: product.price,
        stock: product.stock,
        unit: product.unit,
        shortDescription: product.shortDescription || "",
        technicalSpecification: product.technicalSpecification || "",
        availability: product.availability,
        onSale: product.onSale || false,
        saleDiscount: product.saleDiscount || 0,
        images: product.images || [],
        quantityPricing: product.quantityPricing || [],
        certifications: product.certifications || [],
        filterValues: product.filterValues || {},
      });
    } else {
      resetForm();
    }
    setIsModalOpen(true);
  };

   const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
  const files = e.target.files;
  if (!files || files.length === 0) return;

  const form = new FormData();
  Array.from(files).forEach(file => {
    form.append("images", file);
  });

  try {
    console.log("Uploading images...", files);
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';
    const token = localStorage.getItem("auth_token")

    const request = await axios.post(API_BASE_URL + "/api/storage/upload", form, {
      headers: {
        Authorization: token ? `Bearer ${token}` : undefined,
        "Content-Type": "multipart/form-data"
      }
    })

    const response =  request.data as { images: string[] };
     const data = response.images;
  
    setFormData(prev => ({
      ...prev,
      images: [...prev.images, ...data]
    }));

    toast.success("Images uploaded");
  } catch (err) {
    toast.error("Image upload failed");
  }
};

  const removeImage = (index: number) => {
    const newImages = formData.images.filter((_, i) => i !== index);
    setFormData({ ...formData, images: newImages });
  };

  const addQuantityPricing = () => {
    setFormData({
      ...formData,
      quantityPricing: [...formData.quantityPricing, { quantity: 1, price: 0 }],
    });
  };

  const updateQuantityPricing = (index: number, field: "quantity" | "price", value: number) => {
    const newPricing = [...formData.quantityPricing];
    newPricing[index][field] = value;
    setFormData({ ...formData, quantityPricing: newPricing });
  };

  const removeQuantityPricing = (index: number) => {
    setFormData({
      ...formData,
      quantityPricing: formData.quantityPricing.filter((_, i) => i !== index),
    });
  };

  const addCertification = (cert: string) => {
    if (cert.trim()) {
      setFormData({
        ...formData,
        certifications: [...formData.certifications, cert.trim()],
      });
    }
  };

  const removeCertification = (index: number) => {
    setFormData({
      ...formData,
      certifications: formData.certifications.filter((_, i) => i !== index),
    });
  };

  const shareProduct = (product: Product, platform: "whatsapp" | "x") => {
    const text = `Check out ${product.name} - ₹${product.price}/${product.unit}${product.onSale ? ` (${product.saleDiscount}% OFF!)` : ""}`;
    const url = window.location.href;

    if (platform === "whatsapp") {
      window.open(`https://wa.me/?text=${encodeURIComponent(text + " " + url)}`, "_blank");
    } else {
      window.open(
        `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`,
        "_blank",
      );
    }
    toast.success("Share link opened");
  };

const handleSave = async () => {
    if (!formData.name || !formData.category || !formData.hsnCode || !formData.unit) {
      toast.error("Please fill in all required fields");
      return;
    }

    if (!user) {
      toast.error("You must be logged in to save products");
      return;
    }

    // Check for duplicate product name within category
    const { data: existingProducts } = await mongoApi
      .from<any>('products')
      .eq('userId', user._id)
      .select('*');

    const existingProduct = existingProducts?.find((p: any) => 
      p.name === formData.name && p.category === formData.category
    );

    if (existingProduct && existingProduct._id !== editingProduct?.id) {
      toast.error("A product with this name already exists in this category!");
      return;
    }

    const productData = {
      name: formData.name,
      category: formData.category,
      company: formData.company || null,
      hsnCode: formData.hsnCode,
      barcodeNo: formData.barcodeNo || null,
      price: formData.price,
      stock: formData.stock,
      unit: formData.unit,
      shortDescription: formData.shortDescription || null,
      technicalSpecification: formData.technicalSpecification || null,
      availability: formData.availability,
      onSale: formData.onSale,
      saleDiscount: formData.saleDiscount || null,
      images: formData.images,
      quantityPricing: formData.quantityPricing,
      certifications: formData.certifications,
      filterValues: formData.filterValues,
      userId: user._id,
    };

    if (editingProduct) {
      setPendingUpdate({ id: editingProduct.id, data: productData });
      setUpdateConfirmOpen(true);
    } else {
      const { error } = await mongoApi
        .from<any>('products')
        .insert(productData);

      if (error) {
        toast.error("Failed to add product");
        return;
      }

      toast.success("Product added successfully");
      setIsModalOpen(false);
      resetForm();
      loadData();
    }
  };

    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";
  const imgSrc = (imagePath: string) => {
  if (!imagePath) {
    return "https://placehold.co/600x400?text=Image+Not+Availible"
  }

  if (
    imagePath.startsWith("blob:") ||
    imagePath.startsWith("http://") ||
    imagePath.startsWith("https://")
  ) {
    return imagePath
  }

  return `${API_BASE_URL}${imagePath}`
  };

  const confirmUpdate = async () => {
    if (pendingUpdate) {
      const { error } = await mongoApi
        .from<any>('products')
        .eq('_id', pendingUpdate.id)
        .update(pendingUpdate.data);

      if (error) {
        toast.error("Failed to update product");
        return;
      }

      toast.success("Product updated successfully");
      setIsModalOpen(false);
      resetForm();
      loadData();
      setPendingUpdate(null);
      setUpdateConfirmOpen(false);
    }
  };

  const handleDelete = async (id: string) => {
    const product = products.find(p => p.id === id);
    if (product) {
      // Check if product is used in leads
      const { data: leads } = await mongoApi
        .from<any>('leads')
        .eq('productId', id)
        .limit(1)
        .select('*');

      if (leads?.length) {
        toast.error("Cannot delete product. It is used in leads.");
        setDeleteConfirmId(null);
        return;
      }
    }

    const { error } = await mongoApi
      .from<any>('products')
      .eq('_id', id)
      .delete();

    if (error) {
      toast.error("Failed to delete product");
      return;
    }

    loadData();
    toast.success("Product deleted successfully");
    setDeleteConfirmId(null);
  };

  const handleBulkDelete = async () => {
    const idsToDelete = Array.from(selectedIds);
    let deletedCount = 0;
    let skippedCount = 0;

    for (const id of idsToDelete) {
      // Check if product is used in leads
      const { data: leads } = await mongoApi
        .from<any>('leads')
        .eq('productId', id)
        .limit(1)
        .select('*');

      if (leads?.length) {
        skippedCount++;
        continue;
      }

      const { error } = await mongoApi
        .from<any>('products')
        .eq('_id', id)
        .delete();

      if (!error) {
        deletedCount++;
      }
    }

    setSelectedIds(new Set());
    loadData();

    if (skippedCount > 0) {
      toast.warning(`Deleted ${deletedCount} products, skipped ${skippedCount} (used in leads)`);
    } else {
      toast.success(`Deleted ${deletedCount} products successfully`);
    }
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === filteredProducts.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredProducts.map(p => p.id)));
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

  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.hsnCode.includes(searchTerm);

    const matchesCategory = !filters.category || filters.category === "all" || product.category === filters.category;
    const matchesPrice =
      (!filters.priceMin || product.price >= parseFloat(filters.priceMin)) &&
      (!filters.priceMax || product.price <= parseFloat(filters.priceMax));
    const matchesAvailability =
      !filters.availability || filters.availability === "all" || product.availability === filters.availability;

    return matchesSearch && matchesCategory && matchesPrice && matchesAvailability;
  });

  const {
    currentPage,
    totalPages,
    paginatedItems: paginatedProducts,
    goToPage,
    startIndex,
    endIndex,
    totalItems,
  } = usePagination({ items: filteredProducts, itemsPerPage: 10 });

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Products</h1>
          <p className="text-muted-foreground">
            Manage product inventory and pricing • <span className="font-medium text-primary">{products.length} Total Products</span>
          </p>
        </div>

        <div className="flex gap-2">
          <BulkDeleteButton
            selectedCount={selectedIds.size}
            onDelete={handleBulkDelete}
            entityName="products"
          />
          <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
            <DialogTrigger asChild>
              <Button
                onClick={() => handleOpenModal()}
                className="bg-gradient-primary hover:opacity-90 text-primary-foreground"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Product
              </Button>
            </DialogTrigger>
          <DialogContent className="bg-card border-border max-w-5xl max-h-[85vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-foreground">
                {editingProduct ? "Edit Product" : "Add New Product"}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-2">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                <div>
                  <Label className="text-foreground">Product Name *</Label>
                  <Input
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="bg-secondary border-border text-foreground"
                  />
                </div>
                <div>
                  <Label className="text-foreground">Category *</Label>
                  {!showAddCategory ? (
                    <div className="flex gap-2">
                      <Combobox
                        options={categories.map((cat) => ({ value: cat.name, label: cat.name }))}
                        value={formData.category}
                        onValueChange={(value) => setFormData({ ...formData, category: value })}
                        placeholder="Select category"
                        searchPlaceholder="Search categories..."
                        emptyText="No category found."
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setShowAddCategory(true)}
                        className="border-primary text-primary hover:bg-primary/10"
                      >
                        <FolderPlus className="w-4 h-4" />
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <div className="flex gap-2">
                        <Input
                          value={newCategoryName}
                          onChange={(e) => setNewCategoryName(e.target.value)}
                          className="bg-secondary border-border text-foreground"
                          placeholder="New category name"
                        />
                        <Button
                          type="button"
                          size="sm"
                          onClick={handleAddCategory}
                          className="bg-gradient-primary hover:opacity-90 text-primary-foreground"
                        >
                          Add
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setShowAddCategory(false)}
                          className="border-border"
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                <div>
                  <Label className="text-foreground">Company</Label>
                  <Popover open={companyPopoverOpen} onOpenChange={setCompanyPopoverOpen}>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        role="combobox"
                        className="w-full justify-between bg-secondary border-border text-foreground"
                      >
                        {formData.company || "Select company"}
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-full min-w-[300px] p-0 bg-popover border-border z-[9999]" align="start">
                      <Command className="bg-popover" shouldFilter={false}>
                        <div className="flex items-center border-b border-border px-3">
                          <Search className="mr-2 h-4 w-4 shrink-0 opacity-50" />
                          <input
                            placeholder="Search or add company..."
                            value={companySearch}
                            onChange={(e) => setCompanySearch(e.target.value)}
                            className="flex h-10 w-full rounded-md bg-transparent py-3 text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50"
                          />
                          {companySearch.trim() && !companies.includes(companySearch.trim()) && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="h-7 px-2 text-primary hover:text-primary/80"
                              onClick={() => handleAddCompany(companySearch)}
                            >
                              <Plus className="w-4 h-4 mr-1" />
                              Add
                            </Button>
                          )}
                        </div>
                        <CommandList>
                          {filteredCompanies.length === 0 && !companySearch.trim() && (
                            <div className="p-4 text-center text-sm text-muted-foreground">
                              No companies yet. Type to add one.
                            </div>
                          )}
                          {filteredCompanies.length === 0 && companySearch.trim() && !companies.includes(companySearch.trim()) && (
                            <div className="p-4 text-center text-sm text-muted-foreground">
                              No matches. Click "Add" to create "{companySearch.trim()}"
                            </div>
                          )}
                          <CommandGroup>
                            {filteredCompanies.map((company) => (
                              <CommandItem
                                key={company}
                                value={company}
                                onSelect={() => {
                                  if (editingCompany !== company) {
                                    setFormData(prev => ({ ...prev, company }));
                                    setCompanyPopoverOpen(false);
                                    setCompanySearch("");
                                  }
                                }}
                                className="text-foreground hover:bg-secondary cursor-pointer flex items-center justify-between"
                              >
                                {editingCompany === company ? (
                                  <div className="flex items-center gap-2 flex-1" onClick={(e) => e.stopPropagation()}>
                                    <Input
                                      value={editCompanyValue}
                                      onChange={(e) => setEditCompanyValue(e.target.value)}
                                      className="h-7 text-sm bg-secondary"
                                      autoFocus
                                      onKeyDown={(e) => {
                                        if (e.key === "Enter") {
                                          handleEditCompany(company, editCompanyValue);
                                        } else if (e.key === "Escape") {
                                          setEditingCompany(null);
                                          setEditCompanyValue("");
                                        }
                                      }}
                                    />
                                    <Button
                                      type="button"
                                      variant="ghost"
                                      size="sm"
                                      className="h-7 w-7 p-0 text-primary hover:text-primary/80"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleEditCompany(company, editCompanyValue);
                                      }}
                                    >
                                      <Check className="w-4 h-4" />
                                    </Button>
                                    <Button
                                      type="button"
                                      variant="ghost"
                                      size="sm"
                                      className="h-7 w-7 p-0 text-muted-foreground hover:text-foreground"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setEditingCompany(null);
                                        setEditCompanyValue("");
                                      }}
                                    >
                                      <XIcon className="w-4 h-4" />
                                    </Button>
                                  </div>
                                ) : (
                                  <>
                                    <div className="flex items-center">
                                      <Check
                                        className={cn(
                                          "mr-2 h-4 w-4",
                                          formData.company === company ? "opacity-100" : "opacity-0"
                                        )}
                                      />
                                      {company}
                                    </div>
                                    <div className="flex items-center gap-1">
                                      <Button
                                        type="button"
                                        variant="ghost"
                                        size="sm"
                                        className="h-6 w-6 p-0 text-muted-foreground hover:text-foreground"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setEditingCompany(company);
                                          setEditCompanyValue(company);
                                        }}
                                      >
                                        <Edit2 className="w-3 h-3" />
                                      </Button>
                                      <Button
                                        type="button"
                                        variant="ghost"
                                        size="sm"
                                        className="h-6 w-6 p-0 text-destructive hover:text-destructive/80"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleDeleteCompany(company);
                                        }}
                                      >
                                        <Trash2 className="w-3 h-3" />
                                      </Button>
                                    </div>
                                  </>
                                )}
                              </CommandItem>
                            ))}
                          </CommandGroup>
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>
                </div>
                <div>
                  <Label className="text-foreground">HSN Code *</Label>
                  <Input
                    value={formData.hsnCode}
                    onChange={(e) => setFormData({ ...formData, hsnCode: e.target.value })}
                    className="bg-secondary border-border text-foreground"
                  />
                </div>
                <div>
                  <Label className="text-foreground">Barcode No</Label>
                  <div className="flex gap-2 items-center">
                    <Input
                      value={formData.barcodeNo}
                      onChange={(e) => setFormData({ ...formData, barcodeNo: e.target.value })}
                      className="bg-secondary border-border text-foreground flex-1"
                      placeholder="Enter barcode number"
                    />
                    {formData.barcodeNo && (
                      <div className="flex-shrink-0">
                        <BarcodeDisplay value={formData.barcodeNo} width={1} height={25} />
                      </div>
                    )}
                  </div>
                </div>
                <div>
                  <Label className="text-foreground">Unit *</Label>
                  <Input
                    value={formData.unit}
                    onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                    className="bg-secondary border-border text-foreground"
                    placeholder="pcs, meter, kg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                <div>
                  <Label className="text-foreground">Price (₹)</Label>
                  <Input
                    type="number"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) })}
                    className="bg-secondary border-border text-foreground"
                  />
                </div>
                <div>
                  <Label className="text-foreground">Stock</Label>
                  <Input
                    type="number"
                    value={formData.stock}
                    onChange={(e) => setFormData({ ...formData, stock: parseInt(e.target.value) })}
                    className="bg-secondary border-border text-foreground"
                  />
                </div>
                <div>
                  <Label className="text-foreground">Availability</Label>
                  <Select
                    value={formData.availability}
                    onValueChange={(value: any) => setFormData({ ...formData, availability: value })}
                  >
                    <SelectTrigger className="bg-secondary border-border text-foreground">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-popover border-border">
                      <SelectItem value="In Stock">In Stock</SelectItem>
                      <SelectItem value="Ready to Ship">Ready to Ship</SelectItem>
                      <SelectItem value="Out of Stock">Out of Stock</SelectItem>
                      <SelectItem value="Pre-Order">Pre-Order</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={formData.onSale}
                    onChange={(e) => setFormData({ ...formData, onSale: e.target.checked })}
                    className="w-4 h-4"
                  />
                  <Label className="text-foreground">On Sale</Label>
                </div>
                {formData.onSale && (
                  <div>
                    <Label className="text-foreground">Discount %</Label>
                    <Input
                      type="number"
                      value={formData.saleDiscount}
                      onChange={(e) => setFormData({ ...formData, saleDiscount: parseFloat(e.target.value) })}
                      className="bg-secondary border-border text-foreground"
                      min="0"
                      max="100"
                    />
                  </div>
                )}
              </div>

              <div>
                <Label className="text-foreground">Product Images</Label>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleImageUpload}
                      className="bg-secondary border-border text-foreground"
                    />
                    <Upload className="w-4 h-4 text-muted-foreground" />
                  </div>
                  {formData.images.length > 0 && (
                    <div className="grid grid-cols-4 gap-2">
                      {formData.images.map((img, idx) => (
                        <div key={idx} className="relative group">
                          <img
                            src={imgSrc(img)}
                            alt={`Product ${idx + 1}`}
                            className="w-full h-20 object-cover rounded border border-border"
                          />
                          <button
                            type="button"
                            onClick={() => removeImage(idx)}
                            className="absolute top-1 right-1 bg-destructive text-destructive-foreground rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <XIcon className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <Label className="text-foreground">Quantity-wise Pricing</Label>
                  <Button
                    type="button"
                    size="sm"
                    onClick={addQuantityPricing}
                    variant="outline"
                    className="border-primary text-primary"
                  >
                    <Plus className="w-3 h-3 mr-1" />
                    Add Tier
                  </Button>
                </div>
                <div className="space-y-2">
                  {formData.quantityPricing.map((tier, idx) => (
                    <div key={idx} className="flex gap-2 items-center">
                      <Input
                        type="number"
                        placeholder="Qty"
                        value={tier.quantity}
                        onChange={(e) => updateQuantityPricing(idx, "quantity", parseInt(e.target.value))}
                        className="bg-secondary border-border text-foreground w-24"
                      />
                      <span className="text-muted-foreground">@</span>
                      <Input
                        type="number"
                        placeholder="Price"
                        value={tier.price}
                        onChange={(e) => updateQuantityPricing(idx, "price", parseFloat(e.target.value))}
                        className="bg-secondary border-border text-foreground flex-1"
                      />
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => removeQuantityPricing(idx)}
                        className="border-destructive text-destructive"
                      >
                        <XIcon className="w-3 h-3" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <Label className="text-foreground">Certifications</Label>
                <div className="space-y-2">
                  <div className="flex gap-2">
                    <Input
                      placeholder="Add certification (e.g., ISO 9001)"
                      onKeyPress={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          addCertification((e.target as HTMLInputElement).value);
                          (e.target as HTMLInputElement).value = "";
                        }
                      }}
                      className="bg-secondary border-border text-foreground"
                    />
                  </div>
                  {formData.certifications.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {formData.certifications.map((cert, idx) => (
                        <Badge key={idx} variant="secondary" className="flex items-center gap-1">
                          {cert}
                          <button
                            type="button"
                            onClick={() => removeCertification(idx)}
                            className="ml-1 hover:text-destructive"
                          >
                            <XIcon className="w-3 h-3" />
                          </button>
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div>
                <Label className="text-foreground">Description</Label>
                <Textarea
                  value={formData.shortDescription}
                  onChange={(e) => setFormData({ ...formData, shortDescription: e.target.value })}
                  className="bg-secondary border-border text-foreground"
                  placeholder="Short product description"
                  rows={2}
                />
              </div>

              <div>
                <Label className="text-foreground">Technical Specification</Label>
                <Textarea
                  value={formData.technicalSpecification}
                  onChange={(e) => setFormData({ ...formData, technicalSpecification: e.target.value })}
                  className="bg-secondary border-border text-foreground"
                  placeholder="Detailed technical specifications"
                  rows={3}
                />
              </div>

              {formData.category && categories.find((c) => c.name === formData.category)?.filters.length > 0 && (
                <div className="p-3 md:p-4 border border-border rounded-lg bg-card/50">
                  <Label className="text-foreground font-semibold text-base mb-3 block">Filter sub category.</Label>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {categories
                      .find((c) => c.name === formData.category)
                      ?.filters.map((filter) => {
                        const isEditing = formData.filterValues[filter] === "__edit__";
                        const currentValue = formData.filterValues[filter];
                        const savedValues = products
                          .filter((p) => p.category === formData.category && p.filterValues?.[filter])
                          .map((p) => p.filterValues![filter])
                          .filter((v) => v !== "__edit__");

                        // Include current form value if it exists and is not in saved values
                        const existingValues = Array.from(
                          new Set([
                            ...savedValues,
                            ...(currentValue && currentValue !== "__edit__" ? [currentValue] : []),
                          ]),
                        );

                        return (
                          <div key={filter} className="flex items-center gap-2">
                            <Label className="text-foreground text-sm w-24 flex-shrink-0">{filter}</Label>
                            {isEditing ? (
                              <>
                                <Input
                                  placeholder={`Enter ${filter}`}
                                  defaultValue=""
                                  onKeyDown={(e) => {
                                    if (e.key === "Enter") {
                                      e.preventDefault();
                                      const value = e.currentTarget.value.trim();
                                      if (value) {
                                        setFormData((prev) => ({
                                          ...prev,
                                          filterValues: {
                                            ...prev.filterValues,
                                            [filter]: value,
                                          },
                                        }));
                                      } else {
                                        setFormData((prev) => {
                                          const newFilterValues = { ...prev.filterValues };
                                          delete newFilterValues[filter];
                                          return {
                                            ...prev,
                                            filterValues: newFilterValues,
                                          };
                                        });
                                      }
                                    }
                                  }}
                                  className="bg-secondary border-border text-foreground flex-1"
                                  autoFocus
                                />
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => {
                                    setFormData((prev) => {
                                      const newFilterValues = { ...prev.filterValues };
                                      delete newFilterValues[filter];
                                      return {
                                        ...prev,
                                        filterValues: newFilterValues,
                                      };
                                    });
                                  }}
                                  className="h-9 w-9 p-0"
                                >
                                  <XIcon className="w-4 h-4" />
                                </Button>
                              </>
                            ) : (
                              <>
                                <Select
                                  value={currentValue && currentValue !== "__edit__" ? currentValue : ""}
                                  onValueChange={(value) => {
                                    if (value === "__new__") {
                                      setFormData((prev) => ({
                                        ...prev,
                                        filterValues: {
                                          ...prev.filterValues,
                                          [filter]: "__edit__",
                                        },
                                      }));
                                    } else {
                                      setFormData((prev) => ({
                                        ...prev,
                                        filterValues: {
                                          ...prev.filterValues,
                                          [filter]: value,
                                        },
                                      }));
                                    }
                                  }}
                                >
                                  <SelectTrigger className="bg-secondary border-border text-foreground flex-1">
                                    <SelectValue placeholder={`Select ${filter}`} />
                                  </SelectTrigger>
                                  <SelectContent className="bg-popover border-border z-[9999]">
                                    {existingValues.map((value) => (
                                      <SelectItem key={`${filter}-${value}`} value={value}>
                                        {value}
                                      </SelectItem>
                                    ))}
                                    <SelectItem value="__new__">+ Add New</SelectItem>
                                  </SelectContent>
                                </Select>
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => {
                                    setFormData((prev) => ({
                                      ...prev,
                                      filterValues: {
                                        ...prev.filterValues,
                                        [filter]: "__edit__",
                                      },
                                    }));
                                  }}
                                  className="h-9 w-9 p-0 text-primary hover:text-primary/80"
                                  title="Edit"
                                >
                                  <Edit2 className="w-4 h-4" />
                                </Button>
                                {currentValue && currentValue !== "__edit__" && (
                                  <Button
                                    type="button"
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => {
                                      setFormData((prev) => {
                                        const newFilterValues = { ...prev.filterValues };
                                        delete newFilterValues[filter];
                                        return {
                                          ...prev,
                                          filterValues: newFilterValues,
                                        };
                                      });
                                    }}
                                    className="h-9 w-9 p-0 text-destructive hover:text-destructive/80"
                                    title="Delete"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </Button>
                                )}
                              </>
                            )}
                          </div>
                        );
                      })}
                  </div>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-2 pt-3">
                <Button
                  onClick={handleSave}
                  className="flex-1 bg-gradient-primary hover:opacity-90 text-primary-foreground"
                >
                  {editingProduct ? "Update Product" : "Add Product"}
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

      <div className="mb-6 space-y-4">
        <div className="flex gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
            <Input
              type="text"
              placeholder="Search products..."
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
          <Button
            variant="outline"
            onClick={() => setShowFilters(!showFilters)}
            className="border-border text-foreground hover:bg-secondary"
          >
            <Filter className="w-4 h-4 mr-2" />
            Filters
          </Button>
        </div>

        {showFilters && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4 bg-card border border-border rounded-lg">
            <div>
              <Label className="text-foreground text-xs mb-1">Category</Label>
              <Select
                value={filters.category || "all"}
                onValueChange={(value) => setFilters({ ...filters, category: value === "all" ? "" : value })}
              >
                <SelectTrigger className="bg-secondary border-border text-foreground">
                  <SelectValue placeholder="All" />
                </SelectTrigger>
                <SelectContent className="bg-popover border-border">
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map((cat) => (
                    <SelectItem key={cat.id} value={cat.name}>
                      {cat.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-foreground text-xs mb-1">Min Price</Label>
              <Input
                type="number"
                placeholder="₹0"
                value={filters.priceMin}
                onChange={(e) => setFilters({ ...filters, priceMin: e.target.value })}
                className="bg-secondary border-border text-foreground"
              />
            </div>

            <div>
              <Label className="text-foreground text-xs mb-1">Max Price</Label>
              <Input
                type="number"
                placeholder="₹999999"
                value={filters.priceMax}
                onChange={(e) => setFilters({ ...filters, priceMax: e.target.value })}
                className="bg-secondary border-border text-foreground"
              />
            </div>

            <div>
              <Label className="text-foreground text-xs mb-1">Availability</Label>
              <Select
                value={filters.availability || "all"}
                onValueChange={(value) => setFilters({ ...filters, availability: value === "all" ? "" : value })}
              >
                <SelectTrigger className="bg-secondary border-border text-foreground">
                  <SelectValue placeholder="All" />
                </SelectTrigger>
                <SelectContent className="bg-popover border-border">
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="In Stock">In Stock</SelectItem>
                  <SelectItem value="Ready to Ship">Ready to Ship</SelectItem>
                  <SelectItem value="Out of Stock">Out of Stock</SelectItem>
                  <SelectItem value="Pre-Order">Pre-Order</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        )}
      </div>

      {viewMode === "card" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-4">
          {filteredProducts.map((product) => (
            <Card
              key={product.id}
              className="bg-card border-border p-4 hover:shadow-glow transition-all relative overflow-hidden"
            >
              {product.onSale && (
                <div className="absolute top-2 left-2 bg-destructive text-destructive-foreground px-2 py-1 rounded-full text-xs font-bold z-10 rotate-[-5deg] shadow-lg">
                  {product.saleDiscount}% OFF
                </div>
              )}

              {product.images && product.images.length > 0 ? (
                <div className="mb-3 rounded-lg overflow-hidden">
                  <img src={product.images[0]} alt={product.name} className="w-full h-32 object-cover" />
                </div>
              ) : (
                <div className="mb-3 h-32 flex items-center justify-center bg-secondary rounded-lg">
                  <Package className="w-12 h-12 text-muted-foreground" />
                </div>
              )}

              <div className="mb-3">
                <h3 className="text-sm font-medium text-foreground mb-1">{product.name}</h3>
                <p className="text-xs text-muted-foreground">{product.category}</p>
                {product.company && <p className="text-xs text-muted-foreground">{product.company}</p>}
                {product.barcodeNo && (
                  <div className="mt-2">
                    <BarcodeDisplay value={product.barcodeNo} width={1} height={25} />
                  </div>
                )}
                {product.filterValues && Object.keys(product.filterValues).length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {Object.entries(product.filterValues).map(([key, value]) => (
                      <Badge key={`${product.id}-${key}`} variant="outline" className="text-[10px] px-1.5 py-0">
                        {key}: {value}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>

              {/* Technical Specification Table Preview */}
              {(product as any).specTableData?.columns?.length > 0 && (
                <div className="mb-3 p-2 bg-secondary/30 rounded-lg border border-border">
                  <p className="text-xs font-semibold text-foreground mb-1">Tech Specs:</p>
                  <div className="overflow-x-auto">
                    <div className="text-[10px] text-muted-foreground space-y-0.5">
                      {(product as any).specTableData.rows
                        .slice(0, 2)
                        .map((row: Record<string, string>, idx: number) => (
                          <div key={idx} className="flex gap-2 flex-wrap">
                            {Object.entries(row)
                              .slice(0, 3)
                              .map(([key, value]) => (
                                <span key={key} className="whitespace-nowrap">
                                  <strong>{key}:</strong> {value}
                                </span>
                              ))}
                          </div>
                        ))}
                      {(product as any).specTableData.rows.length > 2 && (
                        <span className="text-primary">+{(product as any).specTableData.rows.length - 2} more</span>
                      )}
                    </div>
                  </div>
                </div>
              )}

              <div className="space-y-1 mb-3 text-xs">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">HSN:</span>
                  <span className="text-foreground font-mono">{product.hsnCode}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Price:</span>
                  <div className="text-right">
                    {product.onSale ? (
                      <>
                        <span className="text-muted-foreground line-through text-xs">₹{product.price}</span>
                        <span className="text-foreground font-medium ml-1">
                          ₹{(product.price * (1 - (product.saleDiscount || 0) / 100)).toFixed(2)}
                        </span>
                      </>
                    ) : (
                      <span className="text-foreground font-medium">
                        ₹{product.price}/{product.unit}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Stock:</span>
                  <Badge
                    variant={product.stock > 50 ? "default" : product.stock > 20 ? "secondary" : "destructive"}
                    className="text-xs"
                  >
                    {product.stock}
                  </Badge>
                </div>
              </div>

              <div className="flex gap-1 pt-3 border-t border-border">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 h-7 text-xs border-border text-foreground hover:bg-secondary"
                  onClick={() => handleOpenModal(product)}
                >
                  <Edit2 className="w-3 h-3 mr-1" />
                  Edit
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-7 w-7 p-0 border-destructive text-destructive hover:bg-destructive/10"
                  onClick={() => setDeleteConfirmId(product.id)}
                >
                  <Trash2 className="w-3 h-3" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <div className="border border-border rounded-lg overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-secondary">
                <TableHead className="w-12 text-foreground border-l border-border/40">
                  <SelectAllCheckbox
                    checked={selectedIds.size === filteredProducts.length && filteredProducts.length > 0}
                    indeterminate={selectedIds.size > 0 && selectedIds.size < filteredProducts.length}
                    onCheckedChange={toggleSelectAll}
                  />
                </TableHead>
                <TableHead className="text-foreground border-l border-border/40">Name</TableHead>
                <TableHead className="text-foreground border-l border-border/40">Category</TableHead>
                <TableHead className="text-foreground border-l border-border/40">HSN Code</TableHead>
                <TableHead className="text-foreground border-l border-border/40">Barcode</TableHead>
                <TableHead className="text-foreground border-l border-border/40">Price</TableHead>
                <TableHead className="text-foreground border-l border-border/40">Stock</TableHead>
                <TableHead className="text-foreground border-l border-border/40">Status</TableHead>
                <AuditTableHeaders />
                <TableHead className="text-foreground border-l border-border/40">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredProducts.map((product) => (
                <TableRow key={product.id} className="hover:bg-secondary/50">
                  <TableCell className="border-l border-border/40">
                    <SelectRowCheckbox
                      checked={selectedIds.has(product.id)}
                      onCheckedChange={() => toggleSelectItem(product.id)}
                    />
                  </TableCell>
                  <TableCell className="font-medium text-foreground border-l border-border/40">
                    <div className="flex items-center gap-2">
                      {product.images && product.images.length > 0 ? (
                        <img src={imgSrc(product.images[0])} alt={product.name} className="w-8 h-8 object-cover rounded" />
                      ) : (
                        <div className="w-8 h-8 bg-secondary rounded flex items-center justify-center">
                          <Package className="w-4 h-4 text-muted-foreground" />
                        </div>
                      )}
                      <div>
                        <div>{product.name}</div>
                        {product.filterValues && Object.keys(product.filterValues).length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-1">
                            {Object.entries(product.filterValues).map(([key, value]) => (
                              <Badge
                                key={`${product.id}-table-${key}`}
                                variant="outline"
                                className="text-[10px] px-1.5 py-0"
                              >
                                {key}: {value}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-foreground border-l border-border/40">{product.category}</TableCell>
                  <TableCell className="text-foreground font-mono text-xs border-l border-border/40">
                    {product.hsnCode}
                  </TableCell>
                  <TableCell className="text-foreground border-l border-border/40">
                    <BarcodeDisplay value={product.barcodeNo || ""} width={1} height={25} />
                  </TableCell>
                  <TableCell className="text-foreground border-l border-border/40">
                    {product.onSale ? (
                      <div>
                        <span className="line-through text-xs text-muted-foreground">₹{product.price}</span>
                        <span className="ml-2 font-medium">
                          ₹{(product.price * (1 - (product.saleDiscount || 0) / 100)).toFixed(2)}
                        </span>
                      </div>
                    ) : (
                      <span>
                        ₹{product.price}/{product.unit}
                      </span>
                    )}
                  </TableCell>
                  <TableCell className="border-l border-border/40">
                    <Badge
                      variant={product.stock > 50 ? "default" : product.stock > 20 ? "secondary" : "destructive"}
                      className="text-xs"
                    >
                      {product.stock} {product.unit}
                    </Badge>
                  </TableCell>
                  <TableCell className="border-l border-border/40">
                    <Badge
                      variant={
                        product.availability === "In Stock"
                          ? "default"
                          : product.availability === "Ready to Ship"
                            ? "secondary"
                            : "outline"
                      }
                      className="text-xs"
                    >
                      {product.availability}
                    </Badge>
                  </TableCell>
                  <AuditTableCells
                    createdAt={product.createdAt}
                    updatedAt={product.updatedAt}
                    createdBy={product.createdBy}
                    updatedBy={product.updatedBy}
                    getUserName={getUserName}
                  />
                  <TableCell className="border-l border-border/40">
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0 text-primary hover:text-primary"
                        onClick={() => handleOpenModal(product)}
                      >
                        <Edit2 className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                        onClick={() => setDeleteConfirmId(product.id)}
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

      <DataTablePagination
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={totalItems}
        startIndex={startIndex}
        endIndex={endIndex}
        onPageChange={goToPage}
      />

      {/* Update Confirmation Dialog */}
      <AlertDialog open={updateConfirmOpen} onOpenChange={setUpdateConfirmOpen}>
        <AlertDialogContent className="bg-card border-border">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-foreground">Confirm Update</AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground">
              Are you sure you want to update this product's information?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-border text-foreground hover:bg-secondary">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmUpdate}
              className="bg-gradient-primary hover:opacity-90 text-primary-foreground"
            >
              Update
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteConfirmId !== null} onOpenChange={() => setDeleteConfirmId(null)}>
        <AlertDialogContent className="bg-card border-border">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-foreground">Are you sure?</AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground">
              This will permanently delete this product. This action cannot be undone.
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

export default Products;