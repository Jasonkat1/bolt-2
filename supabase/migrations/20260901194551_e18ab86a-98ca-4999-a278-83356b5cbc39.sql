INSERT INTO public.internal_config (key, value)
VALUES ('email_report_cron_secret', encode(gen_random_bytes(24), 'hex'))
ON CONFLICT (key) DO NOTHING;

SELECT cron.schedule(
  'daily-non-checkout-email-report',
  '0 12 * * *',
  $$
  SELECT net.http_post(
    url := 'https://judoxnttysfrdhiqoups.supabase.co/functions/v1/email-activity-report',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-cron-secret', (SELECT value FROM public.internal_config WHERE key = 'email_report_cron_secret')
    ),
    body := '{}'::jsonb
  );
  $$
);