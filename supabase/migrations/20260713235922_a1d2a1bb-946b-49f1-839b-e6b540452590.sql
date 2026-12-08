
-- Roles infrastructure
DO $$ BEGIN
  CREATE TYPE public.app_role AS ENUM ('admin', 'moderator', 'user');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE TABLE IF NOT EXISTS public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own roles" ON public.user_roles;
CREATE POLICY "Users can view own roles" ON public.user_roles
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;

-- Outreach: contacts
CREATE TABLE public.outreach_contacts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT,
  website TEXT,
  domain TEXT,
  authority_score INTEGER,
  category TEXT NOT NULL DEFAULT 'other',
  tags TEXT[] NOT NULL DEFAULT '{}',
  notes TEXT,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.outreach_contacts TO authenticated;
GRANT ALL ON public.outreach_contacts TO service_role;
ALTER TABLE public.outreach_contacts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage contacts" ON public.outreach_contacts FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Outreach: campaigns
CREATE TABLE public.outreach_campaigns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  goal TEXT,
  status TEXT NOT NULL DEFAULT 'active',
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.outreach_campaigns TO authenticated;
GRANT ALL ON public.outreach_campaigns TO service_role;
ALTER TABLE public.outreach_campaigns ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage campaigns" ON public.outreach_campaigns FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Outreach: templates
CREATE TABLE public.outreach_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'other',
  subject TEXT NOT NULL,
  body TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.outreach_templates TO authenticated;
GRANT ALL ON public.outreach_templates TO service_role;
ALTER TABLE public.outreach_templates ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage templates" ON public.outreach_templates FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Outreach: touchpoints
CREATE TABLE public.outreach_touchpoints (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  contact_id UUID NOT NULL REFERENCES public.outreach_contacts(id) ON DELETE CASCADE,
  campaign_id UUID REFERENCES public.outreach_campaigns(id) ON DELETE SET NULL,
  template_id UUID REFERENCES public.outreach_templates(id) ON DELETE SET NULL,
  type TEXT NOT NULL DEFAULT 'note',
  status TEXT NOT NULL DEFAULT 'sent',
  sent_at TIMESTAMPTZ,
  response_at TIMESTAMPTZ,
  next_follow_up_at TIMESTAMPTZ,
  notes TEXT,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.outreach_touchpoints TO authenticated;
GRANT ALL ON public.outreach_touchpoints TO service_role;
ALTER TABLE public.outreach_touchpoints ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage touchpoints" ON public.outreach_touchpoints FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE INDEX ON public.outreach_touchpoints (contact_id);
CREATE INDEX ON public.outreach_touchpoints (next_follow_up_at) WHERE next_follow_up_at IS NOT NULL;

-- updated_at triggers (reuse existing update_updated_at_column())
CREATE TRIGGER trg_outreach_contacts_updated BEFORE UPDATE ON public.outreach_contacts
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER trg_outreach_campaigns_updated BEFORE UPDATE ON public.outreach_campaigns
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER trg_outreach_templates_updated BEFORE UPDATE ON public.outreach_templates
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER trg_outreach_touchpoints_updated BEFORE UPDATE ON public.outreach_touchpoints
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Seed starter templates
INSERT INTO public.outreach_templates (name, category, subject, body) VALUES
('HARO / Journalist Pitch', 'journalist',
 'Expert source: {{topic}} — Amino Fuel Labs',
 'Hi {{contact_name}},

Responding to your query on {{topic}}. I run Amino Fuel Labs, a US-based research peptide supplier, and can offer expert commentary on peptide chemistry, purity testing, and research use.

Quick credentials: every batch is third-party tested (COAs published at aminofuellabs.com/lab-reports), and we work with independent research groups across the country.

Happy to provide a full quote, data, or a photo. Deadline noted.

— {{your_name}}
Amino Fuel Labs
https://aminofuellabs.com'),

('Guest Post Pitch', 'blogger',
 'Guest post idea for {{site_name}}: {{topic}}',
 'Hi {{contact_name}},

Long-time reader of {{site_name}} — the {{recent_post}} piece really landed for me.

I''d love to contribute a guest post. A few angles that would fit your audience:

1. {{topic_1}}
2. {{topic_2}}
3. {{topic_3}}

Background: I run Amino Fuel Labs (aminofuellabs.com). All original research, no AI, no affiliate stuffing — just a solid piece for your readers. Happy to include one contextual link back if that works.

Would any of these be a fit?

— {{your_name}}'),

('Podcast Guest Pitch', 'podcast',
 'Guest idea for {{site_name}}: peptides & recovery science',
 'Hi {{contact_name}},

I''ve been listening to {{site_name}} for a while — the {{recent_episode}} episode was excellent.

I''d love to come on as a guest. I run Amino Fuel Labs and spend most of my week deep in peptide chemistry, purity testing, and research protocols (BPC-157, TB-500, GHK-Cu, retatrutide, etc.). Your audience would probably like:

- What actually makes a "research grade" peptide — and how to spot the fakes
- The real state of peptide research in 2026
- Where recovery / longevity science is actually heading

I can bring data, third-party COAs, and clear non-hyped talking points.

Would a 45-min conversation work?

— {{your_name}}
Amino Fuel Labs · aminofuellabs.com'),

('Forum / Community Intro', 'forum',
 'Intro from Amino Fuel Labs',
 'Hey {{contact_name}},

I run Amino Fuel Labs and wanted to introduce myself before I start posting in {{site_name}}. I''m not here to spam — I want to be a useful, credible voice on peptides and research chemistry.

If it''s allowed, I''d like to:

- Answer technical questions in threads where I can add value
- Share third-party COAs when purity comes up
- Add a link in my signature/profile per your rules

If you have community guidelines for vendors/reps, please point me at them and I''ll follow them exactly.

Thanks,
{{your_name}}
Amino Fuel Labs · aminofuellabs.com');
