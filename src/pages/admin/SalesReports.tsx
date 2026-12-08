import { useEffect, useState } from "react";
import { Loader2, Mail, RefreshCw } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string;

type Period = "week" | "month";
interface Report {
  period: Period;
  start: string;
  end: string;
  totals: {
    revenue: number; subtotal: number; shipping: number; tax: number;
    orders: number; aov: number; uniqueCustomers: number;
    checkouts?: number; checkoutTotal?: number;
  };
  daily: { date: string; revenue: number; orders: number }[];
  topProducts: { name: string; units: number; revenue: number }[];
  recentOrders: { order_number: string; status: string; total: number; created_at: string }[];
}

const money = (n: number) => `$${n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`;
const fmtDate = (s: string) => new Date(s).toLocaleDateString("en-US", { timeZone: "America/New_York" });

export default function SalesReports() {
  const [period, setPeriod] = useState<Period>("week");
  const [report, setReport] = useState<Report | null>(null);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [authorized, setAuthorized] = useState<boolean | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const { data: s } = await supabase.auth.getSession();
      if (!s.session) return setAuthorized(false);
      const { data: ok } = await supabase.rpc("has_role", {
        _user_id: s.session.user.id, _role: "admin",
      });
      setAuthorized(!!ok);
    })();
  }, []);

  const load = async (p: Period) => {
    setLoading(true); setErr(null); setMsg(null);
    try {
      const { data: s } = await supabase.auth.getSession();
      const token = s.session?.access_token;
      if (!token) throw new Error("Not signed in");
      const res = await fetch(`${SUPABASE_URL}/functions/v1/sales-report?action=data&period=${p}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error(`Request failed (${res.status})`);
      setReport(await res.json());
    } catch (e) {
      setErr((e as Error).message);
    } finally { setLoading(false); }
  };

  const sendNow = async () => {
    setSending(true); setErr(null); setMsg(null);
    try {
      const { data: s } = await supabase.auth.getSession();
      const token = s.session?.access_token;
      const res = await fetch(`${SUPABASE_URL}/functions/v1/sales-report?action=send&period=${period}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error || "Send failed");
      setMsg(`Sent to ${(body.sent_to || []).join(", ")}`);
    } catch (e) {
      setErr((e as Error).message);
    } finally { setSending(false); }
  };

  const sendDigestNow = async () => {
    setSending(true); setErr(null); setMsg(null);
    try {
      const { data: s } = await supabase.auth.getSession();
      const token = s.session?.access_token;
      const res = await fetch(`${SUPABASE_URL}/functions/v1/sales-report?action=send-digest&period=${period}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error || "Send failed");
      setMsg(`Digest sent to ${(body.sent_to || []).join(", ")}`);
    } catch (e) {
      setErr((e as Error).message);
    } finally { setSending(false); }
  };

  useEffect(() => { if (authorized) load(period); }, [period, authorized]);

  if (authorized === false) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <p className="rounded-md border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
          Admin access required.
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <div className="mx-auto max-w-5xl">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Sales Reports</h1>
            <p className="text-sm text-muted-foreground">
              Trailing {period === "week" ? "7 days" : "30 days"} — America/New_York
            </p>
          </div>
          <div className="flex gap-2">
            <div className="inline-flex rounded-md border border-border overflow-hidden">
              {(["week","month"] as Period[]).map(p => (
                <button key={p} onClick={() => setPeriod(p)}
                  className={`px-3 py-1.5 text-sm ${period===p?"bg-foreground text-background":"bg-transparent text-foreground"}`}>
                  {p === "week" ? "Weekly" : "Monthly"}
                </button>
              ))}
            </div>
            <button onClick={() => load(period)} disabled={loading}
              className="inline-flex items-center gap-2 rounded-md border border-border px-3 py-1.5 text-sm hover:bg-muted disabled:opacity-60">
              {loading ? <Loader2 size={14} className="animate-spin"/> : <RefreshCw size={14}/>} Refresh
            </button>
            <button onClick={sendNow} disabled={sending || !report}
              className="inline-flex items-center gap-2 rounded-md bg-foreground px-3 py-1.5 text-sm font-semibold text-background hover:opacity-90 disabled:opacity-60">
              {sending ? <Loader2 size={14} className="animate-spin"/> : <Mail size={14}/>} Email report
            </button>
            <button onClick={sendDigestNow} disabled={sending || !report}
              className="inline-flex items-center gap-2 rounded-md border border-border px-3 py-1.5 text-sm font-semibold text-foreground hover:bg-muted disabled:opacity-60">
              {sending ? <Loader2 size={14} className="animate-spin"/> : <Mail size={14}/>} Email orders digest
            </button>
          </div>
        </div>

        {err && <p className="mb-4 rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">{err}</p>}
        {msg && <p className="mb-4 rounded-md border border-green-500/40 bg-green-500/10 p-3 text-sm text-green-700">{msg}</p>}

        {report && (
          <>
            <div className="mb-6 rounded-lg bg-foreground text-background p-5 flex flex-wrap items-baseline gap-4">
              <div>
                <div className="text-xs uppercase tracking-wide opacity-70">
                  Total Orders This {period === "week" ? "Week" : "Month"}
                </div>
                <div className="mt-1 flex items-baseline gap-4 flex-wrap">
                  <span className="text-4xl font-extrabold">{report.totals.orders}</span>
                  <span className="text-2xl font-bold text-green-400">{money(report.totals.revenue)}</span>
                  <span className="text-sm opacity-70">AOV {money(report.totals.aov)} · {report.totals.uniqueCustomers} customers</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
              <Stat label="Revenue" value={money(report.totals.revenue)} />
              <Stat label="Orders" value={String(report.totals.orders)} />
              <Stat label="AOV" value={money(report.totals.aov)} />
              <Stat label="Customers" value={String(report.totals.uniqueCustomers)} />
              <Stat label="Subtotal" value={money(report.totals.subtotal)} />
              <Stat label="Shipping" value={money(report.totals.shipping)} />
              <Stat label="Tax" value={money(report.totals.tax)} />
              <Stat label="Checkouts Started" value={String(report.totals.checkouts ?? 0)} />
              <Stat label="Checkout Total" value={money(report.totals.checkoutTotal ?? 0)} />
              <Stat label="Range" value={`${fmtDate(report.start)} – ${fmtDate(report.end)}`} small />
            </div>

            <Section title="Top Products">
              <Table headers={["Product","Units","Revenue"]}
                rows={report.topProducts.map(p => [p.name, String(p.units), money(p.revenue)])} />
            </Section>

            <Section title="Daily Breakdown">
              <Table headers={["Date","Orders","Revenue"]}
                rows={report.daily.map(d => [fmtDate(d.date), String(d.orders), money(d.revenue)])} />
            </Section>

            <Section title="Recent Orders">
              <Table headers={["Order #","Status","Total","Date"]}
                rows={report.recentOrders.map(o => [
                  o.order_number, o.status, money(o.total),
                  new Date(o.created_at).toLocaleString("en-US", { timeZone: "America/New_York" }),
                ])} />
            </Section>
          </>
        )}
      </div>
    </div>
  );
}

function Stat({ label, value, small }: { label: string; value: string; small?: boolean }) {
  return (
    <div className="rounded-md border border-border bg-card p-3">
      <div className="text-xs uppercase tracking-wide text-muted-foreground">{label}</div>
      <div className={`mt-1 font-bold text-foreground ${small ? "text-sm" : "text-xl"}`}>{value}</div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mb-6">
      <h2 className="text-sm font-semibold text-foreground mb-2">{title}</h2>
      <div className="rounded-md border border-border overflow-hidden">{children}</div>
    </div>
  );
}

function Table({ headers, rows }: { headers: string[]; rows: string[][] }) {
  return (
    <table className="w-full text-sm">
      <thead className="bg-muted/50">
        <tr>{headers.map(h => <th key={h} className="text-left px-3 py-2 font-medium text-muted-foreground">{h}</th>)}</tr>
      </thead>
      <tbody>
        {rows.length === 0 ? (
          <tr><td colSpan={headers.length} className="px-3 py-4 text-center text-muted-foreground">No data</td></tr>
        ) : rows.map((r, i) => (
          <tr key={i} className="border-t border-border">
            {r.map((c, j) => <td key={j} className="px-3 py-2 text-foreground">{c}</td>)}
          </tr>
        ))}
      </tbody>
    </table>
  );
}