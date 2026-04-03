import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Search, Plus, Download, Trash2, Edit2, FileText, Grid3x3, List, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { mongoApi, mongoStorage, generateId } from "@/lib/mongodb";
import { useAuth } from "@/contexts/AuthContext";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PageLoading } from "@/components/ui/loading-spinner";
import { usePagination } from "@/hooks/usePagination";
import { DataTablePagination } from "@/components/ui/data-table-pagination";
import { useUserProfiles } from "@/hooks/useUserProfiles";
import { AuditInfo, AuditTableHeaders, AuditTableCells } from "@/components/AuditInfo";
import { BulkDeleteButton } from "@/components/BulkDeleteButton";
import { Checkbox } from "@/components/ui/checkbox";

interface QuotationFile {
  _id: string;
  fileName: string;
  fileUrl: string;
  fileType: string;
  fileSize: number;
  description?: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  createdBy?: string;
  updatedBy?: string;
  userId: string;
}

const QuotationFiles = () => {
  const { user } = useAuth();
  const { getUserName } = useUserProfiles();
  const [files, setFiles] = useState<QuotationFile[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState<string>("all");
  const [viewMode, setViewMode] = useState<"card" | "list">("list");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [editingFile, setEditingFile] = useState<QuotationFile | null>(null);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const [formData, setFormData] = useState({
    fileName: "",
    description: "",
    tags: "",
  });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  useEffect(() => {
    if (user) {
      loadFiles();
    }
  }, [user]);

  const loadFiles = async () => {
    if (!user) return;
    
    try {
      setLoading(true);
      const { data, error } = await mongoApi
        .from<QuotationFile>('quotation_files')
        .eq('userId', user._id)
        .order('createdAt', { ascending: false })
        .select('*');

      if (error) {
        toast.error("Failed to load files");
        return;
      }

      setFiles(data || []);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      fileName: "",
      description: "",
      tags: "",
    });
    setSelectedFile(null);
    setEditingFile(null);
  };

  const handleOpenModal = (file?: QuotationFile) => {
    if (file) {
      setEditingFile(file);
      setFormData({
        fileName: file.fileName,
        description: file.description || "",
        tags: file.tags.join(", "),
      });
    } else {
      resetForm();
    }
    setIsModalOpen(true);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      const allowedTypes = [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      ];
      
      if (!allowedTypes.includes(file.type)) {
        toast.error("Only PDF, Word, and Excel files are allowed");
        return;
      }

      // Validate file size (10MB max)
      if (file.size > 10 * 1024 * 1024) {
        toast.error("File size must be less than 10MB");
        return;
      }

      setSelectedFile(file);
    }
  };

  const handleSave = async () => {
    if (!user) return;

    if (editingFile) {
      // Update existing file metadata
      const { error } = await mongoApi
        .from<QuotationFile>('quotation_files')
        .eq('_id', editingFile._id)
        .update({
          fileName: formData.fileName || editingFile.fileName,
          description: formData.description || null,
          tags: formData.tags.split(',').map(t => t.trim()).filter(t => t),
          updatedBy: user._id,
        });

      if (error) {
        toast.error("Failed to update file");
        return;
      }

      toast.success("File updated successfully");
    } else {
      // Upload new file
      if (!selectedFile) {
        toast.error("Please select a file");
        return;
      }

      setUploading(true);

      try {
        // Upload file to storage
        const bucket = 'quotation-files';
        const filePath = `${user._id}/${Date.now()}_${selectedFile.name}`;
        const { data: uploadData, error: uploadError } = await mongoStorage.upload(bucket, filePath, selectedFile);

        if (uploadError || !uploadData) throw uploadError || new Error('Upload failed');
        
        // Get the public URL
        const { data: { publicUrl: url } } = mongoStorage.getPublicUrl(bucket, filePath);

        // Save file metadata to database
        const { error: dbError } = await mongoApi
          .from<QuotationFile>('quotation_files')
          .insert({
            userId: user._id,
            fileName: selectedFile.name,
            fileUrl: url,
            fileType: selectedFile.type,
            fileSize: selectedFile.size,
            description: formData.description || null,
            tags: formData.tags.split(',').map(t => t.trim()).filter(t => t),
            createdBy: user._id,
          } as any);

        if (dbError) throw dbError;

        toast.success("File uploaded successfully");
      } catch (error: any) {
        toast.error(error.message || "Failed to upload file");
        setUploading(false);
        return;
      }

      setUploading(false);
    }

    setIsModalOpen(false);
    resetForm();
    loadFiles();
  };

  const handleDelete = async (id: string) => {
    const file = files.find(f => f._id === id);
    if (!file) return;

    // Delete from database
    const { error: dbError } = await mongoApi
      .from<QuotationFile>('quotation_files')
      .eq('_id', id)
      .delete();

    if (dbError) {
      toast.error("Failed to delete file");
      return;
    }

    loadFiles();
    toast.success("File deleted successfully");
    setDeleteConfirmId(null);
  };

  const handleBulkDelete = async () => {
    const idsToDelete = Array.from(selectedIds);
    let deletedCount = 0;
    
    for (const id of idsToDelete) {
      const { error } = await mongoApi
        .from<QuotationFile>('quotation_files')
        .eq('_id', id)
        .delete();
      if (!error) deletedCount++;
    }
    
    setSelectedIds(new Set());
    loadFiles();
    toast.success(`Deleted ${deletedCount} files successfully`);
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === filteredFiles.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredFiles.map(f => f._id)));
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

  const handleDownload = (file: QuotationFile) => {
    window.open(file.fileUrl, '_blank');
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const getFileIcon = (type: string) => {
    if (type.includes('pdf')) return '📄';
    if (type.includes('word')) return '📝';
    if (type.includes('excel') || type.includes('sheet')) return '📊';
    return '📎';
  };

  const filteredFiles = files.filter(file => {
    const matchesSearch = file.fileName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         file.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         file.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesType = filterType === "all" || file.fileType.includes(filterType);
    return matchesSearch && matchesType;
  });

  const {
    currentPage,
    totalPages,
    paginatedItems: paginatedFiles,
    goToPage,
    startIndex,
    endIndex,
    totalItems,
  } = usePagination({ items: filteredFiles, itemsPerPage: 10 });

  if (loading) {
    return <PageLoading text="Loading files..." />;
  }

  return (
    <div className="p-4 md:p-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Quotation Files</h1>
          <p className="text-muted-foreground">Manage quotation documents and files</p>
        </div>

        <div className="flex gap-2">
          <BulkDeleteButton
            selectedCount={selectedIds.size}
            onDelete={handleBulkDelete}
            entityName="files"
          />
          <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => handleOpenModal()} className="bg-gradient-primary hover:opacity-90 text-primary-foreground">
                <Plus className="w-4 h-4 mr-2" />
                Upload File
              </Button>
            </DialogTrigger>
          <DialogContent className="bg-card border-border max-w-lg">
            <DialogHeader>
              <DialogTitle className="text-foreground">
                {editingFile ? "Edit File Details" : "Upload New File"}
              </DialogTitle>
            </DialogHeader>
            
            <div className="space-y-4">
              {!editingFile && (
                <div>
                  <Label className="text-foreground">Select File *</Label>
                  <div className="mt-2">
                    <label className="flex items-center justify-center w-full h-32 px-4 border-2 border-dashed rounded-lg cursor-pointer border-border hover:border-primary bg-secondary hover:bg-secondary/80 transition-colors">
                      <div className="space-y-2 text-center">
                        <Upload className="mx-auto h-12 w-12 text-muted-foreground" />
                        <div className="text-sm text-muted-foreground">
                          {selectedFile ? (
                            <span className="text-foreground">{selectedFile.name}</span>
                          ) : (
                            <>
                              <span className="text-primary font-medium">Click to upload</span> or drag and drop
                              <p className="text-xs">PDF, Word, Excel (max 10MB)</p>
                            </>
                          )}
                        </div>
                      </div>
                      <input
                        type="file"
                        className="hidden"
                        accept=".pdf,.doc,.docx,.xls,.xlsx"
                        onChange={handleFileSelect}
                      />
                    </label>
                  </div>
                </div>
              )}

              {editingFile && (
                <div>
                  <Label className="text-foreground">File Name</Label>
                  <Input
                    value={formData.fileName}
                    onChange={(e) => setFormData({ ...formData, fileName: e.target.value })}
                    className="bg-secondary border-border text-foreground"
                    placeholder="Enter file name..."
                  />
                </div>
              )}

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
                <Label className="text-foreground">Tags</Label>
                <Input
                  value={formData.tags}
                  onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                  className="bg-secondary border-border text-foreground"
                  placeholder="Comma-separated tags (e.g., urgent, client-a)"
                />
              </div>

              <div className="flex gap-2 pt-4">
                <Button
                  onClick={handleSave}
                  className="flex-1 bg-gradient-primary hover:opacity-90 text-primary-foreground"
                  disabled={uploading || (!editingFile && !selectedFile)}
                >
                  {uploading ? "Uploading..." : editingFile ? "Update" : "Upload"}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setIsModalOpen(false);
                    resetForm();
                  }}
                  className="border-border text-foreground hover:bg-secondary"
                  disabled={uploading}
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
            placeholder="Search files, descriptions, or tags..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 bg-card border-border text-foreground"
          />
        </div>
        <div className="flex gap-2">
          <Select value={filterType} onValueChange={setFilterType}>
            <SelectTrigger className="w-40 bg-card border-border text-foreground">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-popover border-border">
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="pdf">PDF</SelectItem>
              <SelectItem value="word">Word</SelectItem>
              <SelectItem value="excel">Excel</SelectItem>
            </SelectContent>
          </Select>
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

      {viewMode === "card" ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-4">
            {paginatedFiles.map(file => (
              <Card key={file._id} className="bg-card border-border p-4 hover:shadow-glow transition-all">
                <div className="flex items-start gap-3 mb-3">
                  <Checkbox
                    checked={selectedIds.has(file._id)}
                    onCheckedChange={() => toggleSelectItem(file._id)}
                    className="mt-1"
                  />
                  <div className="text-4xl">{getFileIcon(file.fileType)}</div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-medium text-foreground truncate">{file.fileName}</h3>
                    <p className="text-xs text-muted-foreground">{formatFileSize(file.fileSize)}</p>
                  </div>
                </div>
                
                {file.description && (
                  <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{file.description}</p>
                )}
                
                {file.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-3">
                    {file.tags.map((tag, idx) => (
                      <span key={idx} className="px-2 py-0.5 bg-secondary text-secondary-foreground text-xs rounded-full">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                <AuditInfo
                  createdAt={file.createdAt}
                  updatedAt={file.updatedAt}
                  createdBy={file.createdBy}
                  updatedBy={file.updatedBy}
                  getUserName={getUserName}
                  variant="card"
                />
                
                <div className="flex gap-2 mt-3">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 border-border"
                    onClick={() => handleDownload(file)}
                  >
                    <Download className="w-4 h-4 mr-1" />
                    Download
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleOpenModal(file)}
                  >
                    <Edit2 className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-destructive hover:text-destructive"
                    onClick={() => setDeleteConfirmId(file._id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </Card>
            ))}
          </div>
          <DataTablePagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={totalItems}
            startIndex={startIndex}
            endIndex={endIndex}
            onPageChange={goToPage}
          />
        </>
      ) : (
        <>
          <Card className="bg-card border-border overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="border-border hover:bg-transparent">
                  <TableHead className="w-12">
                    <Checkbox
                      checked={selectedIds.size === filteredFiles.length && filteredFiles.length > 0}
                      onCheckedChange={toggleSelectAll}
                    />
                  </TableHead>
                  <TableHead className="text-muted-foreground">File</TableHead>
                  <TableHead className="text-muted-foreground">Type</TableHead>
                  <TableHead className="text-muted-foreground">Size</TableHead>
                  <TableHead className="text-muted-foreground">Description</TableHead>
                  <TableHead className="text-muted-foreground">Tags</TableHead>
                  <AuditTableHeaders />
                  <TableHead className="text-muted-foreground text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedFiles.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center py-8 text-muted-foreground">
                      No files found
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedFiles.map(file => (
                    <TableRow key={file._id} className="border-border hover:bg-secondary/50">
                      <TableCell>
                        <Checkbox
                          checked={selectedIds.has(file._id)}
                          onCheckedChange={() => toggleSelectItem(file._id)}
                        />
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span className="text-2xl">{getFileIcon(file.fileType)}</span>
                          <span className="text-foreground font-medium truncate max-w-[200px]">
                            {file.fileName}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {file.fileType.split('/').pop()?.toUpperCase()}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {formatFileSize(file.fileSize)}
                      </TableCell>
                      <TableCell className="text-muted-foreground max-w-[200px] truncate">
                        {file.description || '-'}
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {file.tags.slice(0, 2).map((tag, idx) => (
                            <span key={idx} className="px-2 py-0.5 bg-secondary text-secondary-foreground text-xs rounded-full">
                              {tag}
                            </span>
                          ))}
                          {file.tags.length > 2 && (
                            <span className="px-2 py-0.5 bg-secondary text-secondary-foreground text-xs rounded-full">
                              +{file.tags.length - 2}
                            </span>
                          )}
                        </div>
                      </TableCell>
                      <AuditTableCells
                        createdAt={file.createdAt}
                        updatedAt={file.updatedAt}
                        createdBy={file.createdBy}
                        updatedBy={file.updatedBy}
                        getUserName={getUserName}
                      />
                      <TableCell>
                        <div className="flex justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDownload(file)}
                          >
                            <Download className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleOpenModal(file)}
                          >
                            <Edit2 className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-destructive hover:text-destructive"
                            onClick={() => setDeleteConfirmId(file._id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </Card>
          <DataTablePagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={totalItems}
            startIndex={startIndex}
            endIndex={endIndex}
            onPageChange={goToPage}
          />
        </>
      )}

      <AlertDialog open={!!deleteConfirmId} onOpenChange={() => setDeleteConfirmId(null)}>
        <AlertDialogContent className="bg-card border-border">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-foreground">Delete File</AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground">
              Are you sure you want to delete this file? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-border text-foreground hover:bg-secondary">
              Cancel
            </AlertDialogCancel>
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

export default QuotationFiles;
