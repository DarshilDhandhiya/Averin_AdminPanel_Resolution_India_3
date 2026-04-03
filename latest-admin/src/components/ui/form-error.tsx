import { cn } from "@/lib/utils";
import { AlertCircle } from "lucide-react";

interface FormErrorProps {
  message?: string;
  className?: string;
}

export function FormError({ message, className }: FormErrorProps) {
  if (!message) return null;

  return (
    <div className={cn("flex items-center gap-1.5 text-destructive text-sm mt-1", className)}>
      <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
      <span>{message}</span>
    </div>
  );
}

interface FormFieldProps {
  children: React.ReactNode;
  label: string;
  required?: boolean;
  error?: string;
  className?: string;
  hint?: string;
}

export function FormField({ 
  children, 
  label, 
  required, 
  error, 
  className,
  hint 
}: FormFieldProps) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <label className="text-sm font-medium text-foreground">
        {label}
        {required && <span className="text-destructive ml-0.5">*</span>}
      </label>
      {children}
      {hint && !error && (
        <p className="text-xs text-muted-foreground">{hint}</p>
      )}
      <FormError message={error} />
    </div>
  );
}
