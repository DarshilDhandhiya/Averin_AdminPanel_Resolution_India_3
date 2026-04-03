import { Checkbox } from "@/components/ui/checkbox";

interface SelectAllCheckboxProps {
  checked: boolean;
  indeterminate?: boolean;
  onCheckedChange: (checked: boolean) => void;
}

export function SelectAllCheckbox({ checked, indeterminate, onCheckedChange }: SelectAllCheckboxProps) {
  return (
    <Checkbox
      checked={indeterminate ? "indeterminate" : checked}
      onCheckedChange={onCheckedChange}
      className="border-border"
    />
  );
}

interface SelectRowCheckboxProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}

export function SelectRowCheckbox({ checked, onCheckedChange }: SelectRowCheckboxProps) {
  return (
    <Checkbox
      checked={checked}
      onCheckedChange={onCheckedChange}
      className="border-border"
    />
  );
}
