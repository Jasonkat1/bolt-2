import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";

type Row = {
  cart_id: string; items: { name: string; price: number; quantity: number }[];
  item_count: number; cart_value: number; email: string | null;
  reached_checkout: boolean; converted_at: string | null; created_at: string; updated_at: string;
};

const money = (n: number) => `$${Number(n).toFixed(2)}`;
const fmt = (s: string) => new Date(s).toLocaleString("en-US", { timeZone: "America/New_York", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });

// Week = Monday 00:00 to Sunday 23:59 (browser local time, owner is in Eastern).
function weekRange(offset: number) {
  const now = new Date();
  const day = (now.getDay() + 6) % 7;
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - day + offset * 7);
  const end = new Date(start); end.setDate(start.getDate() + 7);
  return { start, end };
}

export default function AbandonedCarts() {
  const [authorized, setAuthorized] = useState<boolean | null>(null);
  const [offset, setOffset] = useState(0);
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(false);
  const { start, end } = weekRange(offset);

  useEffect(() => {
    (async () => {
      const { data: s } = await supabase.auth.getSession();
      if (!s.session) return setAuthorized(false);
      const { data: ok } = await supabase.rpc("has_role", { _user_id: s.session.user.id, _role: "admin" });
      setAuthorized(!!ok);
    })();
  }, []);

  useEffect(() => {
    if (!authorized) return;
    setLoading(true);
    supabase.from("abandoned_carts").select("*")
      .gte("created_at", start.toISOString()).lt("created_at", end.toISOString())
      .order("updated_at", { ascending: false })
      .then(({ data }) => { setRows((data ?? []) as unknown as Row[]); setLoading(false); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authorized, offset]);

  const stats = useMemo(() => {
    const started = rows.filter(r => r.item_count > 0 || r.converted_at);
    const done = started.filter(r => r.converted_at);
    const open = started.filter(r => !r.converted_at && r.item_count > 0);
    const products = new Map<string, { units: number; value: number }>();
    for (const r of open) for (const i of r.items) {
      const p = products.get(i.name) ?? { units: 0, value: 0 };
      p.units += i.quantity; p.value += i.price * i.quantity; products.set(i.name, p);
    }
    return {
      started: started.length, done: done.length, open,
      atCheckout: open.filter(r => r.reached_checkout).length,
      withEmail: open.filter(r => r.email).length,
      units: open.reduce((s, r) => s + r.item_count, 0),
      value: open.reduce((s, r) => s + Number(r.cart_value), 0),
      products: [...products.entries()].sort((a, b) => b[1].units - a[1].units),
    };
  }, [rows]);

  if (authorized === null) return <div className="p-8 text-muted-foreground">Loading…</div>;
  if (!authorized) return <div className="p-8">Admins only.</div>;

  const last = new Date(end); last.setDate(end.getDate() - 1);
  return (
    <div className="container mx-auto max-w-5xl px-4 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Unfinished Carts — Weekly Report</h1>
          <p className="text-sm text-muted-foreground">{start.toLocaleDateString()} – {last.toLocaleDateString()}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => setOffset(o => o - 1)}>← Previous week</Button>
          <Button variant="outline" size="sm" disabled={offset === 0} onClick={() => setOffset(o => o + 1)}>Next week →</Button>
        </div>
      </div>

      {loading ? <p className="text-muted-foreground">Loading…</p> : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              ["Carts started", stats.started],
              ["Completed", stats.done],
              ["Not finished", stats.open.length],
              ["Items left behind", stats.units],
              ["Value left behind", money(stats.value)],
              ["Reached checkout", stats.atCheckout],
              ["Left an email", stats.withEmail],
              ["Completion rate", stats.started ? `${Math.round((stats.done / stats.started) * 100)}%` : "—"],
            ].map(([label, v]) => (
              <div key={label as string} className="rounded-lg border border-border bg-card p-4">
                <div className="text-xs text-muted-foreground">{label}</div>
                <div className="text-xl font-semibold text-foreground">{v}</div>
              </div>
            ))}
          </div>

          <section>
            <h2 className="mb-2 font-semibold text-foreground">Products left in carts</h2>
            <div className="rounded-lg border border-border divide-y divide-border">
              {stats.products.length === 0 && <p className="p-3 text-sm text-muted-foreground">None this week.</p>}
              {stats.products.map(([name, p]) => (
                <div key={name} className="flex justify-between p-3 text-sm">
                  <span className="text-foreground">{name}</span>
                  <span className="text-muted-foreground">{p.units} units · {money(p.value)}</span>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="mb-2 font-semibold text-foreground">Unfinished carts</h2>
            <div className="rounded-lg border border-border divide-y divide-border">
              {stats.open.length === 0 && <p className="p-3 text-sm text-muted-foreground">None this week.</p>}
              {stats.open.map(r => (
                <div key={r.cart_id} className="p-3 text-sm space-y-1">
                  <div className="flex flex-wrap justify-between gap-2">
                    <span className="font-medium text-foreground">{r.email ?? "No email given"}</span>
                    <span className="text-muted-foreground">{fmt(r.updated_at)} · {money(r.cart_value)}{r.reached_checkout ? " · reached checkout" : ""}</span>
                  </div>
                  <div className="text-muted-foreground">{r.items.map(i => `${i.quantity}× ${i.name}`).join(", ")}</div>
                </div>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
