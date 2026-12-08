import { cn } from "@/lib/utils";

export interface VariantOption {
  value: string;
  label: string;
  price?: string;
}

interface VariantChipsProps {
  value: string;
  onChange: (v: string) => void;
  options: VariantOption[];
  size?: "xs" | "sm" | "md";
  disabled?: boolean;
}

/**
 * Reusable segmented variant chip selector used across product cards,
 * detail dialogs and catalog rows so all surfaces stay in sync.
 */
export const VariantChips = ({ value, onChange, options, size = "sm", disabled = false }: VariantChipsProps) => (
  <div onClick={(e) => e.stopPropagation()} className="grid grid-cols-2 gap-1">
    {options.map((opt) => {
      const active = value === opt.value;
      return (
        <button
          key={opt.value}
          type="button"
          disabled={disabled}
          onClick={() => onChange(opt.value)}
          className={cn(
            "rounded border font-medium leading-none transition-colors flex items-center justify-between",
            size === "md"
              ? "h-7 px-2 text-xs"
              : size === "xs"
              ? "h-5 px-1 text-[9px]"
              : "h-6 px-1 text-[10px]",
            disabled && "opacity-50 cursor-not-allowed",
            active
              ? "border-primary bg-primary text-primary-foreground"
              : "border-border bg-muted/40 text-foreground hover:bg-muted"
          )}
        >
          <span className={active ? "text-primary-foreground" : "text-foreground"}>{opt.label}</span>
          {opt.price && (
            <span className={active ? "text-primary-foreground" : "text-foreground"}>
              {opt.price}
            </span>
          )}
        </button>
      );
    })}
  </div>
);

export interface ProductVariantConfig {
  values: ("full" | "water" | "10mg" | "30mg" | "40mg" | "50mg")[];
  options: VariantOption[];
  /** Resolve the cart payload (id, name, price) for a given variant */
  resolve: (variant: string) => { id: number; name: string; price: string };
}

/**
 * Variant configuration keyed by the base product id.
 * Single source of truth so every page renders identical variants & prices.
 */
export const PRODUCT_VARIANTS: Record<number, ProductVariantConfig> = {
  999: {
    values: ["full", "water"],
    options: [
      { value: "full", label: "Kit", price: "$37.99" },
      { value: "water", label: "Water", price: "$25" },
    ],
    resolve: (v) =>
      v === "water"
        ? { id: 998, name: "Reconstitution BA Water Only", price: "$25.00" }
        : { id: 999, name: "Reconstitution BA Water & syringes", price: "$37.99" },
  },
  12: {
    values: ["10mg", "30mg", "50mg"],
    options: [
      { value: "10mg", label: "10mg", price: "$105" },
      { value: "30mg", label: "30mg", price: "$290" },
      { value: "50mg", label: "50mg", price: "$395" },
    ],
    resolve: (v) =>
      v === "50mg"
        ? { id: 39, name: "Retatrutide 50mg", price: "$395.00" }
        : v === "30mg"
        ? { id: 13, name: "Retatrutide 30mg", price: "$290.00" }
        : { id: 12, name: "Retatrutide", price: "$105.00" },
  },
  14: {
    values: ["10mg", "50mg"],
    options: [
      { value: "10mg", label: "10mg", price: "$60" },
      { value: "50mg", label: "50mg", price: "$85" },
    ],
    resolve: (v) =>
      v === "50mg"
        ? { id: 46, name: "5-Amino-1MQ 50mg", price: "$85.00" }
        : { id: 14, name: "5-Amino-1MQ", price: "$60.00" },
  },
  11: {
    values: ["10mg", "40mg"],
    options: [
      { value: "10mg", label: "10mg", price: "$60" },
      { value: "40mg", label: "40mg", price: "$140" },
    ],
    resolve: (v) =>
      v === "40mg"
        ? { id: 37, name: "MOTS-C 40mg", price: "$140.00" }
        : { id: 11, name: "MOTS-C", price: "$60.00" },
  },
  15: {
    values: ["10mg", "30mg"],
    options: [
      { value: "10mg", label: "10mg", price: "$100" },
      { value: "30mg", label: "30mg", price: "$290" },
    ],
    resolve: (v) =>
      v === "30mg"
        ? { id: 38, name: "Tirzepatide 30mg", price: "$290.00" }
        : { id: 15, name: "Tirzepatide", price: "$100.00" },
  },
  22: {
    values: ["10mg", "50mg"],
    options: [
      { value: "10mg", label: "10mg", price: "$50" },
      { value: "50mg", label: "50mg", price: "$140" },
    ],
    resolve: (v) =>
      v === "50mg"
        ? { id: 44, name: "Epithalon 50mg", price: "$140.00" }
        : { id: 22, name: "Epithalon", price: "$50.00" },
  },
};

/** Variant child product ids that should be hidden from product listings */
export const VARIANT_CHILD_IDS = new Set<number>([13, 37, 38, 39, 44, 46, 998]);