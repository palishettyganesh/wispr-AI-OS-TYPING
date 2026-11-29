import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/ai-os/app-shell";
import { ComplaintFlow } from "@/components/ai-os/workflows";
import { makePageHead } from "@/lib/ai-os-data";

export const Route = createFileRoute("/complaint")({
  head: () => makePageHead("Report a Local Issue | AI OS", "Prepare a civic issue report with an issue type, location and optional evidence, then review it before confirming."),
  component: ComplaintRoute,
});

function ComplaintRoute() {
  return <AppShell><ComplaintFlow /></AppShell>;
}