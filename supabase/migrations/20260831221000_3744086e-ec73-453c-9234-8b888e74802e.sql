select cron.unschedule('abandoned-checkout-recovery-hourly') where exists (select 1 from cron.job where jobname='abandoned-checkout-recovery-hourly');

select cron.schedule(
  'abandoned-checkout-recovery-hourly',
  '20 * * * *',
  $$
  SELECT net.http_post(
    url := 'https://judoxnttysfrdhiqoups.supabase.co/functions/v1/abandoned-checkout-recovery',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-cron-secret', (SELECT value FROM public.internal_config WHERE key = 'reminder_cron_secret')
    ),
    body := jsonb_build_object('triggered_at', now())
  );
  $$
);