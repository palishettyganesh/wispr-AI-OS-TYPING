import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/ai-os/app-shell";
import { HomePage } from "@/components/ai-os/page-content";
import { makePageHead } from "@/lib/ai-os-data";

export const Route = createFileRoute("/")({
  head: () => makePageHead("AI OS — From Human Communication to Intelligent Action", "Tell AI OS what you need. Explore civic services, prepare requests and follow the next step from one accessible home screen."),
  component: Index,
});

function Index() {
  return <AppShell><HomePage /></AppShell>;
}
