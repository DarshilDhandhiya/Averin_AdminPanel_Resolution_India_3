import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { 
  Package, 
  Users, 
  FolderOpen, 
  FileText, 
  ShoppingCart,
  Lightbulb,
  UserCheck,
  Plus,
  LucideIcon
} from "lucide-react";

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
  variant?: "default" | "card";
}

const defaultIcons: Record<string, LucideIcon> = {
  products: Package,
  customers: Users,
  categories: FolderOpen,
  quotations: FileText,
  orders: ShoppingCart,
  leads: Lightbulb,
  suppliers: UserCheck,
};

export function EmptyState({
  icon: Icon = Package,
  title,
  description,
  actionLabel,
  onAction,
  className,
  variant = "default",
}: EmptyStateProps) {
  const content = (
    <div className={cn(
      "flex flex-col items-center justify-center text-center py-12 px-4",
      className
    )}>
      <div className="w-20 h-20 rounded-full bg-secondary flex items-center justify-center mb-6">
        <Icon className="w-10 h-10 text-muted-foreground" />
      </div>
      
      <h3 className="text-xl font-semibold text-foreground mb-2">
        {title}
      </h3>
      
      <p className="text-muted-foreground max-w-sm mb-6">
        {description}
      </p>
      
      {actionLabel && onAction && (
        <Button 
          onClick={onAction}
          className="bg-gradient-primary hover:opacity-90 text-primary-foreground"
        >
          <Plus className="w-4 h-4 mr-2" />
          {actionLabel}
        </Button>
      )}
    </div>
  );

  if (variant === "card") {
    return (
      <Card className="bg-card border-border">
        {content}
      </Card>
    );
  }

  return content;
}

// Preset empty states for common use cases
export function EmptyCustomers({ onAction }: { onAction?: () => void }) {
  return (
    <EmptyState
      icon={Users}
      title="No customers yet"
      description="Start by adding your first customer to manage their information and track interactions."
      actionLabel="Add Customer"
      onAction={onAction}
      variant="card"
    />
  );
}

export function EmptyProducts({ onAction }: { onAction?: () => void }) {
  return (
    <EmptyState
      icon={Package}
      title="No products yet"
      description="Add your first product to start managing your inventory and pricing."
      actionLabel="Add Product"
      onAction={onAction}
      variant="card"
    />
  );
}

export function EmptyCategories({ onAction }: { onAction?: () => void }) {
  return (
    <EmptyState
      icon={FolderOpen}
      title="No categories yet"
      description="Create categories to organize your products better."
      actionLabel="Add Category"
      onAction={onAction}
      variant="card"
    />
  );
}

export function EmptyLeads({ onAction }: { onAction?: () => void }) {
  return (
    <EmptyState
      icon={Lightbulb}
      title="No leads yet"
      description="Start tracking your sales opportunities by adding your first lead."
      actionLabel="Add Lead"
      onAction={onAction}
      variant="card"
    />
  );
}

export function EmptyQuotations({ onAction }: { onAction?: () => void }) {
  return (
    <EmptyState
      icon={FileText}
      title="No quotations yet"
      description="Create your first quotation to send to customers."
      actionLabel="Create Quotation"
      onAction={onAction}
      variant="card"
    />
  );
}

export function EmptyOrders({ onAction }: { onAction?: () => void }) {
  return (
    <EmptyState
      icon={ShoppingCart}
      title="No orders yet"
      description="Orders will appear here once you convert quotations."
      actionLabel="View Quotations"
      onAction={onAction}
      variant="card"
    />
  );
}

export function EmptySuppliers({ onAction }: { onAction?: () => void }) {
  return (
    <EmptyState
      icon={UserCheck}
      title="No suppliers yet"
      description="Add suppliers to manage your vendor relationships."
      actionLabel="Add Supplier"
      onAction={onAction}
      variant="card"
    />
  );
}

export function EmptySearch() {
  return (
    <EmptyState
      icon={Package}
      title="No results found"
      description="Try adjusting your search or filter criteria to find what you're looking for."
    />
  );
}
