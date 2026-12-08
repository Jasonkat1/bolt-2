import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "sonner";
import { Copy, Plus, Trash2, Calendar as CalendarIcon, Mail } from "lucide-react";

type Contact = {
  id: string; name: string; email: string | null; website: string | null;
  domain: string | null; authority_score: number | null; category: string;
  tags: string[]; notes: string | null; created_at: string;
};
type Campaign = {
  id: string; name: string; description: string | null; goal: string | null;
  status: string; created_at: string;
};
type Template = {
  id: string; name: string; category: string; subject: string; body: string;
};
type Touchpoint = {
  id: string; contact_id: string; campaign_id: string | null; template_id: string | null;
  type: string; status: string; sent_at: string | null; response_at: string | null;
  next_follow_up_at: string | null; notes: string | null; created_at: string;
};

const CATEGORIES = ["blogger", "journalist", "forum", "podcast", "directory", "partner", "other"];
const CAMPAIGN_STATUS = ["active", "paused", "completed"];
const TOUCHPOINT_TYPES = ["initial_email", "follow_up_1", "follow_up_2", "reply", "call", "note"];
const TOUCHPOINT_STATUSES = ["queued", "sent", "replied", "bounced", "no_response", "won", "lost"];

const statusColor = (s: string) => {
  if (["won", "replied", "sent"].includes(s)) return "bg-emerald-500/15 text-emerald-500 border-emerald-500/30";
  if (["lost", "bounced"].includes(s)) return "bg-red-500/15 text-red-500 border-red-500/30";
  if (["queued"].includes(s)) return "bg-blue-500/15 text-blue-500 border-blue-500/30";
  return "bg-muted text-muted-foreground border-border";
};

export default function Outreach() {
  const { user, isLoading: authLoading } = useAuth();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [touchpoints, setTouchpoints] = useState<Touchpoint[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading || !user) return;
    (async () => {
      const { data } = await supabase.from("user_roles").select("role").eq("user_id", user.id);
      setIsAdmin(!!data?.some((r) => r.role === "admin"));
    })();
  }, [user, authLoading]);

  const refresh = async () => {
    setLoading(true);
    const [c, ca, t, tp] = await Promise.all([
      supabase.from("outreach_contacts").select("*").order("created_at", { ascending: false }),
      supabase.from("outreach_campaigns").select("*").order("created_at", { ascending: false }),
      supabase.from("outreach_templates").select("*").order("name"),
      supabase.from("outreach_touchpoints").select("*").order("created_at", { ascending: false }),
    ]);
    setContacts((c.data as Contact[]) || []);
    setCampaigns((ca.data as Campaign[]) || []);
    setTemplates((t.data as Template[]) || []);
    setTouchpoints((tp.data as Touchpoint[]) || []);
    setLoading(false);
  };

  useEffect(() => { if (isAdmin) refresh(); }, [isAdmin]);

  if (authLoading || isAdmin === null) {
    return <div className="min-h-screen bg-background p-10 text-muted-foreground">Loading…</div>;
  }
  if (!user) {
    return (
      <div className="min-h-screen bg-background p-10">
        <h1 className="text-2xl font-bold text-foreground mb-2">Outreach Tracker</h1>
        <p className="text-muted-foreground">Please sign in with an admin account to continue.</p>
      </div>
    );
  }
  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-background p-10">
        <h1 className="text-2xl font-bold text-foreground mb-2">Outreach Tracker</h1>
        <p className="text-muted-foreground mb-4">Your account is not an admin.</p>
        <p className="text-xs text-muted-foreground max-w-xl">
          Grant admin access by inserting a row into <code className="text-foreground">public.user_roles</code>{" "}
          with <code className="text-foreground">user_id = {user.id}</code> and <code className="text-foreground">role = 'admin'</code>.
        </p>
      </div>
    );
  }

  const overdue = touchpoints.filter(
    (t) => t.next_follow_up_at && new Date(t.next_follow_up_at) <= new Date() && !["replied", "won", "lost"].includes(t.status),
  );
  const contactById = (id: string) => contacts.find((c) => c.id === id);

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl p-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-foreground">Outreach Tracker</h1>
          <p className="text-sm text-muted-foreground">Contacts, campaigns, templates, and follow-ups for backlink outreach.</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          <Stat label="Contacts" value={contacts.length} />
          <Stat label="Active campaigns" value={campaigns.filter((c) => c.status === "active").length} />
          <Stat label="Awaiting reply" value={touchpoints.filter((t) => t.status === "sent").length} />
          <Stat label="Follow-ups overdue" value={overdue.length} tone={overdue.length > 0 ? "warn" : "default"} />
        </div>

        <Tabs defaultValue="dashboard" className="w-full">
          <TabsList>
            <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
            <TabsTrigger value="contacts">Contacts</TabsTrigger>
            <TabsTrigger value="campaigns">Campaigns</TabsTrigger>
            <TabsTrigger value="templates">Templates</TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard" className="mt-4">
            <DashboardTab overdue={overdue} contacts={contacts} touchpoints={touchpoints} onChange={refresh} />
          </TabsContent>
          <TabsContent value="contacts" className="mt-4">
            <ContactsTab contacts={contacts} touchpoints={touchpoints} campaigns={campaigns} templates={templates}
              contactById={contactById} onChange={refresh} loading={loading} />
          </TabsContent>
          <TabsContent value="campaigns" className="mt-4">
            <CampaignsTab campaigns={campaigns} touchpoints={touchpoints} onChange={refresh} />
          </TabsContent>
          <TabsContent value="templates" className="mt-4">
            <TemplatesTab templates={templates} contacts={contacts} onChange={refresh} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

function Stat({ label, value, tone = "default" }: { label: string; value: number; tone?: "default" | "warn" }) {
  return (
    <div className={`rounded-lg border p-4 ${tone === "warn" && value > 0 ? "border-red-500/40 bg-red-500/5" : "border-border bg-card"}`}>
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="text-2xl font-bold text-foreground">{value}</div>
    </div>
  );
}

/* ---------- Dashboard ---------- */
function DashboardTab({ overdue, contacts, touchpoints, onChange }: {
  overdue: Touchpoint[]; contacts: Contact[]; touchpoints: Touchpoint[]; onChange: () => void;
}) {
  const upcoming = touchpoints
    .filter((t) => t.next_follow_up_at && !["replied", "won", "lost"].includes(t.status))
    .sort((a, b) => (a.next_follow_up_at || "").localeCompare(b.next_follow_up_at || ""));

  const markStatus = async (id: string, status: string) => {
    await supabase.from("outreach_touchpoints").update({ status, response_at: ["replied", "won", "lost"].includes(status) ? new Date().toISOString() : null }).eq("id", id);
    toast.success("Updated");
    onChange();
  };

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-border bg-card p-4">
        <h2 className="font-semibold text-foreground mb-3">Follow-ups due</h2>
        {upcoming.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nothing scheduled — add follow-ups from the Contacts tab.</p>
        ) : (
          <div className="space-y-2">
            {upcoming.slice(0, 25).map((t) => {
              const c = contacts.find((x) => x.id === t.contact_id);
              const due = new Date(t.next_follow_up_at!);
              const isOverdue = due <= new Date();
              return (
                <div key={t.id} className="flex flex-wrap items-center gap-3 rounded-md border border-border p-3 bg-background">
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-foreground truncate">{c?.name || "Unknown"}</div>
                    <div className="text-xs text-muted-foreground truncate">{c?.email || c?.website}</div>
                  </div>
                  <Badge variant="outline" className={statusColor(t.status)}>{t.status}</Badge>
                  <div className={`text-xs ${isOverdue ? "text-red-500 font-semibold" : "text-muted-foreground"}`}>
                    {due.toLocaleDateString()} {isOverdue && "· overdue"}
                  </div>
                  <div className="flex gap-1">
                    <Button size="sm" variant="outline" onClick={() => markStatus(t.id, "replied")}>Replied</Button>
                    <Button size="sm" variant="outline" onClick={() => markStatus(t.id, "no_response")}>No reply</Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------- Contacts ---------- */
function ContactsTab({ contacts, touchpoints, campaigns, templates, onChange, loading }: {
  contacts: Contact[]; touchpoints: Touchpoint[]; campaigns: Campaign[]; templates: Template[];
  contactById: (id: string) => Contact | undefined; onChange: () => void; loading: boolean;
}) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<string>("all");
  const [selected, setSelected] = useState<Contact | null>(null);

  const filtered = useMemo(() => contacts.filter((c) => {
    const matchQ = !q || [c.name, c.email, c.website, c.domain].some((v) => v?.toLowerCase().includes(q.toLowerCase()));
    const matchC = cat === "all" || c.category === cat;
    return matchQ && matchC;
  }), [contacts, q, cat]);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2 items-center">
        <Input placeholder="Search name, email, domain…" value={q} onChange={(e) => setQ(e.target.value)} className="max-w-sm" />
        <Select value={cat} onValueChange={setCat}>
          <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All categories</SelectItem>
            {CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
          </SelectContent>
        </Select>
        <div className="flex-1" />
        <ContactDialog onSaved={onChange} />
      </div>

      <div className="rounded-lg border border-border overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Domain</TableHead>
              <TableHead>AS</TableHead>
              <TableHead>Last touch</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={6} className="text-muted-foreground">Loading…</TableCell></TableRow>
            ) : filtered.length === 0 ? (
              <TableRow><TableCell colSpan={6} className="text-muted-foreground">No contacts yet.</TableCell></TableRow>
            ) : filtered.map((c) => {
              const tp = touchpoints.filter((t) => t.contact_id === c.id)[0];
              return (
                <TableRow key={c.id} className="cursor-pointer" onClick={() => setSelected(c)}>
                  <TableCell className="font-medium text-foreground">
                    <div>{c.name}</div>
                    <div className="text-xs text-muted-foreground">{c.email}</div>
                  </TableCell>
                  <TableCell><Badge variant="outline">{c.category}</Badge></TableCell>
                  <TableCell className="text-muted-foreground">{c.domain || c.website}</TableCell>
                  <TableCell className="text-muted-foreground">{c.authority_score ?? "—"}</TableCell>
                  <TableCell>
                    {tp ? <Badge variant="outline" className={statusColor(tp.status)}>{tp.status}</Badge> : <span className="text-muted-foreground text-xs">none</span>}
                  </TableCell>
                  <TableCell onClick={(e) => e.stopPropagation()}>
                    <Button variant="ghost" size="icon" onClick={async () => {
                      if (!confirm(`Delete ${c.name}?`)) return;
                      await supabase.from("outreach_contacts").delete().eq("id", c.id);
                      onChange();
                    }}><Trash2 className="h-4 w-4" /></Button>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      {selected && (
        <ContactDetailDialog contact={selected} campaigns={campaigns} templates={templates}
          touchpoints={touchpoints.filter((t) => t.contact_id === selected.id)}
          onClose={() => setSelected(null)} onChange={() => { onChange(); }} />
      )}
    </div>
  );
}

function ContactDialog({ onSaved, contact }: { onSaved: () => void; contact?: Contact }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    name: contact?.name || "", email: contact?.email || "", website: contact?.website || "",
    domain: contact?.domain || "", authority_score: contact?.authority_score?.toString() || "",
    category: contact?.category || "blogger", tags: (contact?.tags || []).join(", "), notes: contact?.notes || "",
  });
  const save = async () => {
    if (!form.name.trim()) { toast.error("Name required"); return; }
    const payload = {
      name: form.name.trim(),
      email: form.email.trim() || null,
      website: form.website.trim() || null,
      domain: form.domain.trim() || null,
      authority_score: form.authority_score ? parseInt(form.authority_score) : null,
      category: form.category,
      tags: form.tags.split(",").map((s) => s.trim()).filter(Boolean),
      notes: form.notes.trim() || null,
    };
    const { error } = contact
      ? await supabase.from("outreach_contacts").update(payload).eq("id", contact.id)
      : await supabase.from("outreach_contacts").insert(payload);
    if (error) { toast.error(error.message); return; }
    toast.success("Saved");
    setOpen(false);
    onSaved();
  };
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm"><Plus className="h-4 w-4 mr-1" />{contact ? "Edit" : "Add contact"}</Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader><DialogTitle>{contact ? "Edit contact" : "New contact"}</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <Field label="Name *"><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Email"><Input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Field>
            <Field label="Category">
              <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
              </Select>
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Website"><Input value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} /></Field>
            <Field label="Domain"><Input value={form.domain} onChange={(e) => setForm({ ...form, domain: e.target.value })} /></Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Authority Score"><Input type="number" value={form.authority_score} onChange={(e) => setForm({ ...form, authority_score: e.target.value })} /></Field>
            <Field label="Tags (comma sep.)"><Input value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} /></Field>
          </div>
          <Field label="Notes"><Textarea rows={3} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></Field>
        </div>
        <DialogFooter><Button onClick={save}>Save</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function ContactDetailDialog({ contact, campaigns, templates, touchpoints, onClose, onChange }: {
  contact: Contact; campaigns: Campaign[]; templates: Template[]; touchpoints: Touchpoint[];
  onClose: () => void; onChange: () => void;
}) {
  const [tp, setTp] = useState({
    type: "initial_email", status: "sent", campaign_id: "", template_id: "",
    next_follow_up_at: "", notes: "",
  });
  const log = async () => {
    const { error } = await supabase.from("outreach_touchpoints").insert({
      contact_id: contact.id,
      type: tp.type, status: tp.status,
      campaign_id: tp.campaign_id && tp.campaign_id !== "none" ? tp.campaign_id : null,
      template_id: tp.template_id && tp.template_id !== "none" ? tp.template_id : null,
      sent_at: tp.status === "sent" ? new Date().toISOString() : null,
      next_follow_up_at: tp.next_follow_up_at ? new Date(tp.next_follow_up_at).toISOString() : null,
      notes: tp.notes || null,
    });
    if (error) { toast.error(error.message); return; }
    toast.success("Touchpoint logged");
    setTp({ type: "initial_email", status: "sent", campaign_id: "", template_id: "", next_follow_up_at: "", notes: "" });
    onChange();
  };
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{contact.name}</DialogTitle>
          <div className="text-sm text-muted-foreground">{contact.email} · {contact.website}</div>
        </DialogHeader>

        <div className="space-y-4">
          <div className="rounded-md border border-border p-3">
            <h3 className="font-semibold text-foreground mb-2 text-sm">Log touchpoint</h3>
            <div className="grid grid-cols-2 gap-2">
              <Select value={tp.type} onValueChange={(v) => setTp({ ...tp, type: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{TOUCHPOINT_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
              </Select>
              <Select value={tp.status} onValueChange={(v) => setTp({ ...tp, status: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{TOUCHPOINT_STATUSES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
              </Select>
              <Select value={tp.campaign_id} onValueChange={(v) => setTp({ ...tp, campaign_id: v })}>
                <SelectTrigger><SelectValue placeholder="Campaign (optional)" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">— none —</SelectItem>
                  {campaigns.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select value={tp.template_id} onValueChange={(v) => setTp({ ...tp, template_id: v })}>
                <SelectTrigger><SelectValue placeholder="Template (optional)" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">— none —</SelectItem>
                  {templates.map((t) => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}
                </SelectContent>
              </Select>
              <div className="col-span-2">
                <Label className="text-xs">Follow up on</Label>
                <Input type="date" value={tp.next_follow_up_at} onChange={(e) => setTp({ ...tp, next_follow_up_at: e.target.value })} />
              </div>
              <Textarea className="col-span-2" placeholder="Notes" rows={2} value={tp.notes} onChange={(e) => setTp({ ...tp, notes: e.target.value })} />
            </div>
            <Button size="sm" className="mt-2" onClick={log}>Log</Button>
          </div>

          <div>
            <h3 className="font-semibold text-foreground mb-2 text-sm">Timeline</h3>
            {touchpoints.length === 0 ? (
              <p className="text-sm text-muted-foreground">No touchpoints yet.</p>
            ) : (
              <div className="space-y-2">
                {touchpoints.map((t) => (
                  <div key={t.id} className="rounded-md border border-border p-2 text-sm">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">{t.type}</Badge>
                      <Badge variant="outline" className={statusColor(t.status)}>{t.status}</Badge>
                      <div className="text-xs text-muted-foreground ml-auto">{new Date(t.created_at).toLocaleDateString()}</div>
                    </div>
                    {t.notes && <p className="text-muted-foreground mt-1 text-xs">{t.notes}</p>}
                    {t.next_follow_up_at && (
                      <p className="text-xs text-foreground mt-1"><CalendarIcon className="inline h-3 w-3 mr-1" />
                        Follow up: {new Date(t.next_follow_up_at).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div><Label className="text-xs mb-1 block">{label}</Label>{children}</div>;
}

/* ---------- Campaigns ---------- */
function CampaignsTab({ campaigns, touchpoints, onChange }: {
  campaigns: Campaign[]; touchpoints: Touchpoint[]; onChange: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", description: "", goal: "", status: "active" });

  const save = async () => {
    if (!form.name.trim()) { toast.error("Name required"); return; }
    const { error } = await supabase.from("outreach_campaigns").insert({
      name: form.name.trim(), description: form.description.trim() || null,
      goal: form.goal.trim() || null, status: form.status,
    });
    if (error) { toast.error(error.message); return; }
    toast.success("Saved"); setOpen(false); setForm({ name: "", description: "", goal: "", status: "active" }); onChange();
  };

  return (
    <div className="space-y-3">
      <div className="flex justify-end">
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button size="sm"><Plus className="h-4 w-4 mr-1" />New campaign</Button></DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader><DialogTitle>New campaign</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <Field label="Name *"><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
              <Field label="Goal"><Input value={form.goal} onChange={(e) => setForm({ ...form, goal: e.target.value })} placeholder="e.g. 10 replies, 3 guest posts" /></Field>
              <Field label="Description"><Textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></Field>
              <Field label="Status">
                <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{CAMPAIGN_STATUS.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                </Select>
              </Field>
            </div>
            <DialogFooter><Button onClick={save}>Save</Button></DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {campaigns.length === 0 ? (
        <p className="text-sm text-muted-foreground">No campaigns yet. Create one to group your outreach efforts.</p>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {campaigns.map((c) => {
            const tps = touchpoints.filter((t) => t.campaign_id === c.id);
            const replies = tps.filter((t) => ["replied", "won"].includes(t.status)).length;
            const wins = tps.filter((t) => t.status === "won").length;
            return (
              <div key={c.id} className="rounded-lg border border-border p-4 bg-card">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-foreground">{c.name}</h3>
                    {c.goal && <p className="text-xs text-muted-foreground">Goal: {c.goal}</p>}
                  </div>
                  <Badge variant="outline" className={statusColor(c.status)}>{c.status}</Badge>
                </div>
                {c.description && <p className="text-sm text-muted-foreground mt-2">{c.description}</p>}
                <div className="flex gap-4 mt-3 text-xs text-muted-foreground">
                  <div><span className="text-foreground font-semibold">{tps.length}</span> touches</div>
                  <div><span className="text-foreground font-semibold">{replies}</span> replies</div>
                  <div><span className="text-foreground font-semibold">{wins}</span> wins</div>
                </div>
                <div className="mt-3 flex justify-end gap-2">
                  <Select value={c.status} onValueChange={async (v) => {
                    await supabase.from("outreach_campaigns").update({ status: v }).eq("id", c.id);
                    onChange();
                  }}>
                    <SelectTrigger className="h-8 w-32 text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent>{CAMPAIGN_STATUS.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                  </Select>
                  <Button size="sm" variant="ghost" onClick={async () => {
                    if (!confirm(`Delete campaign ${c.name}?`)) return;
                    await supabase.from("outreach_campaigns").delete().eq("id", c.id);
                    onChange();
                  }}><Trash2 className="h-4 w-4" /></Button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ---------- Templates ---------- */
function TemplatesTab({ templates, contacts, onChange }: {
  templates: Template[]; contacts: Contact[]; onChange: () => void;
}) {
  const [selected, setSelected] = useState<Template | null>(templates[0] || null);
  const [contactId, setContactId] = useState<string>("");
  const [yourName, setYourName] = useState(() => localStorage.getItem("outreach_your_name") || "");

  useEffect(() => { if (!selected && templates[0]) setSelected(templates[0]); }, [templates, selected]);
  useEffect(() => { localStorage.setItem("outreach_your_name", yourName); }, [yourName]);

  const filled = useMemo(() => {
    if (!selected) return { subject: "", body: "" };
    const c = contacts.find((x) => x.id === contactId);
    const vars: Record<string, string> = {
      contact_name: c?.name || "{{contact_name}}",
      site_name: c?.domain || c?.website || "{{site_name}}",
      your_name: yourName || "{{your_name}}",
    };
    const fill = (s: string) => s.replace(/\{\{(\w+)\}\}/g, (_, k) => vars[k] ?? `{{${k}}}`);
    return { subject: fill(selected.subject), body: fill(selected.body) };
  }, [selected, contactId, yourName, contacts]);

  const copy = (text: string) => { navigator.clipboard.writeText(text); toast.success("Copied"); };

  return (
    <div className="grid md:grid-cols-[280px_1fr] gap-4">
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-foreground text-sm">Templates</h3>
          <TemplateDialog onSaved={onChange} />
        </div>
        <div className="space-y-1">
          {templates.map((t) => (
            <button key={t.id} onClick={() => setSelected(t)}
              className={`w-full text-left rounded-md border p-2 text-sm ${selected?.id === t.id ? "border-primary bg-primary/5" : "border-border bg-card"}`}>
              <div className="font-medium text-foreground">{t.name}</div>
              <div className="text-xs text-muted-foreground">{t.category}</div>
            </button>
          ))}
        </div>
      </div>

      {selected ? (
        <div className="rounded-lg border border-border p-4 bg-card space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Fill from contact">
              <Select value={contactId} onValueChange={setContactId}>
                <SelectTrigger><SelectValue placeholder="(no contact)" /></SelectTrigger>
                <SelectContent>
                  {contacts.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Your name"><Input value={yourName} onChange={(e) => setYourName(e.target.value)} /></Field>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <Label className="text-xs">Subject</Label>
              <Button size="sm" variant="ghost" onClick={() => copy(filled.subject)}><Copy className="h-3 w-3 mr-1" />Copy</Button>
            </div>
            <Input readOnly value={filled.subject} />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <Label className="text-xs">Body</Label>
              <div className="flex gap-1">
                <Button size="sm" variant="ghost" onClick={() => copy(filled.body)}><Copy className="h-3 w-3 mr-1" />Copy</Button>
                {contacts.find((c) => c.id === contactId)?.email && (
                  <Button size="sm" variant="ghost" asChild>
                    <a href={`mailto:${contacts.find((c) => c.id === contactId)?.email}?subject=${encodeURIComponent(filled.subject)}&body=${encodeURIComponent(filled.body)}`}>
                      <Mail className="h-3 w-3 mr-1" />Open in email
                    </a>
                  </Button>
                )}
              </div>
            </div>
            <Textarea readOnly rows={16} value={filled.body} className="font-mono text-xs" />
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-border">
            <TemplateDialog template={selected} onSaved={onChange} />
            <Button size="sm" variant="ghost" onClick={async () => {
              if (!confirm(`Delete template ${selected.name}?`)) return;
              await supabase.from("outreach_templates").delete().eq("id", selected.id);
              setSelected(null);
              onChange();
            }}><Trash2 className="h-4 w-4" /></Button>
          </div>
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">Select a template.</p>
      )}
    </div>
  );
}

function TemplateDialog({ onSaved, template }: { onSaved: () => void; template?: Template }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    name: template?.name || "", category: template?.category || "blogger",
    subject: template?.subject || "", body: template?.body || "",
  });
  const save = async () => {
    if (!form.name.trim() || !form.subject.trim() || !form.body.trim()) { toast.error("Name, subject, body required"); return; }
    const { error } = template
      ? await supabase.from("outreach_templates").update(form).eq("id", template.id)
      : await supabase.from("outreach_templates").insert(form);
    if (error) { toast.error(error.message); return; }
    toast.success("Saved"); setOpen(false); onSaved();
  };
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant={template ? "outline" : "default"}>
          <Plus className="h-3 w-3 mr-1" />{template ? "Edit" : "New"}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader><DialogTitle>{template ? "Edit template" : "New template"}</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Name *"><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
            <Field label="Category">
              <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
              </Select>
            </Field>
          </div>
          <Field label="Subject *"><Input value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} /></Field>
          <Field label="Body * (use {{contact_name}}, {{site_name}}, {{your_name}})">
            <Textarea rows={14} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} className="font-mono text-xs" />
          </Field>
        </div>
        <DialogFooter><Button onClick={save}>Save</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}