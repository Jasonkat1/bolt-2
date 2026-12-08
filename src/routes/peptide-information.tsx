import { createFileRoute, redirect } from "@tanstack/react-router";

/** Alias URL — permanently redirects to the canonical /peptide-info page. */
export const Route = createFileRoute("/peptide-information")({
  beforeLoad: () => {
    throw redirect({ href: "/peptide-info", statusCode: 301 });
  },
});
