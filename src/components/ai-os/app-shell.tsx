import { useEffect, useState, type ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  Activity,
  Accessibility,
  Bell,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  ContactRound,
  FileText,
  Gauge,
  GraduationCap,
  HeartPulse,
  House,
  Landmark,
  MapPinned,
  MessageCircle,
  Settings2,
  ShieldCheck,
  Sparkles,
  UserRound,
  UsersRound,
  Waves,
  Workflow,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { isPageId, type PageId } from "@/lib/ai-os-data";
import { cn } from "@/lib/utils";

const mainLinks: { page: PageId; label: string; icon: LucideIcon }[] = [
  { page: "assistant", label: "AI Assistant", icon: MessageCircle },
  { page: "integrations", label: "App Integrations Demo", icon: Workflow },
  { page: "agents", label: "Agent Registry", icon: Sparkles },
  { page: "model-gateway", label: "Model Capabilities", icon: Settings2 },
  { page: "system-status", label: "AI OS Runtime", icon: Activity },
  { page: "government", label: "Government Services", icon: Landmark },
  { page: "schemes", label: "Banking & Schemes", icon: ShieldCheck },
  { page: "education", label: "Education", icon: GraduationCap },
  { page: "navigation", label: "Navigation", icon: MapPinned },
  { page: "documents", label: "Documents", icon: FileText },
  { page: "contacts", label: "Contacts", icon: ContactRound },
  { page: "emergency", label: "Emergency", icon: HeartPulse },
  { page: "community", label: "Smart Community", icon: Waves },
  { page: "dashboard", label: "Citizen Dashboard", icon: Gauge },
  { page: "worker-dashboard", label: "Worker Dashboard", icon: UsersRound },
];

const supportLinks: { page: PageId; label: string; icon: LucideIcon }[] = [
  { page: "accessibility", label: "Accessibility", icon: Accessibility },
  { page: "activity", label: "Activity Log", icon: Activity },
  { page: "settings", label: "Settings", icon: Settings2 },
];

function LinkItem({
  page,
  label,
  icon: Icon,
  active,
  collapsed,
}: {
  page: PageId;
  label: string;
  icon: LucideIcon;
  active: boolean;
  collapsed: boolean;
}) {
  return (
    <Link
      to="/$page"
      params={{ page }}
      className="app-nav-link"
      data-active={active}
      aria-current={active ? "page" : undefined}
      aria-label={label}
      title={collapsed ? label : undefined}
    >
      <Icon aria-hidden="true" className="size-[18px] shrink-0" />
      {!collapsed ? <span className="truncate">{label}</span> : null}
    </Link>
  );
}

function MobileLink({ page, label, icon: Icon, active, prominent = false }: {
  page: PageId;
  label: string;
  icon: LucideIcon;
  active: boolean;
  prominent?: boolean;
}) {
  return (
    <Link
      to="/$page"
      params={{ page }}
      className="mobile-nav-link"
      data-active={active}
      data-prominent={prominent}
      aria-label={label}
      aria-current={active ? "page" : undefined}
    >
      <Icon aria-hidden="true" className={cn("size-5", prominent && "size-6")} />
      <span>{label}</span>
    </Link>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [guestName, setGuestName] = useState("Guest Citizen");
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  useEffect(() => {
    const storedGuest = window.sessionStorage.getItem("ai-os-guest");
    if (!storedGuest) return;
    try {
      const guest = JSON.parse(storedGuest) as { displayName?: string; role?: string };
      if (guest.role === "CITIZEN" && guest.displayName) setGuestName(guest.displayName);
    } catch {
      window.sessionStorage.removeItem("ai-os-guest");
    }
  }, []);
  const segment = pathname.split("/").filter(Boolean)[0] ?? "";
  const page = isPageId(segment) ? segment : undefined;
  const activeSection = pathname === "/complaint" || pathname === "/income-certificate" || pathname === "/tracking"
    ? "government"
    : page;

  return (
    <div className="app-frame" data-collapsed={collapsed}>
      <aside className="app-sidebar" aria-label="Main navigation">
        <div className={cn("flex items-center gap-3 px-1", collapsed && "justify-center")}>
          <Link to="/$page" params={{ page: "home" }} className="app-brand-mark" aria-label="AI OS home">
            <Sparkles aria-hidden="true" className="size-5" />
          </Link>
          {!collapsed ? (
            <Link to="/$page" params={{ page: "home" }} className="min-w-0 text-foreground no-underline">
              <span className="block font-display text-lg font-extrabold leading-tight">AI OS</span>
              <span className="block truncate text-[11px] text-muted-foreground">Universal AI layer</span>
            </Link>
          ) : null}
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto">
          <Link
            to="/$page"
            params={{ page: "home" }}
            className="app-nav-link mb-1"
            data-active={pathname === "/home"}
            aria-current={pathname === "/home" ? "page" : undefined}
            aria-label="Home"
            title={collapsed ? "Home" : undefined}
          >
            <House aria-hidden="true" className="size-[18px] shrink-0" />
            {!collapsed ? <span>Home</span> : null}
          </Link>
          <p className={cn("mb-2 mt-4 px-2 text-[10px] font-bold uppercase text-muted-foreground", collapsed && "sr-only")}>
            Platform & connected domains
          </p>
          <nav className="grid gap-1">
            {mainLinks.map((item) => (
              <LinkItem key={item.page} {...item} active={activeSection === item.page} collapsed={collapsed} />
            ))}
          </nav>
          <p className={cn("mb-2 mt-5 px-2 text-[10px] font-bold uppercase text-muted-foreground", collapsed && "sr-only")}>
            User & privacy
          </p>
          <nav className="grid gap-1">
            {supportLinks.map((item) => (
              <LinkItem key={item.page} {...item} active={activeSection === item.page} collapsed={collapsed} />
            ))}
          </nav>
        </div>

        <div className={cn("surface-soft flex items-center gap-2 p-2", collapsed && "justify-center")}>
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-primary text-xs font-bold text-primary-foreground">G</span>
          {!collapsed ? (
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-foreground">{guestName}</p>
              <p className="truncate text-[11px] text-muted-foreground">Citizen · guest session</p>
            </div>
          ) : null}
        </div>
        <Button
          variant="ghost"
          size="sm"
          className={cn("w-full justify-start text-muted-foreground", collapsed && "justify-center px-0")}
          onClick={() => setCollapsed((value) => !value)}
          aria-label={collapsed ? "Expand navigation" : "Collapse navigation"}
          title={collapsed ? "Expand navigation" : "Collapse navigation"}
        >
          {collapsed ? <ChevronRight aria-hidden="true" /> : <ChevronLeft aria-hidden="true" />}
          {!collapsed ? <span>Collapse menu</span> : null}
        </Button>
      </aside>

      <div className="app-main">
        <header className="app-topbar">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span className="size-2 rounded-full bg-success" aria-hidden="true" />
            Universal AI layer <span className="text-border">/</span> Demo workspace
          </div>
          <div className="flex items-center gap-2">
            <Button asChild variant="ghost" size="icon" aria-label="View activity and alerts" title="Activity and alerts">
              <Link to="/$page" params={{ page: "activity" }}><Bell aria-hidden="true" /></Link>
            </Button>
            <Button asChild variant="ghost" size="icon" aria-label="Open profile" title="Profile">
              <Link to="/$page" params={{ page: "profile" }}><UserRound aria-hidden="true" /></Link>
            </Button>
          </div>
        </header>

        <header className="mobile-topbar">
          <Link to="/$page" params={{ page: "home" }} className="flex items-center gap-2 text-foreground no-underline" aria-label="AI OS home">
            <span className="app-brand-mark size-9"><Sparkles aria-hidden="true" className="size-4" /></span>
            <span className="font-display font-extrabold">AI OS</span>
          </Link>
          <div className="flex items-center gap-1">
            <Button asChild variant="ghost" size="icon" aria-label="Open activity and alerts">
              <Link to="/$page" params={{ page: "activity" }}><Bell aria-hidden="true" /></Link>
            </Button>
            <Button asChild variant="ghost" size="icon" aria-label="Open profile">
              <Link to="/$page" params={{ page: "profile" }}><UserRound aria-hidden="true" /></Link>
            </Button>
          </div>
        </header>

        <main key={pathname} className="app-content page-enter">{children}</main>
      </div>

      <nav className="mobile-bottom-nav" aria-label="Quick navigation">
        <Link to="/$page" params={{ page: "home" }} className="mobile-nav-link" data-active={pathname === "/home"} aria-label="Home" aria-current={pathname === "/home" ? "page" : undefined}>
          <House aria-hidden="true" className="size-5" /><span>Home</span>
        </Link>
        <MobileLink page="assistant" label="AI" icon={MessageCircle} active={activeSection === "assistant"} prominent />
        <MobileLink page="government" label="Services" icon={ClipboardList} active={activeSection === "government"} />
        <MobileLink page="emergency" label="Alerts" icon={HeartPulse} active={activeSection === "emergency"} />
        <MobileLink page="profile" label="Profile" icon={UserRound} active={activeSection === "profile"} />
      </nav>
    </div>
  );
}
