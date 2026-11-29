import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/ai-os/app-shell";
import { TrackingPage } from "@/components/ai-os/workflows";
import { makePageHead } from "@/lib/ai-os-data";

export const Route = createFileRoute("/tracking")({
  head: () => makePageHead("Track a Request | AI OS", "Follow a sample public-service request through submission, department assignment, review and resolution."),
  component: TrackingRoute,
});

function TrackingRoute() {
  return <AppShell><TrackingPage /></AppShell>;
}