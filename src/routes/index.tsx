import { createFileRoute } from "@tanstack/react-router";
import { PublicWelcomePage } from "@/components/ai-os/public-welcome-page";
import { makePageHead } from "@/lib/ai-os-data";

export const Route = createFileRoute("/")({
  head: () => makePageHead("Welcome to AI OS", "Public entry to a universal AI interaction layer for connected apps, services, agents, and devices."),
  component: Index,
});

function Index() {
  return <PublicWelcomePage />;
}
