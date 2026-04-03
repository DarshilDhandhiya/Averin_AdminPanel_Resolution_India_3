import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { mongoApi, mongoStorage } from "@/lib/mongodb";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "@/components/ui/use-toast";
import { DataTablePagination } from "@/components/ui/data-table-pagination";
import { usePagination } from "@/hooks/usePagination";
import { BulkDeleteButton } from "@/components/BulkDeleteButton";
import { AuditInfo } from "@/components/AuditInfo";
import { SelectAllCheckbox } from "@/components/SelectAllCheckbox";
import { useUserProfiles } from "@/hooks/useUserProfiles";
import {
  Plus,
  Search,
  FileText,
  Image,
  Trash2,
  Edit,
  Download,
  Eye,
  LayoutGrid,
  List,
  Filter,
  X,
  Upload,
  RefreshCw,
} from "lucide-react";
import { format } from "date-fns";

interface PriceListItem {
  id: string;
  name: string;
  description: string | null;
  imageUrl: string;
  documentUrl: string;
  documentName: string;
  documentType: string;
  documentSize: number;
  createdAt: string;
  updatedAt: string;
  createdBy: string | null;
  updatedBy: string | null;
  userId: string;
}

const PriceList = () => {
  const { user } = useAuth();
  const { getUserName } = useUserProfiles();
  const [priceListItems, setPriceListItems] = useState<PriceListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<"list" | "card">("list");
  const [showFilters, setShowFilters] = useState(false);
  const [filterType, setFilterType] = useState<string>("all");
  const [selectedItems, setSelectedItems] = useState<string[]>([]);

  // Dialog states
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isPreviewDialogOpen, setIsPreviewDialogOpen] = useState(false);
  const [isReplaceImageDialogOpen, setIsReplaceImageDialogOpen] = useState(false);
  const [isReplaceDocDialogOpen, setIsReplaceDocDialogOpen] = useState(false);

  // Form states
  const [formName, setFormName] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [documentFile, setDocumentFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  // Current item for edit/delete/preview/replace
  const [currentItem, setCurrentItem] = useState<PriceListItem | null>(null);
  const [previewImageUrl, setPreviewImageUrl] = useState<string | null>(null);

  // Replace file states
  const [replaceImageFile, setReplaceImageFile] = useState<File | null>(null);
  const [replaceImagePreview, setReplaceImagePreview] = useState<string | null>(null);
  const [replaceDocFile, setReplaceDocFile] = useState<File | null>(null);

  // Filter items
  const filteredItems = priceListItems.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.description?.toLowerCase() || "").includes(searchQuery.toLowerCase()) ||
      item.documentName.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesType =
      filterType === "all" ||
      (filterType === "pdf" && item.documentType === "application/pdf") ||
      (filterType === "word" &&
        (item.documentType === "application/msword" ||
          item.documentType ===
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document")) ||
      (filterType === "other" &&
        item.documentType !== "application/pdf" &&
        item.documentType !== "application/msword" &&
        item.documentType !==
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document");

    return matchesSearch && matchesType;
  });

  // Pagination
  const {
    currentPage,
    setCurrentPage,
    totalPages,
    startIndex,
    endIndex,
    paginatedItems,
  } = usePagination({
    items: filteredItems,
    itemsPerPage: 10,
  });

  const displayedItems = paginatedItems;

  // Fetch price list items
  const fetchPriceListItems = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const { data, error } = await mongoApi
        .from("price_lists")
        .order("createdAt", { ascending: false })
        .select();

      if (error) throw error;
      
      setPriceListItems((data || []).map((item: any) => ({
        id: item._id,
        name: item.name,
        description: item.description,
        imageUrl: item.imageUrl,
        documentUrl: item.documentUrl,
        documentName: item.documentName,
        documentType: item.documentType,
        documentSize: item.documentSize,
        createdAt: item.createdAt,
        updatedAt: item.updatedAt,
        createdBy: item.createdBy,
        updatedBy: item.updatedBy,
        userId: item.userId,
      })));
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to fetch price list items",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPriceListItems();
  }, [user]);

  // Handle image file change
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith("image/")) {
        toast({
          title: "Invalid file",
          description: "Please select an image file",
          variant: "destructive",
        });
        return;
      }
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Handle document file change
  const handleDocumentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const allowedTypes = [
        "application/pdf",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "application/vnd.ms-excel",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      ];
      if (!allowedTypes.includes(file.type)) {
        toast({
          title: "Invalid file",
          description: "Please select a PDF, Word, or Excel document",
          variant: "destructive",
        });
        return;
      }
      setDocumentFile(file);
    }
  };

  // Upload file to storage
  const uploadFile = async (file: File, folder: string): Promise<string> => {
    const fileExt = file.name.split(".").pop();
    const fileName = `${user?.id}/${folder}/${Date.now()}.${fileExt}`;

    const { error } = await mongoStorage.upload("price-lists", fileName, file);

    if (error) throw error;

    const result = mongoStorage.getPublicUrl("price-lists", fileName);
    return typeof result === 'string' ? result : (result as any).data?.publicUrl || '';
  };

  // Delete file from storage
  const deleteFile = async (url: string) => {
    try {
      // Extract path from URL
      let path = url;
      if (url.includes("/price-lists/")) {
        path = url.split("/price-lists/")[1];
      }
      if (path) {
        await mongoStorage.remove("price-lists", [path]);
      }
    } catch (error) {
      console.error("Error deleting file:", error);
    }
  };

  // Handle create
  const handleCreate = async () => {
    if (!user || !formName || !imageFile || !documentFile) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    setUploading(true);
    try {
      const imageUrl = await uploadFile(imageFile, "images");
      const documentUrl = await uploadFile(documentFile, "documents");

      const { error } = await mongoApi.from("price_lists").insert({
        userId: user.id,
        name: formName,
        description: formDescription || null,
        imageUrl: imageUrl,
        documentUrl: documentUrl,
        documentName: documentFile.name,
        documentType: documentFile.type,
        documentSize: documentFile.size,
        createdBy: user.id,
      });

      if (error) throw error;

      toast({
        title: "Success",
        description: "Price list item created successfully",
      });

      resetForm();
      setIsDialogOpen(false);
      fetchPriceListItems();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to create price list item",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  // Handle update
  const handleUpdate = async () => {
    if (!user || !currentItem || !formName) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    setUploading(true);
    try {
      let imageUrl = currentItem.imageUrl;
      let documentUrl = currentItem.documentUrl;
      let documentName = currentItem.documentName;
      let documentType = currentItem.documentType;
      let documentSize = currentItem.documentSize;

      if (imageFile) {
        await deleteFile(currentItem.imageUrl);
        imageUrl = await uploadFile(imageFile, "images");
      }

      if (documentFile) {
        await deleteFile(currentItem.documentUrl);
        documentUrl = await uploadFile(documentFile, "documents");
        documentName = documentFile.name;
        documentType = documentFile.type;
        documentSize = documentFile.size;
      }

      const { error } = await mongoApi
        .from<any>("price_lists")
        .eq("_id", currentItem.id)
        .update({
          name: formName,
          description: formDescription || null,
          imageUrl: imageUrl,
          documentUrl: documentUrl,
          documentName: documentName,
          documentType: documentType,
          documentSize: documentSize,
          updatedBy: user.id,
          updatedAt: new Date().toISOString(),
        });

      if (error) throw error;

      toast({
        title: "Success",
        description: "Price list item updated successfully",
      });

      resetForm();
      setIsEditDialogOpen(false);
      setCurrentItem(null);
      fetchPriceListItems();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to update price list item",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  // Handle delete
  const handleDelete = async () => {
    if (!currentItem) return;

    try {
      await deleteFile(currentItem.imageUrl);
      await deleteFile(currentItem.documentUrl);

      const { error } = await mongoApi
        .from<any>("price_lists")
        .eq("_id", currentItem.id)
        .delete();

      if (error) throw error;

      toast({
        title: "Success",
        description: "Price list item deleted successfully",
      });

      setIsDeleteDialogOpen(false);
      setCurrentItem(null);
      fetchPriceListItems();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to delete price list item",
        variant: "destructive",
      });
    }
  };

  // Handle bulk delete
  const handleBulkDelete = async () => {
    try {
      const itemsToDelete = priceListItems.filter((item) =>
        selectedItems.includes(item.id)
      );

      for (const item of itemsToDelete) {
        await deleteFile(item.imageUrl);
        await deleteFile(item.documentUrl);
        await mongoApi.from<any>("price_lists").eq("_id", item.id).delete();
      }

      toast({
        title: "Success",
        description: `${selectedItems.length} items deleted successfully`,
      });

      setSelectedItems([]);
      fetchPriceListItems();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to delete items",
        variant: "destructive",
      });
    }
  };

  // Handle replace image
  const handleReplaceImage = async () => {
    if (!currentItem || !replaceImageFile) return;

    setUploading(true);
    try {
      await deleteFile(currentItem.imageUrl);
      const newImageUrl = await uploadFile(replaceImageFile, "images");

      const { error } = await mongoApi
        .from("price_lists")
        .eq("_id", currentItem.id)
        .update({
          imageUrl: newImageUrl,
          updatedBy: user?.id,
          updatedAt: new Date().toISOString(),
        });

      if (error) throw error;

      toast({
        title: "Success",
        description: "Image replaced successfully",
      });

      setIsReplaceImageDialogOpen(false);
      setReplaceImageFile(null);
      setReplaceImagePreview(null);
      setCurrentItem(null);
      fetchPriceListItems();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to replace image",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  // Handle replace document
  const handleReplaceDocument = async () => {
    if (!currentItem || !replaceDocFile) return;

    setUploading(true);
    try {
      await deleteFile(currentItem.documentUrl);
      const newDocUrl = await uploadFile(replaceDocFile, "documents");

      const { error } = await mongoApi
        .from("price_lists")
        .eq("_id", currentItem.id)
        .update({
          documentUrl: newDocUrl,
          documentName: replaceDocFile.name,
          documentType: replaceDocFile.type,
          documentSize: replaceDocFile.size,
          updatedBy: user?.id,
          updatedAt: new Date().toISOString(),
        });

      if (error) throw error;

      toast({
        title: "Success",
        description: "Document replaced successfully",
      });

      setIsReplaceDocDialogOpen(false);
      setReplaceDocFile(null);
      setCurrentItem(null);
      fetchPriceListItems();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to replace document",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  // Handle replace image file change
  const handleReplaceImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith("image/")) {
        toast({
          title: "Invalid file",
          description: "Please select an image file",
          variant: "destructive",
        });
        return;
      }
      setReplaceImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setReplaceImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Handle replace document file change
  const handleReplaceDocChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const allowedTypes = [
        "application/pdf",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "application/vnd.ms-excel",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      ];
      if (!allowedTypes.includes(file.type)) {
        toast({
          title: "Invalid file",
          description: "Please select a PDF, Word, or Excel document",
          variant: "destructive",
        });
        return;
      }
      setReplaceDocFile(file);
    }
  };

  // Reset form
  const resetForm = () => {
    setFormName("");
    setFormDescription("");
    setImageFile(null);
    setImagePreview(null);
    setDocumentFile(null);
  };

  // Open edit dialog
  const openEditDialog = (item: PriceListItem) => {
    setCurrentItem(item);
    setFormName(item.name);
    setFormDescription(item.description || "");
    setImagePreview(item.imageUrl);
    setIsEditDialogOpen(true);
  };

  // Open delete dialog
  const openDeleteDialog = (item: PriceListItem) => {
    setCurrentItem(item);
    setIsDeleteDialogOpen(true);
  };

  // Open preview dialog
  const openPreviewDialog = (imageUrl: string) => {
    setPreviewImageUrl(imageUrl);
    setIsPreviewDialogOpen(true);
  };

  // Open replace image dialog
  const openReplaceImageDialog = (item: PriceListItem) => {
    setCurrentItem(item);
    setReplaceImagePreview(item.imageUrl);
    setIsReplaceImageDialogOpen(true);
  };

  // Open replace document dialog
  const openReplaceDocDialog = (item: PriceListItem) => {
    setCurrentItem(item);
    setIsReplaceDocDialogOpen(true);
  };

  // Format file size
  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  // Get document type label
  const getDocumentTypeLabel = (type: string) => {
    if (type === "application/pdf") return "PDF";
    if (
      type === "application/msword" ||
      type ===
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    )
      return "Word";
    if (
      type === "application/vnd.ms-excel" ||
      type ===
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    )
      return "Excel";
    return "Document";
  };

  // Handle select item
  const handleSelectItem = (id: string, checked: boolean) => {
    if (checked) {
      setSelectedItems([...selectedItems, id]);
    } else {
      setSelectedItems(selectedItems.filter((itemId) => itemId !== id));
    }
  };

  // Handle select all
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedItems(displayedItems.map((item) => item.id));
    } else {
      setSelectedItems([]);
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Price List</h1>
          <p className="text-muted-foreground">
            Upload and manage your price list documents
          </p>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => resetForm()}>
              <Plus className="h-4 w-4 mr-2" />
              Add Price List
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Add Price List</DialogTitle>
              <DialogDescription>
                Upload a new price list with image and document
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="name">
                  Name <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="name"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="Enter name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Enter description (optional)"
                />
              </div>
              <div className="space-y-2">
                <Label>
                  Image <span className="text-destructive">*</span>
                </Label>
                <div className="border-2 border-dashed rounded-lg p-4 text-center">
                  {imagePreview ? (
                    <div className="relative">
                      <img
                        src={imagePreview}
                        alt="Preview"
                        className="max-h-48 mx-auto rounded"
                      />
                      <Button
                        variant="ghost"
                        size="sm"
                        className="absolute top-0 right-0"
                        onClick={() => {
                          setImageFile(null);
                          setImagePreview(null);
                        }}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ) : (
                    <>
                      <Image className="h-10 w-10 mx-auto text-muted-foreground" />
                      <p className="text-sm text-muted-foreground mt-2">
                        Click to upload image
                      </p>
                      <Input
                        type="file"
                        accept="image/*"
                        className="mt-2"
                        onChange={handleImageChange}
                      />
                    </>
                  )}
                </div>
              </div>
              <div className="space-y-2">
                <Label>
                  Document <span className="text-destructive">*</span>
                </Label>
                <div className="border-2 border-dashed rounded-lg p-4 text-center">
                  {documentFile ? (
                    <div className="flex items-center justify-between p-2 bg-muted rounded">
                      <div className="flex items-center gap-2">
                        <FileText className="h-5 w-5" />
                        <span className="text-sm truncate max-w-[200px]">
                          {documentFile.name}
                        </span>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setDocumentFile(null)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ) : (
                    <>
                      <FileText className="h-10 w-10 mx-auto text-muted-foreground" />
                      <p className="text-sm text-muted-foreground mt-2">
                        Click to upload PDF, Word, or Excel
                      </p>
                      <Input
                        type="file"
                        accept=".pdf,.doc,.docx,.xls,.xlsx"
                        className="mt-2"
                        onChange={handleDocumentChange}
                      />
                    </>
                  )}
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setIsDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button onClick={handleCreate} disabled={uploading}>
                {uploading ? (
                  <>
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  "Create"
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters and search */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search price lists..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex gap-2">
          <Select value={filterType} onValueChange={setFilterType}>
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Filter by type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="pdf">PDF</SelectItem>
              <SelectItem value="word">Word</SelectItem>
              <SelectItem value="other">Other</SelectItem>
            </SelectContent>
          </Select>
          <div className="flex border rounded-md">
            <Button
              variant={viewMode === "list" ? "secondary" : "ghost"}
              size="sm"
              onClick={() => setViewMode("list")}
            >
              <List className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === "card" ? "secondary" : "ghost"}
              size="sm"
              onClick={() => setViewMode("card")}
            >
              <LayoutGrid className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {selectedItems.length > 0 && (
        <BulkDeleteButton
          selectedCount={selectedItems.length}
          onDelete={handleBulkDelete}
          entityName="price list items"
        />
      )}

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : viewMode === "list" ? (
        <div className="border rounded-lg overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">
                  <SelectAllCheckbox
                    checked={
                      selectedItems.length === displayedItems.length &&
                      displayedItems.length > 0
                    }
                    onCheckedChange={handleSelectAll}
                  />
                </TableHead>
                <TableHead>Image</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Document</TableHead>
                <TableHead>Size</TableHead>
                <TableHead>Created</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {displayedItems.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>
                    <Checkbox
                      checked={selectedItems.includes(item.id)}
                      onCheckedChange={(checked) =>
                        handleSelectItem(item.id, checked as boolean)
                      }
                    />
                  </TableCell>
                  <TableCell>
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="h-12 w-12 object-cover rounded cursor-pointer"
                      onClick={() => openPreviewDialog(item.imageUrl)}
                    />
                  </TableCell>
                  <TableCell>
                    <div>
                      <p className="font-medium">{item.name}</p>
                      {item.description && (
                        <p className="text-sm text-muted-foreground line-clamp-1">
                          {item.description}
                        </p>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4" />
                      <span className="text-sm">
                        {getDocumentTypeLabel(item.documentType)}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>{formatFileSize(item.documentSize)}</TableCell>
                  <TableCell>
                    {format(new Date(item.createdAt), "dd MMM yyyy")}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => window.open(item.documentUrl, "_blank")}
                      >
                        <Download className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => openReplaceImageDialog(item)}
                      >
                        <Image className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => openReplaceDocDialog(item)}
                      >
                        <Upload className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => openEditDialog(item)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-destructive"
                        onClick={() => openDeleteDialog(item)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {displayedItems.map((item) => (
            <Card key={item.id} className="overflow-hidden">
              <div className="relative">
                <Checkbox
                  className="absolute top-2 left-2 z-10 bg-background"
                  checked={selectedItems.includes(item.id)}
                  onCheckedChange={(checked) =>
                    handleSelectItem(item.id, checked as boolean)
                  }
                />
                <img
                  src={item.imageUrl}
                  alt={item.name}
                  className="w-full h-48 object-cover cursor-pointer"
                  onClick={() => openPreviewDialog(item.imageUrl)}
                />
              </div>
              <CardHeader className="p-4 pb-2">
                <CardTitle className="text-lg line-clamp-1">
                  {item.name}
                </CardTitle>
                {item.description && (
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {item.description}
                  </p>
                )}
              </CardHeader>
              <CardContent className="p-4 pt-0 space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-1">
                    <FileText className="h-4 w-4" />
                    <span>{getDocumentTypeLabel(item.documentType)}</span>
                  </div>
                  <span className="text-muted-foreground">
                    {formatFileSize(item.documentSize)}
                  </span>
                </div>
                <AuditInfo
                  createdAt={item.createdAt}
                  updatedAt={item.updatedAt}
                  createdBy={item.createdBy || undefined}
                  updatedBy={item.updatedBy || undefined}
                  getUserName={getUserName}
                  variant="card"
                />
                <div className="flex gap-1 pt-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => window.open(item.documentUrl, "_blank")}
                  >
                    <Download className="h-4 w-4 mr-1" />
                    Download
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => openEditDialog(item)}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-destructive"
                    onClick={() => openDeleteDialog(item)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {filteredItems.length === 0 && !loading && (
        <div className="text-center py-12">
          <FileText className="h-12 w-12 mx-auto text-muted-foreground opacity-50" />
          <p className="mt-4 text-muted-foreground">No price lists found</p>
        </div>
      )}

      <DataTablePagination
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={filteredItems.length}
        startIndex={startIndex}
        endIndex={endIndex}
        onPageChange={setCurrentPage}
      />

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Price List</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-name">
                Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="edit-name"
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                placeholder="Enter name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-description">Description</Label>
              <Textarea
                id="edit-description"
                value={formDescription}
                onChange={(e) => setFormDescription(e.target.value)}
                placeholder="Enter description (optional)"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsEditDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button onClick={handleUpdate} disabled={uploading}>
              {uploading ? "Updating..." : "Update"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Price List</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{currentItem?.name}"? This action
              cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={handleDelete}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Preview Dialog */}
      <Dialog open={isPreviewDialogOpen} onOpenChange={setIsPreviewDialogOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Image Preview</DialogTitle>
          </DialogHeader>
          {previewImageUrl && (
            <img
              src={previewImageUrl}
              alt="Preview"
              className="w-full max-h-[70vh] object-contain"
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Replace Image Dialog */}
      <Dialog
        open={isReplaceImageDialogOpen}
        onOpenChange={setIsReplaceImageDialogOpen}
      >
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Replace Image</DialogTitle>
            <DialogDescription>
              Upload a new image to replace the current one
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="border-2 border-dashed rounded-lg p-4 text-center">
              {replaceImagePreview ? (
                <div className="relative">
                  <img
                    src={replaceImagePreview}
                    alt="Preview"
                    className="max-h-48 mx-auto rounded"
                  />
                  <Button
                    variant="ghost"
                    size="sm"
                    className="absolute top-0 right-0"
                    onClick={() => {
                      setReplaceImageFile(null);
                      setReplaceImagePreview(currentItem?.imageUrl || null);
                    }}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <>
                  <Image className="h-10 w-10 mx-auto text-muted-foreground" />
                  <p className="text-sm text-muted-foreground mt-2">
                    Click to upload new image
                  </p>
                  <Input
                    type="file"
                    accept="image/*"
                    className="mt-2"
                    onChange={handleReplaceImageChange}
                  />
                </>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setIsReplaceImageDialogOpen(false);
                setReplaceImageFile(null);
                setReplaceImagePreview(null);
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleReplaceImage}
              disabled={!replaceImageFile || uploading}
            >
              {uploading ? "Uploading..." : "Replace Image"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Replace Document Dialog */}
      <Dialog
        open={isReplaceDocDialogOpen}
        onOpenChange={setIsReplaceDocDialogOpen}
      >
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Replace Document</DialogTitle>
            <DialogDescription>
              Upload a new document to replace the current one
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="p-3 bg-muted rounded flex items-center gap-2">
              <FileText className="h-5 w-5" />
              <span className="text-sm">
                Current: {currentItem?.documentName}
              </span>
            </div>
            <div className="border-2 border-dashed rounded-lg p-4 text-center">
              {replaceDocFile ? (
                <div className="flex items-center justify-between p-2 bg-muted rounded">
                  <div className="flex items-center gap-2">
                    <FileText className="h-5 w-5" />
                    <span className="text-sm truncate max-w-[200px]">
                      {replaceDocFile.name}
                    </span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setReplaceDocFile(null)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <>
                  <FileText className="h-10 w-10 mx-auto text-muted-foreground" />
                  <p className="text-sm text-muted-foreground mt-2">
                    Click to upload PDF, Word, or Excel
                  </p>
                  <Input
                    type="file"
                    accept=".pdf,.doc,.docx,.xls,.xlsx"
                    className="mt-2"
                    onChange={handleReplaceDocChange}
                  />
                </>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setIsReplaceDocDialogOpen(false);
                setReplaceDocFile(null);
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleReplaceDocument}
              disabled={!replaceDocFile || uploading}
            >
              {uploading ? "Uploading..." : "Replace Document"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default PriceList;
