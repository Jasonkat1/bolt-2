import { createFileRoute } from "@tanstack/react-router";
import Contact from "@/pages/Contact";
import { pageHead } from "@/lib/staticRouteHead";

export const Route = createFileRoute("/contact")({
  head: () =>
    pageHead({
      title: "Contact Amino Fuel Labs — Research Peptide Support",
      description:
        "Contact Amino Fuel Labs for research peptide questions, COA requests, order help, wholesale inquiries, and lab support. USA-based team, fast response.",
      canonical: "/contact",
    }),
  component: Contact,
});
