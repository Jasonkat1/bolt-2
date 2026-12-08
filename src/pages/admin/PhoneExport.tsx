import { useEffect, useState } from "react";
import { Download, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

export default function PhoneExport() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastCount, setLastCount] = useState<number | null>(null);
  const [authorized, setAuthorized] = useState<boolean | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data: sessionData } = await supabase.auth.getSession();
      if (!sessionData.session) {
        if (!cancelled) setAuthorized(false);
        return;
      }
      const { data: isAdmin } = await supabase.rpc("has_role", {
        _user_id: sessionData.session.user.id,
        _role: "admin",
      });
      if (!cancelled) setAuthorized(!!isAdmin);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const download = async () => {
    setError(null);
    setLoading(true);
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const accessToken = sessionData.session?.access_token;
      if (!accessToken) {
        setError("You must be signed in as an admin.");
        return;
      }
      const res = await fetch(
        "/api/admin-export-phones",
        { method: "GET", headers: { Authorization: `Bearer ${accessToken}` } },
      );
      if (!res.ok) {
        const msg =
          res.status === 401
            ? "Not signed in."
            : res.status === 403
              ? "Your account is not an admin."
              : `Request failed (${res.status}).`;
        setError(msg);
        return;
      }
      const csv = await res.text();
      setLastCount(Math.max(0, csv.split(/\r?\n/).filter(Boolean).length - 1));

      const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `checkout-phone-numbers-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (e) {
      setError((e as Error).message || "Download failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background py-10 px-4">
      <div className="mx-auto max-w-xl">
        <h1 className="mb-2 text-2xl font-bold text-foreground">
          Checkout Phone Export
        </h1>
        <p className="mb-6 text-sm text-muted-foreground">
          Download a deduplicated CSV of every phone number captured during checkout,
          including name, email, and most recent checkout timestamp.
        </p>

        {authorized === false && (
          <p className="mb-4 rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
            You must be signed in with an admin account to export phone numbers.
          </p>
        )}

        <button
          onClick={download}
          disabled={loading || authorized !== true}
          className="mt-4 inline-flex items-center gap-2 rounded-md bg-foreground px-4 py-2 text-sm font-semibold text-background hover:opacity-90 disabled:opacity-60"
        >
          {loading ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
          {loading ? "Preparing…" : "Download CSV"}
        </button>

        {error && (
          <p className="mt-4 text-sm text-destructive">{error}</p>
        )}
        {lastCount !== null && !error && (
          <p className="mt-4 text-sm text-muted-foreground">
            Exported {lastCount} unique phone number{lastCount === 1 ? "" : "s"}.
          </p>
        )}

        <p className="mt-8 text-xs text-muted-foreground">
          Access requires an authenticated account with the admin role.
        </p>
      </div>
    </div>
  );
}