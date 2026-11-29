import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/ai-os/app-shell";
import { PageContent } from "@/components/ai-os/page-content";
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
  return <AppShell><PageContent page={page} /></AppShell>;
}