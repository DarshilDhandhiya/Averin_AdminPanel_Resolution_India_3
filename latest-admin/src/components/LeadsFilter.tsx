import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";

interface LeadsFilterProps {
  onFilterChange: (filters: LeadFilters) => void;
  customers: Array<{ id: string; name: string }>;
  products: Array<{ id: string; name: string }>;
}

export interface LeadFilters {
  status?: string;
  customerId?: string;
  productId?: string;
  minValue?: number;
  maxValue?: number;
}

export function LeadsFilter({ onFilterChange, customers, products }: LeadsFilterProps) {
  const [filters, setFilters] = useState<LeadFilters>({});

  const handleFilterChange = (key: keyof LeadFilters, value: any) => {
    const newFilters = { ...filters, [key]: value || undefined };
    setFilters(newFilters);
    onFilterChange(newFilters);
  };

  const handleClearFilters = () => {
    setFilters({});
    onFilterChange({});
  };

  const hasActiveFilters = Object.values(filters).some(v => v !== undefined && v !== "");

  return (
    <Card className="p-4 bg-card border-border mb-6">
      <div className="flex items-center justify-between mb-4">
        <Label className="text-foreground font-semibold">Filters</Label>
        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClearFilters}
            className="h-7 text-xs"
          >
            <X className="w-3 h-3 mr-1" />
            Clear All
          </Button>
        )}
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-3">
        <div>
          <Label className="text-xs text-muted-foreground mb-1">Status</Label>
          <Select
            value={filters.status || undefined}
            onValueChange={(value) => handleFilterChange('status', value)}
          >
            <SelectTrigger className="bg-secondary border-border h-9">
              <SelectValue placeholder="All Statuses" />
            </SelectTrigger>
            <SelectContent className="bg-popover border-border">
              <SelectItem value="Pending">Pending</SelectItem>
              <SelectItem value="Quoted">Quoted</SelectItem>
              <SelectItem value="Ordered">Ordered</SelectItem>
              <SelectItem value="Completed">Completed</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label className="text-xs text-muted-foreground mb-1">Customer</Label>
          <Select
            value={filters.customerId || undefined}
            onValueChange={(value) => handleFilterChange('customerId', value)}
          >
            <SelectTrigger className="bg-secondary border-border h-9">
              <SelectValue placeholder="All Customers" />
            </SelectTrigger>
            <SelectContent className="bg-popover border-border">
              {customers.map((customer) => (
                <SelectItem key={customer.id} value={customer.id}>
                  {customer.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label className="text-xs text-muted-foreground mb-1">Product</Label>
          <Select
            value={filters.productId || undefined}
            onValueChange={(value) => handleFilterChange('productId', value)}
          >
            <SelectTrigger className="bg-secondary border-border h-9">
              <SelectValue placeholder="All Products" />
            </SelectTrigger>
            <SelectContent className="bg-popover border-border">
              {products.map((product) => (
                <SelectItem key={product.id} value={product.id}>
                  {product.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label className="text-xs text-muted-foreground mb-1">Min Value (₹)</Label>
          <Input
            type="number"
            value={filters.minValue || ""}
            onChange={(e) => handleFilterChange('minValue', e.target.value ? Number(e.target.value) : undefined)}
            className="bg-secondary border-border h-9"
            placeholder="0"
          />
        </div>

        <div>
          <Label className="text-xs text-muted-foreground mb-1">Max Value (₹)</Label>
          <Input
            type="number"
            value={filters.maxValue || ""}
            onChange={(e) => handleFilterChange('maxValue', e.target.value ? Number(e.target.value) : undefined)}
            className="bg-secondary border-border h-9"
            placeholder="999999"
          />
        </div>
      </div>
    </Card>
  );
}
