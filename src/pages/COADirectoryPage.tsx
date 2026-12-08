import { useMemo, useState } from "react";
import { Link } from "@/lib/router-compat";
import { products } from "@/data/products";
import { getLotPurity } from "@/data/lotPurity";
import { FileCheck, Search } from "lucide-react";

/**
 * /coa — searchable product-and-lot directory.
 *
 * The full list is rendered on the server; the search box only filters the
 * already-rendered rows (progressive enhancement). No product is selected by
 * default, so the route never falls through to the first certificate.
 */
export const COADirectoryPage = () => {
  const [query, setQuery] = useState("");

  const rows = useMemo(
    () =>
      products.map((product) => {
        const purity = getLotPurity(product.id, product.purity);
        return {
          id: product.id,
          name: product.displayName || product.name,
          lot: product.batchNumber,
          testDate: product.testDate,
          purity,
        };
      }),
    [],
  );

  const term = query.trim().toLowerCase();
  const visible = term
    ? rows.filter(
        (row) =>
          row.name.toLowerCase().includes(term) ||
          (row.lot || "").toLowerCase().includes(term),
      )
    : rows;

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-10">
        <h1 className="font-display text-3xl md:text-4xl text-foreground mb-3">
          Certificates of Analysis — Product &amp; Lot Directory
        </h1>
        <p className="text-muted-foreground max-w-3xl mb-8">
          Every product below links to the certificate record for its current
          shipping lot. Measured results shown on a certificate come from that
          lot&apos;s report; where a value is not reported it is shown as
          unavailable rather than assumed. Laboratory research use only.
        </p>

        <label className="relative block max-w-md mb-8">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <span className="sr-only">Search certificates by product or lot</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by product or lot number"
            className="w-full rounded-lg border border-border bg-card pl-9 pr-3 py-2 text-sm text-foreground placeholder:text-muted-foreground"
          />
        </label>

        <ul className="grid gap-3 md:grid-cols-2">
          {visible.map((row) => (
            <li key={row.id}>
              <Link
                to={`/coa/${row.id}`}
                className="flex items-start gap-3 rounded-xl border border-border bg-card p-4 hover:border-primary transition-colors"
              >
                <FileCheck className="w-5 h-5 text-neon-cyan shrink-0 mt-0.5" />
                <span className="min-w-0">
                  <span className="block font-semibold text-foreground">
                    {row.name}
                  </span>
                  <span className="block text-xs text-muted-foreground font-mono truncate">
                    Lot {row.lot || "not recorded"}
                    {row.testDate ? ` · ${row.testDate}` : ""}
                  </span>
                  <span className="block text-xs text-muted-foreground mt-1">
                    {row.purity.status === "verified"
                      ? `HPLC purity ${row.purity.catalogPurity}`
                      : row.purity.status === "conflicted"
                        ? "Purity value under verification — see certificate"
                        : "No analytical purity reported"}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>

        {visible.length === 0 && (
          <p className="text-muted-foreground mt-6">
            No certificate matches “{query}”.
          </p>
        )}
      </div>
    </div>
  );
};

export default COADirectoryPage;
