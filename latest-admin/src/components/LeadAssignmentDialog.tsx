import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, UserPlus } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { mongoApi } from '@/lib/mongodb';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';

interface User {
  _id: string;
  username: string;
  email: string;
  role?: string;
}

interface LeadAssignmentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  leadId: string;
  leadTitle: string;
  currentAssignee?: string;
  currentDueDate?: string;
  onSuccess: () => void;
}

const LeadAssignmentDialog = ({
  open,
  onOpenChange,
  leadId,
  leadTitle,
  currentAssignee,
  currentDueDate,
  onSuccess,
}: LeadAssignmentDialogProps) => {
  const { user } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [selectedUser, setSelectedUser] = useState<string>(currentAssignee || '');
  const [dueDate, setDueDate] = useState<Date | undefined>(
    currentDueDate ? new Date(currentDueDate) : undefined
  );
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      fetchUsers();
      setSelectedUser(currentAssignee || '');
      setDueDate(currentDueDate ? new Date(currentDueDate) : undefined);
    }
  }, [open, currentAssignee, currentDueDate]);

  const fetchUsers = async () => {
    try {
      // Fetch profiles
      const { data: profiles, error: profilesError } = await mongoApi
        .from<any>('profiles')
        .select('*');

      if (profilesError) throw profilesError;

      // Fetch user roles to filter only active admins
      const { data: roles, error: rolesError } = await mongoApi
        .from<any>('user_roles')
        .select('*');

      if (rolesError) throw rolesError;

      // Filter profiles to only include active admins
      const adminRoles = (roles || []).filter((r: any) => r.role === 'admin' && r.isActive !== false);
      const adminUserIds = new Set(adminRoles.map((r: any) => r.userId));
      const adminUsers = (profiles || [])
        .filter((p: any) => adminUserIds.has(p.userId || p._id))
        .map((p: any) => ({
          _id: p.userId || p._id,
          username: p.username,
          email: p.email,
          role: 'admin'
        }));

      setUsers(adminUsers);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const handleAssign = async () => {
    if (!selectedUser) {
      toast.error('Please select a user to assign');
      return;
    }

    setLoading(true);
    try {
      // Update the lead with assignment
      const { error: updateError } = await mongoApi
        .from<any>('leads')
        .eq('_id', leadId)
        .update({
          assignedTo: selectedUser,
          dueDate: dueDate ? format(dueDate, 'yyyy-MM-dd') : null,
        });

      if (updateError) throw updateError;

      // Create notification for the assigned user
      if (selectedUser !== user?._id) {
        await mongoApi
          .from('notifications')
          .insert({
            userId: selectedUser,
            title: 'New Lead Assigned',
            message: `You have been assigned to lead: ${leadTitle}${dueDate ? `. Due: ${format(dueDate, 'MMM dd, yyyy')}` : ''}${notes ? `. Note: ${notes}` : ''}`,
            type: 'lead_assigned',
            link: '/leads',
            read: false,
          });
      }

      toast.success('Lead assigned successfully');
      onSuccess();
      onOpenChange(false);
    } catch (error) {
      console.error('Error assigning lead:', error);
      toast.error('Failed to assign lead');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[calc(100vw-2rem)] sm:max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <UserPlus className="h-5 w-5 text-primary" />
            Assign Lead
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Lead</Label>
            <Input value={leadTitle} disabled className="bg-muted" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="assignee">Assign To Admin *</Label>
            <Select value={selectedUser} onValueChange={setSelectedUser}>
              <SelectTrigger>
                <SelectValue placeholder="Select admin" />
              </SelectTrigger>
              <SelectContent>
                {users.length === 0 ? (
                  <SelectItem value="no-admins" disabled>No admins available</SelectItem>
                ) : (
                  users.map((u) => (
                    <SelectItem key={u._id} value={u._id}>
                      {u.username} ({u.email})
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">Only admin users can be assigned leads</p>
          </div>

          <div className="space-y-2">
            <Label>Due Date</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "w-full justify-start text-left font-normal",
                    !dueDate && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {dueDate ? format(dueDate, "PPP") : "Pick a due date"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={dueDate}
                  onSelect={setDueDate}
                  initialFocus
                  disabled={(date) => date < new Date()}
                />
              </PopoverContent>
            </Popover>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Assignment Notes</Label>
            <Textarea
              id="notes"
              placeholder="Add any notes for the assignee..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleAssign} disabled={loading}>
            {loading ? 'Assigning...' : 'Assign Lead'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default LeadAssignmentDialog;
