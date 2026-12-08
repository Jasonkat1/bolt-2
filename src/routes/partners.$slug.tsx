import { safeImport } from "@/lib/safeImport";
import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { OUTREACH_CHANNELS } from "@/data/outreachChannels";
import { pageHead } from "@/lib/staticRouteHead";

export const Route = createFileRoute("/partners/$slug")({
  head: ({ params }) => {
    const channel = OUTREACH_CHANNELS.find((c) => c.slug === params.slug);
    if (!channel) {
      return pageHead({ title: "Partner Page Not Found", noindex: true });
    }
    return pageHead({
      title: `${channel.label} — Amino Fuel Labs Partner Program`,
      description: channel.subhead,
      canonical: `/partners/${channel.slug}`,
    });
  },
  component: lazyRouteComponent(() => safeImport(() => import("@/pages/partners/PartnerLanding"))),
});
