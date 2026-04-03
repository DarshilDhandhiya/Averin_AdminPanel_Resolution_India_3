import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Plus, Trash2, Star } from "lucide-react";
import { SupplierContact } from "@/types";
import { toast } from "sonner";

interface SupplierContactsManagerProps {
  contacts: SupplierContact[];
  onChange: (contacts: SupplierContact[]) => void;
}

export function SupplierContactsManager({ contacts, onChange }: SupplierContactsManagerProps) {
  const [newContact, setNewContact] = useState({
    name: "",
    phone: "",
    email: "",
  });

  const handleAddContact = () => {
    if (!newContact.name.trim() || !newContact.phone.trim()) {
      toast.error("Name and phone are required");
      return;
    }

    const contact: SupplierContact = {
      id: Date.now().toString(),
      supplierId: "",
      name: newContact.name,
      phone: newContact.phone,
      email: newContact.email,
      isPrimary: contacts.length === 0,
      createdAt: new Date().toISOString(),
    };

    onChange([...contacts, contact]);
    setNewContact({ name: "", phone: "", email: "" });
    toast.success("Contact added");
  };

  const handleRemoveContact = (id: string) => {
    const updatedContacts = contacts.filter(c => c.id !== id);
    onChange(updatedContacts);
    toast.success("Contact removed");
  };

  const handleSetPrimary = (id: string) => {
    const updatedContacts = contacts.map(c => ({
      ...c,
      isPrimary: c.id === id,
    }));
    onChange(updatedContacts);
  };

  return (
    <div className="space-y-4">
      <Label className="text-foreground">Contact Persons</Label>
      
      {/* Existing Contacts */}
      {contacts.length > 0 && (
        <div className="space-y-2 max-h-48 overflow-y-auto">
          {contacts.map((contact) => (
            <Card key={contact.id} className="p-3 bg-secondary/50 border-border">
              <div className="flex items-start gap-3">
                <div className="flex-1 space-y-1">
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-foreground text-sm">{contact.name}</p>
                    {contact.isPrimary && (
                      <Star className="w-3 h-3 fill-primary text-primary" />
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">{contact.phone}</p>
                  {contact.email && (
                    <p className="text-xs text-muted-foreground">{contact.email}</p>
                  )}
                </div>
                <div className="flex gap-1">
                  {!contact.isPrimary && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleSetPrimary(contact.id)}
                      className="h-7 w-7 p-0"
                      title="Set as primary"
                    >
                      <Star className="w-3 h-3" />
                    </Button>
                  )}
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => handleRemoveContact(contact.id)}
                    className="h-7 w-7 p-0 text-destructive"
                  >
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Add New Contact */}
      <Card className="p-3 bg-secondary border-border">
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label className="text-xs text-foreground">Name *</Label>
              <Input
                value={newContact.name}
                onChange={(e) => setNewContact({ ...newContact, name: e.target.value })}
                className="bg-card border-border h-8 text-sm"
                placeholder="John Doe"
              />
            </div>
            <div>
              <Label className="text-xs text-foreground">Phone *</Label>
              <Input
                value={newContact.phone}
                onChange={(e) => setNewContact({ ...newContact, phone: e.target.value })}
                className="bg-card border-border h-8 text-sm"
                placeholder="+91 98765 43210"
              />
            </div>
          </div>
          <div>
            <Label className="text-xs text-foreground">Email (Optional)</Label>
            <Input
              type="email"
              value={newContact.email}
              onChange={(e) => setNewContact({ ...newContact, email: e.target.value })}
              className="bg-card border-border h-8 text-sm"
              placeholder="john@example.com"
            />
          </div>
          <Button
            type="button"
            onClick={handleAddContact}
            size="sm"
            className="w-full bg-gradient-primary hover:opacity-90 text-primary-foreground h-8"
          >
            <Plus className="w-3 h-3 mr-2" />
            Add Contact
          </Button>
        </div>
      </Card>
    </div>
  );
}
