import { format } from 'date-fns';

interface AuditInfoProps {
  createdAt?: string;
  updatedAt?: string;
  createdBy?: string;
  updatedBy?: string;
  getUserName: (userId: string | null | undefined) => string;
  variant?: 'table' | 'card';
}

export const AuditInfo = ({ 
  createdAt, 
  updatedAt, 
  createdBy, 
  updatedBy, 
  getUserName,
  variant = 'table' 
}: AuditInfoProps) => {
  const formatDate = (date: string | undefined) => {
    if (!date) return '-';
    try {
      return format(new Date(date), 'MMM dd, yyyy HH:mm');
    } catch {
      return '-';
    }
  };

  if (variant === 'card') {
    return (
      <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground mt-2 pt-2 border-t border-border">
        <div>
          <span className="font-medium">Created:</span> {getUserName(createdBy)}
          <br />
          <span className="text-[10px]">{formatDate(createdAt)}</span>
        </div>
        <div>
          <span className="font-medium">Updated:</span> {getUserName(updatedBy)}
          <br />
          <span className="text-[10px]">{formatDate(updatedAt)}</span>
        </div>
      </div>
    );
  }

  return null;
};

// Table header columns for audit info
export const AuditTableHeaders = () => (
  <>
    <th className="px-4 py-3 text-left text-sm font-medium text-foreground border-l border-border/40">Created By</th>
    <th className="px-4 py-3 text-left text-sm font-medium text-foreground border-l border-border/40">Created Date</th>
    <th className="px-4 py-3 text-left text-sm font-medium text-foreground border-l border-border/40">Updated By</th>
    <th className="px-4 py-3 text-left text-sm font-medium text-foreground border-l border-border/40">Updated Date</th>
  </>
);

// Table cells for audit info
export const AuditTableCells = ({ 
  createdAt, 
  updatedAt, 
  createdBy, 
  updatedBy, 
  getUserName 
}: Omit<AuditInfoProps, 'variant'>) => {
  const formatDate = (date: string | undefined) => {
    if (!date) return '-';
    try {
      return format(new Date(date), 'MMM dd, yyyy');
    } catch {
      return '-';
    }
  };

  return (
    <>
      <td className="px-4 py-3 text-sm text-muted-foreground border-l border-border/40">
        {getUserName(createdBy)}
      </td>
      <td className="px-4 py-3 text-sm text-muted-foreground border-l border-border/40">
        {formatDate(createdAt)}
      </td>
      <td className="px-4 py-3 text-sm text-muted-foreground border-l border-border/40">
        {getUserName(updatedBy)}
      </td>
      <td className="px-4 py-3 text-sm text-muted-foreground border-l border-border/40">
        {formatDate(updatedAt)}
      </td>
    </>
  );
};
