import { useState } from "react";
import { ShippingAddress } from "@/hooks/useCustomerData";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Check, MapPin, Trash2, Edit2, Plus } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface SavedAddressesProps {
  addresses: ShippingAddress[];
  selectedId?: string;
  onSelect: (address: ShippingAddress) => void;
  onDelete?: (id: string) => void;
  onEdit?: (address: ShippingAddress) => void;
  onAddNew?: () => void;
  showActions?: boolean;
}

export function SavedAddresses({
  addresses,
  selectedId,
  onSelect,
  onDelete,
  onEdit,
  onAddNew,
  showActions = true,
}: SavedAddressesProps) {
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    await onDelete?.(id);
    setDeletingId(null);
  };

  if (addresses.length === 0) {
    return (
      <div className="text-center py-6">
        <MapPin className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
        <p className="text-muted-foreground mb-4">No saved addresses</p>
        {onAddNew && (
          <Button variant="outline" onClick={onAddNew}>
            <Plus className="w-4 h-4 mr-2" />
            Add New Address
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-2 sm:space-y-3">
      <AnimatePresence>
        {addresses.map((address) => (
          <motion.div
            key={address.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <Card
              className={`p-3 sm:p-4 cursor-pointer transition-all ${
                selectedId === address.id
                  ? "border-primary ring-2 ring-primary/20"
                  : "border-border hover:border-primary/50"
              }`}
              onClick={() => onSelect(address)}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2 sm:gap-3 min-w-0">
                  <div
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center mt-0.5 ${
                      selectedId === address.id
                        ? "border-primary bg-primary"
                        : "border-muted-foreground"
                    }`}
                  >
                    {selectedId === address.id && (
                      <Check className="w-3 h-3 text-primary-foreground" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-medium text-sm sm:text-base break-words">{address.full_name}</span>
                      {address.is_default && (
                        <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-sm">
                          Default
                        </span>
                      )}
                    </div>
                    <p className="text-xs sm:text-sm text-muted-foreground mt-1 break-words">
                      {address.address_line1}
                      {address.address_line2 && `, ${address.address_line2}`}
                    </p>
                    <p className="text-xs sm:text-sm text-muted-foreground break-words">
                      {address.city}, {address.state} {address.postal_code}
                    </p>
                    <p className="text-xs sm:text-sm text-muted-foreground break-words">{address.country}</p>
                    {address.phone && (
                      <p className="text-xs sm:text-sm text-muted-foreground mt-1 break-words">{address.phone}</p>
                    )}
                  </div>
                </div>
                {showActions && (
                  <div className="flex gap-1">
                    {onEdit && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={(e) => {
                          e.stopPropagation();
                          onEdit(address);
                        }}
                      >
                        <Edit2 className="w-4 h-4" />
                      </Button>
                    )}
                    {onDelete && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive hover:text-destructive"
                        disabled={deletingId === address.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(address.id);
                        }}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                )}
              </div>
            </Card>
          </motion.div>
        ))}
      </AnimatePresence>
      {onAddNew && (
        <Button variant="outline" className="w-full" onClick={onAddNew}>
          <Plus className="w-4 h-4 mr-2" />
          Add New Address
        </Button>
      )}
    </div>
  );
}
