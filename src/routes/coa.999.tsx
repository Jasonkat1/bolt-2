import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/coa/999")({
  beforeLoad: () => {
    throw redirect({ to: "/coa", statusCode: 301 });
  },
});
