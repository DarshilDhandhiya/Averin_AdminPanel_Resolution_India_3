import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Search, Plus, Edit2, Trash2, FolderOpen, Image as ImageIcon, X, Grid3x3, List } from "lucide-react";
import { Category } from "@/types";
import { toast } from "sonner";
import { mongoApi } from "@/lib/mongodb";
import { PageLoading } from "@/components/ui/loading-spinner";
import { EmptyCategories, EmptySearch } from "@/components/ui/empty-state";
import { usePagination } from "@/hooks/usePagination";
import { DataTablePagination } from "@/components/ui/data-table-pagination";
import { useUserProfiles } from "@/hooks/useUserProfiles";
import { AuditInfo, AuditTableHeaders, AuditTableCells } from "@/components/AuditInfo";
import { BulkDeleteButton } from "@/components/BulkDeleteButton";
import axios from "axios";

const Categories = () => {
  const { getUserName } = useUserProfiles();
  const [categories, setCategories] = useState<Category[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [viewMode, setViewMode] = useState<"card" | "list">("list");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [updateConfirmOpen, setUpdateConfirmOpen] = useState(false);
  const [pendingUpdate, setPendingUpdate] = useState<any>(null);
  const [selectedFilters, setSelectedFilters] = useState<string[]>([]);
  const [newFilter, setNewFilter] = useState("");
  const [editingFilterIndex, setEditingFilterIndex] = useState<number | null>(null);
  const [editingFilterValue, setEditingFilterValue] = useState("");
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    image: "",
  });

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      setLoading(true);
      const { data, error } = await mongoApi
        .from<any>('categories')
        .select('*');

         console.log("Fetched categories:", data);
      if (error) {
        toast.error('Failed to load categories');
        return;
      }

      if (data) {
       
        setCategories(data.map((c: any) => ({
          id: c._id,
          name: c.name,
          description: c.description || undefined,
          image: c.image || undefined,
          filters: c.filters || [],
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
    setFormData({ name: "", description: "", image: "" });
    setSelectedFilters([]);
    setImagePreview(null);
    setEditingCategory(null);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    
     const form = new FormData();
      form.append("images", file);
  

     const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';
    const token = localStorage.getItem("auth_token")
    
      const request = await axios.post(API_BASE_URL + "/api/storage/upload", form, {
        headers: {
          Authorization: token ? `Bearer ${token}` : undefined,
          "Content-Type": "multipart/form-data"
        }
      })
    
        const response =  request.data as { images: string[] };
         const image = response.images[0];
 

    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setImagePreview(result);
        setFormData({ ...formData, image });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddFilter = () => {
    if (!newFilter.trim()) {
      toast.error("Filter name is required");
      return;
    }
    if (selectedFilters.includes(newFilter.trim())) {
      toast.error("Filter already exists");
      return;
    }
    setSelectedFilters([...selectedFilters, newFilter.trim()]);
    setNewFilter("");
    toast.success("Filter added");
  };

  const handleEditFilter = (index: number) => {
    setEditingFilterIndex(index);
    setEditingFilterValue(selectedFilters[index]);
  };

  const handleSaveFilter = () => {
    if (editingFilterIndex !== null && editingFilterValue.trim()) {
      const updated = [...selectedFilters];
      updated[editingFilterIndex] = editingFilterValue.trim();
      setSelectedFilters(updated);
      setEditingFilterIndex(null);
      setEditingFilterValue("");
      toast.success("Filter updated");
    }
  };

  const handleDeleteFilter = (index: number) => {
    setSelectedFilters(selectedFilters.filter((_, i) => i !== index));
    toast.success("Filter removed");
  };

  const handleOpenModal = (category?: Category) => {
    if (category) {
      setEditingCategory(category);
      setFormData({
        name: category.name,
        description: category.description || "",
        image: category.image || "",
      });
      setSelectedFilters(category.filters || []);
      setImagePreview(category.image || null);
    } else {
      resetForm();
    }
    setIsModalOpen(true);
  };

  const handleSave = async () => {
    if (!formData.name.trim()) {
      toast.error("Category name is required");
      return;
    }

    // Check for duplicate name
    if (!editingCategory || editingCategory.name.toLowerCase() !== formData.name.trim().toLowerCase()) {
      const { data: existing } = await mongoApi
        .from<any>('categories')
        .select('*');
      
      const duplicate = existing?.find((c: any) => 
        c.name.toLowerCase() === formData.name.trim().toLowerCase() && 
        c._id !== editingCategory?.id
      );
      
      if (duplicate) {
        toast.error("A category with this name already exists!");
        return;
      }
    }

    if (editingCategory) {
      setPendingUpdate({ 
        id: editingCategory.id, 
        data: { 
          ...formData, 
          filters: selectedFilters 
        } 
      });
      setUpdateConfirmOpen(true);
    } else {
      const { error } = await mongoApi
        .from('categories')
        .insert({
          name: formData.name,
          description: formData.description || null,
          image: formData.image || null,
          filters: selectedFilters,
        });

      if (error) {
        toast.error("Failed to add category");
        return;
      }

      toast.success("Category added successfully");
      setIsModalOpen(false);
      resetForm();
      loadCategories();
    }
  };

  const confirmUpdate = async () => {
    if (pendingUpdate) {
      const { error } = await mongoApi
        .from('categories')
        .eq('_id', pendingUpdate.id)
        .update({
          name: pendingUpdate.data.name,
          description: pendingUpdate.data.description || null,
          image: pendingUpdate.data.image || null,
          filters: pendingUpdate.data.filters,
        });

      if (error) {
        toast.error("Failed to update category");
        return;
      }

      toast.success("Category updated successfully");
      setIsModalOpen(false);
      resetForm();
      loadCategories();
      setPendingUpdate(null);
      setUpdateConfirmOpen(false);
    }
  };

  const handleDelete = async (id: string) => {
    const category = categories.find(c => c.id === id);
    if (category) {
      // Check if category is used in products
      const { data: products } = await mongoApi
        .from<any>('products')
        .eq('category', category.name)
        .select('*');

      if (products?.length) {
        toast.error("Cannot delete category. It is used by products.");
        setDeleteConfirmId(null);
        return;
      }
    }
    
    const { error } = await mongoApi
      .from('categories')
      .eq('_id', id)
      .delete();

    if (error) {
      toast.error("Failed to delete category");
      return;
    }

    loadCategories();
    toast.success("Category deleted successfully");
    setDeleteConfirmId(null);
  };

  const handleBulkDelete = async () => {
    const idsToDelete = Array.from(selectedIds);
    let deletedCount = 0;
    let skippedCount = 0;

    for (const id of idsToDelete) {
      const category = categories.find(c => c.id === id);
      if (category) {
        const { data: products } = await mongoApi
          .from<any>('products')
          .eq('category', category.name)
          .select('*');

        if (products?.length) {
          skippedCount++;
          continue;
        }
      }

      const { error } = await mongoApi.from('categories').eq('_id', id).delete();
      if (!error) deletedCount++;
    }

    setSelectedIds(new Set());
    loadCategories();

    if (skippedCount > 0) {
      toast.warning(`Deleted ${deletedCount}, skipped ${skippedCount} (used by products)`);
    } else {
      toast.success(`Deleted ${deletedCount} categories successfully`);
    }
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === filteredCategories.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredCategories.map(c => c.id)));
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

  const toggleSelectItem = (id: string) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedIds(newSelected);
  };

  const filteredCategories = categories.filter(category =>
    category.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const {
    currentPage,
    totalPages,
    paginatedItems: paginatedCategories,
    goToPage,
    startIndex,
    endIndex,
    totalItems,
  } = usePagination({ items: filteredCategories, itemsPerPage: 10 });

  return (
    <div className="p-4 md:p-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Product Categories</h1>
          <p className="text-muted-foreground">Manage product categories for better organization</p>
        </div>

        <div className="flex gap-2">
          <BulkDeleteButton
            selectedCount={selectedIds.size}
            onDelete={handleBulkDelete}
            entityName="categories"
          />
          <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
            <DialogTrigger asChild>
              <Button
                onClick={() => handleOpenModal()}
                className="bg-gradient-primary hover:opacity-90 text-primary-foreground"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Category
              </Button>
            </DialogTrigger>
          <DialogContent className="bg-card border-border max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-foreground">
                {editingCategory ? "Edit Category" : "Add New Category"}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label className="text-foreground">Category Name *</Label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="bg-secondary border-border text-foreground"
                  placeholder="e.g., Switchgears, Cables, Automation Products"
                />
              </div>

              <div>
                <Label className="text-foreground">Description</Label>
                <Textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="bg-secondary border-border text-foreground"
                  placeholder="Optional description..."
                  rows={3}
                />
              </div>

              <div>
                <Label className="text-foreground">Category Image</Label>
                <div className="mt-2">
                  {imagePreview ? (
                    <div className="relative w-full h-40 bg-secondary rounded-lg overflow-hidden">
                      <img src={imagePreview} alt="Category" className="w-full h-full object-cover" />
                      <Button
                        type="button"
                        size="sm"
                        variant="destructive"
                        className="absolute top-2 right-2"
                        onClick={() => {
                          setImagePreview(null);
                          setFormData({ ...formData, image: "" });
                        }}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  ) : (
                    <label className="flex flex-col items-center justify-center w-full h-40 border-2 border-dashed border-border rounded-lg cursor-pointer hover:bg-secondary/50 transition-colors">
                      <ImageIcon className="w-8 h-8 text-muted-foreground mb-2" />
                      <span className="text-sm text-muted-foreground">Click to upload image</span>
                      <Input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleImageUpload}
                      />
                    </label>
                  )}
                </div>
              </div>

              <div>
                <Label className="text-foreground">Category Filters</Label>
                <div className="space-y-2 mt-2">
                  <div className="flex gap-2">
                    <Input
                      value={newFilter}
                      onChange={(e) => setNewFilter(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddFilter())}
                      className="bg-secondary border-border text-foreground"
                      placeholder="Add filter (e.g., Brand, Color, Size)"
                    />
                    <Button
                      type="button"
                      onClick={handleAddFilter}
                      className="bg-gradient-primary hover:opacity-90 text-primary-foreground"
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                  
                  {selectedFilters.length > 0 && (
                    <div className="grid grid-cols-2 gap-2 p-3 bg-secondary rounded-lg max-h-60 overflow-y-auto">
                      {selectedFilters.map((filter, index) => (
                        <div key={index} className="flex items-center gap-2 bg-card p-2 rounded">
                          {editingFilterIndex === index ? (
                            <>
                              <Input
                                value={editingFilterValue}
                                onChange={(e) => setEditingFilterValue(e.target.value)}
                                className="flex-1 h-7 text-sm"
                                onKeyPress={(e) => e.key === 'Enter' && handleSaveFilter()}
                              />
                              <Button
                                type="button"
                                size="sm"
                                variant="ghost"
                                className="h-7 w-7 p-0"
                                onClick={handleSaveFilter}
                              >
                                ✓
                              </Button>
                            </>
                          ) : (
                            <>
                              <span className="flex-1 text-sm text-foreground">{filter}</span>
                              <Button
                                type="button"
                                size="sm"
                                variant="ghost"
                                className="h-7 w-7 p-0"
                                onClick={() => handleEditFilter(index)}
                              >
                                <Edit2 className="w-3 h-3" />
                              </Button>
                              <Button
                                type="button"
                                size="sm"
                                variant="ghost"
                                className="h-7 w-7 p-0 text-destructive"
                                onClick={() => handleDeleteFilter(index)}
                              >
                                <Trash2 className="w-3 h-3" />
                              </Button>
                            </>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex gap-2 pt-4">
                <Button onClick={handleSave} className="flex-1 bg-gradient-primary hover:opacity-90 text-primary-foreground">
                  {editingCategory ? "Update Category" : "Add Category"}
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

      <div className="mb-6 flex gap-4 items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
          <Input
            type="text"
            placeholder="Search categories..."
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

      {loading ? (
        <PageLoading text="Loading categories..." />
      ) : categories.length === 0 ? (
        <EmptyCategories onAction={() => handleOpenModal()} />
      ) : filteredCategories.length === 0 ? (
        <EmptySearch />
      ) : viewMode === "card" ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-4">
            {paginatedCategories.map(category => (
              <Card key={category.id} className="bg-card border-border p-4 hover:shadow-glow transition-all">
                <div className="flex items-start gap-4">
                  {category.image ? (
                    <img src={imgSrc(category.image)} alt={category.name} className="w-16 h-16 rounded-lg object-cover" />
                  ) : (
                    <div className="w-16 h-16 rounded-lg bg-secondary flex items-center justify-center">
                      <FolderOpen className="w-8 h-8 text-muted-foreground" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-semibold text-foreground truncate">{category.name}</h3>
                    <p className="text-sm text-muted-foreground line-clamp-2">{category.description || 'No description'}</p>
                  </div>
                </div>
                {category.filters && category.filters.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1">
                    {category.filters.map((filter, idx) => (
                      <Badge key={idx} variant="secondary" className="bg-secondary text-foreground text-xs">
                        {filter}
                      </Badge>
                    ))}
                  </div>
                )}
                <div className="flex gap-2 mt-4">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-primary hover:text-primary"
                    onClick={() => handleOpenModal(category)}
                  >
                    <Edit2 className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-destructive hover:text-destructive"
                    onClick={() => setDeleteConfirmId(category.id)}
                  >
                    <Trash2 className="w-4 h-4" />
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
        <Card className="bg-card border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px]">
              <thead className="bg-secondary border-b border-border">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium text-foreground">
                    <Checkbox
                      checked={selectedIds.size === filteredCategories.length && filteredCategories.length > 0}
                      onCheckedChange={toggleSelectAll}
                      className="border-border"
                    />
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-foreground border-l border-border/40">Image</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-foreground border-l border-border/40">Name</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-foreground border-l border-border/40">Description</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-foreground border-l border-border/40">Filters</th>
                  <AuditTableHeaders />
                  <th className="px-4 py-3 text-left text-sm font-medium text-foreground border-l border-border/40">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedCategories.map(category => (
                  <tr key={category.id} className={`border-b border-border hover:bg-secondary/50 transition-colors ${selectedIds.has(category.id) ? 'bg-primary/5' : ''}`}>
                    <td className="px-4 py-3 text-sm">
                      <Checkbox
                        checked={selectedIds.has(category.id)}
                        onCheckedChange={() => toggleSelectItem(category.id)}
                        className="border-border"
                      />
                    </td>
                    <td className="px-4 py-3 text-sm border-l border-border/40">
                      {category.image ? (
                        <img src={imgSrc(category.image)} alt={category.name} className="w-10 h-10 rounded object-cover" />
                      ) : (
                        <div className="w-10 h-10 rounded bg-secondary flex items-center justify-center">
                          <FolderOpen className="w-5 h-5 text-muted-foreground" />
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm text-foreground font-medium border-l border-border/40">{category.name}</td>
                    <td className="px-4 py-3 text-sm text-muted-foreground border-l border-border/40">{category.description || '-'}</td>
                    <td className="px-4 py-3 text-sm border-l border-border/40">
                      <div className="flex flex-wrap gap-1">
                        {category.filters?.map((filter, idx) => (
                          <Badge key={idx} variant="secondary" className="bg-secondary text-foreground text-xs">
                            {filter}
                          </Badge>
                        ))}
                      </div>
                    </td>
                    <AuditTableCells
                      createdAt={category.createdAt}
                      updatedAt={category.updatedAt}
                      createdBy={category.createdBy}
                      updatedBy={category.updatedBy}
                      getUserName={getUserName}
                    />
                    <td className="px-4 py-3 text-sm border-l border-border/40">
                      <div className="flex gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-primary hover:text-primary"
                          onClick={() => handleOpenModal(category)}
                        >
                          <Edit2 className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-destructive hover:text-destructive"
                          onClick={() => setDeleteConfirmId(category.id)}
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
            <AlertDialogTitle className="text-foreground">Delete Category</AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground">
              Are you sure you want to delete this category? This action cannot be undone.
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
            <AlertDialogTitle className="text-foreground">Update Category</AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground">
              Are you sure you want to update this category?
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

export default Categories;
