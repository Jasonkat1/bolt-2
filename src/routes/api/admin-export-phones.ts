import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";

function csvEscape(v: unknown): string {
  if (v === null || v === undefined) return "";
  let s = String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

/**
 * Admin-only CSV export of checkout phone numbers.
 * Migrated from the Supabase edge function `admin-export-phones`.
 * Verifies the caller's session token, then requires the `admin` role via
 * the security-definer `has_role` RPC before touching any data.
 */
export const Route = createFileRoute("/api/admin-export-phones")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const authHeader = request.headers.get("Authorization");
        if (!authHeader?.startsWith("Bearer ")) {
          return Response.json({ error: "Unauthorized" }, { status: 401 });
        }
        const token = authHeader.slice("Bearer ".length);

        const { supabaseAdmin } = await import(
          "@/integrations/supabase/client.server"
        );

        const { data: userData, error: userError } =
          await supabaseAdmin.auth.getUser(token);
        if (userError || !userData?.user?.id) {
          return Response.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { data: isAdmin, error: roleError } = await supabaseAdmin.rpc(
          "has_role",
          { _user_id: userData.user.id, _role: "admin" },
        );
        if (roleError || !isAdmin) {
          return Response.json({ error: "Forbidden" }, { status: 403 });
        }

        const { data, error } = await supabaseAdmin
          .from("checkout_customers")
          .select("first_name,last_name,email,phone,created_at")
          .not("phone", "is", null)
          .neq("phone", "")
          .order("created_at", { ascending: false });

        if (error) {
          return Response.json({ error: error.message }, { status: 500 });
        }

        // Deduplicate by normalized phone digits, keep most recent entry.
        const seen = new Set<string>();
        const rows: string[][] = [["Name", "Email", "Phone", "Last Checkout (UTC)"]];
        for (const r of data ?? []) {
          const digits = String(r.phone ?? "").replace(/\D/g, "");
          if (!digits || seen.has(digits)) continue;
          seen.add(digits);
          const name = `${r.first_name ?? ""} ${r.last_name ?? ""}`.trim();
          rows.push([name, r.email ?? "", r.phone ?? "", r.created_at ?? ""]);
        }

        const csv = rows.map((r) => r.map(csvEscape).join(",")).join("\r\n");
        const filename = `checkout-phone-numbers-${new Date().toISOString().slice(0, 10)}.csv`;

        return new Response(csv, {
          status: 200,
          headers: {
            "Content-Type": "text/csv; charset=utf-8",
            "Content-Disposition": `attachment; filename="${filename}"`,
            "Cache-Control": "no-store",
          },
        });
      },
    },
  },
});
