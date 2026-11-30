import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/ai-os/app-shell";
import { HomePage, PageContent } from "@/components/ai-os/page-content";
import { PublicWelcomePage } from "@/components/ai-os/public-welcome-page";
import { isPageId, makePageHead, PAGE_CATALOG } from "@/lib/ai-os-data";

export const Route = createFileRoute("/$page")({
  head: ({ params }) => {
    const metadata = isPageId(params.page) ? PAGE_CATALOG[params.page] : null;
    return metadata
      ? makePageHead(`${metadata.title} | AI OS`, metadata.description)
      : makePageHead("Page unavailable | AI OS", "This AI OS page is not available in the current demonstration.");
  },
  component: PageRoute,
});

function PageRoute() {
  const { page: rawPage } = Route.useParams();
  const page = isPageId(rawPage) ? rawPage : "government";
  if (page === "login") return <PublicWelcomePage />;
  if (page === "home") return <AppShell><HomePage /></AppShell>;
  return <AppShell><PageContent page={page} /></AppShell>;
}
