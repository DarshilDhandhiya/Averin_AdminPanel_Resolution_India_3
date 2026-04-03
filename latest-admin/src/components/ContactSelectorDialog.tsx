import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { SupplierContact } from "@/types";
import { useState } from "react";

interface ContactSelectorDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  contacts: SupplierContact[];
  supplierName: string;
  onSelectContact: (contact: SupplierContact) => void;
}

export function ContactSelectorDialog({
  open,
  onOpenChange,
  contacts,
  supplierName,
  onSelectContact,
}: ContactSelectorDialogProps) {
  const [selectedContactId, setSelectedContactId] = useState<string>(
    contacts.find(c => c.isPrimary)?.id || contacts[0]?.id || ""
  );

  const handleConfirm = () => {
    const contact = contacts.find(c => c.id === selectedContactId);
    if (contact) {
      onSelectContact(contact);
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-card border-border max-w-md">
        <DialogHeader>
          <DialogTitle className="text-foreground">Select Contact for {supplierName}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            This supplier has multiple contacts. Please select which one to send the message to:
          </p>
          <RadioGroup value={selectedContactId} onValueChange={setSelectedContactId}>
            <div className="space-y-2">
              {contacts.map((contact) => (
                <div key={contact.id} className="flex items-center space-x-2 p-3 rounded-lg border border-border bg-secondary/50 hover:bg-secondary">
                  <RadioGroupItem value={contact.id} id={contact.id} />
                  <Label htmlFor={contact.id} className="flex-1 cursor-pointer">
                    <div>
                      <p className="font-medium text-foreground">{contact.name}</p>
                      <p className="text-sm text-muted-foreground">{contact.phone}</p>
                      {contact.email && (
                        <p className="text-xs text-muted-foreground">{contact.email}</p>
                      )}
                    </div>
                  </Label>
                </div>
              ))}
            </div>
          </RadioGroup>
          <div className="flex gap-2 pt-2">
            <Button onClick={handleConfirm} className="flex-1 bg-gradient-primary">
              Send to Selected Contact
            </Button>
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
