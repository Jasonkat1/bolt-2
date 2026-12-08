import { useMemo, useState } from "react";
import { Copy, Check } from "lucide-react";

export default function ShippingLabelPreview() {
  const [firstName, setFirstName] = useState("Jane");
  const [lastName, setLastName] = useState("Doe");
  const [address, setAddress] = useState("123 Research Way");
  const [city, setCity] = useState("Brooklyn");
  const [state, setState] = useState("NY");
  const [zip, setZip] = useState("11201");
  const [phone, setPhone] = useState("555-123-4567");
  const [copied, setCopied] = useState(false);

  const label = useMemo(() => {
    const lines = [
      `${firstName} ${lastName}`.trim(),
      address,
      `${city}, ${state} ${zip}`.trim(),
    ];
    if (phone) lines.push(phone);
    return lines.filter(Boolean).join("\n");
  }, [firstName, lastName, address, city, state, zip, phone]);

  const onCopy = async () => {
    await navigator.clipboard.writeText(label);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const inputCls =
    "w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-hidden focus:ring-2 focus:ring-primary";

  return (
    <div className="min-h-screen bg-background py-10 px-4">
      <div className="mx-auto max-w-3xl">
        <h1 className="mb-2 text-2xl font-bold text-foreground">
          Shipping Label Preview
        </h1>
        <p className="mb-6 text-sm text-muted-foreground">
          Mirrors the exact copy/paste block included in the admin order
          confirmation email sent to info@aminofuellabs.com.
        </p>

        <div className="grid gap-3 sm:grid-cols-2 mb-6">
          <input className={inputCls} placeholder="First name" value={firstName} onChange={(e) => setFirstName(e.target.value)} />
          <input className={inputCls} placeholder="Last name" value={lastName} onChange={(e) => setLastName(e.target.value)} />
          <input className={`${inputCls} sm:col-span-2`} placeholder="Address" value={address} onChange={(e) => setAddress(e.target.value)} />
          <input className={inputCls} placeholder="City" value={city} onChange={(e) => setCity(e.target.value)} />
          <div className="grid grid-cols-2 gap-3">
            <input className={inputCls} placeholder="State" value={state} onChange={(e) => setState(e.target.value)} />
            <input className={inputCls} placeholder="ZIP" value={zip} onChange={(e) => setZip(e.target.value)} />
          </div>
          <input className={`${inputCls} sm:col-span-2`} placeholder="Phone (optional)" value={phone} onChange={(e) => setPhone(e.target.value)} />
        </div>

        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-foreground">
            Label (copy & paste)
          </h2>
          <button
            onClick={onCopy}
            className="inline-flex items-center gap-2 rounded-md bg-foreground px-3 py-1.5 text-xs font-semibold text-background hover:opacity-90"
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
            {copied ? "Copied" : "Copy"}
          </button>
        </div>
        <pre
          className="whitespace-pre-wrap break-words rounded-lg border border-foreground bg-card p-4 font-mono text-[15px] leading-relaxed text-foreground select-all"
        >
          {label}
        </pre>

        <p className="mt-4 text-xs text-muted-foreground">
          Tip: triple-click the box to select the full address.
        </p>
      </div>
    </div>
  );
}