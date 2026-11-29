import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/ai-os/app-shell";
import { IncomeCertificateFlow } from "@/components/ai-os/workflows";
import { makePageHead } from "@/lib/ai-os-data";

export const Route = createFileRoute("/income-certificate")({
  head: () => makePageHead("Income Certificate Guide | AI OS", "A four-step demonstration to prepare eligibility details, documents and a review before an income certificate request."),
  component: IncomeCertificateRoute,
});

function IncomeCertificateRoute() {
  return <AppShell><IncomeCertificateFlow /></AppShell>;
}