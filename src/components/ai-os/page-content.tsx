import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  Activity,
  AppWindow,
  AlertTriangle,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  BellRing,
  BookOpen,
  Camera,
  Check,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  Clock3,
  CloudSun,
  ContactRound,
  FileCheck2,
  FileClock,
  FileText,
  Globe2,
  GraduationCap,
  HeartPulse,
  Lightbulb,
  Landmark,
  Keyboard,
  MapPin,
  MapPinned,
  MessageCircle,
  Navigation,
  Phone,
  PlugZap,
  Search,
  ShieldCheck,
  Sparkles,
  UsersRound,
  Waves,
  Wifi,
  Workflow,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { PwaInstallCard } from "@/components/ai-os/pwa-install-card";
import { sendChatMessage, type ChatResult } from "@/lib/ai-os-api";
import {
  ACTION_STEPS,
  ACTION_STEP_DETAILS,
  AGENT_SAMPLES,
  PAGE_CATALOG,
  RECENT_ACTIVITY,
  SAMPLE_DOCUMENTS,
  SCHEME_SAMPLES,
  SERVICE_CATEGORIES,
  SERVICES,
  WORKER_CASES,
  type PageId,
} from "@/lib/ai-os-data";
import { FieldLabel, Metric, PageIntro, SectionHeading, ServiceIcon, StatusChip, Waveform } from "@/components/ai-os/ui";

const quickActions: { page: PageId; label: string; detail: string; icon: LucideIcon }[] = [
  { page: "integrations", label: "Connect another app", detail: "Explore browser, messaging, and shopping actions", icon: Workflow },
  { page: "assistant", label: "Ask AI OS", detail: "Describe an outcome in your own words", icon: MessageCircle },
  { page: "agents", label: "Discover AI agents", detail: "See which domain agents can help", icon: Sparkles },
  { page: "government", label: "Government services", detail: "Certificates and local support", icon: FileCheck2 },
  { page: "navigation", label: "Maps & navigation", detail: "Find places and plan a route", icon: MapPinned },
  { page: "documents", label: "Documents & camera", detail: "Share a file or image with context", icon: FileText },
  { page: "community", label: "Connected devices", detail: "Explore a simulated IoT signal", icon: Waves },
  { page: "schemes", label: "Benefits & schemes", detail: "One connected service domain", icon: ShieldCheck },
  { page: "education", label: "Education services", detail: "Scholarships and learning support", icon: GraduationCap },
  { page: "contacts", label: "Contacts", detail: "Permission-aware contact actions", icon: ContactRound },
  { page: "accessibility", label: "Accessibility tools", detail: "Choose how AI OS communicates", icon: HeartPulse },
];

const suggestedPrompts = [
  "Translate this page into Telugu",
  "Draft a message to Ravi that I will be late",
  "Find this product for less than 2,000",
  "I need an income certificate",
  "Report a water problem on my street",
];

const assistantSummaryItems: { label: string; value: string; icon: LucideIcon }[] = [
  { label: "Input", value: "Selected text + request", icon: MessageCircle },
  { label: "Intent", value: "Translate selected content", icon: Sparkles },
  { label: "Next step", value: "Return result to browser", icon: CheckCircle2 },
];

const educationTiles: { title: string; detail: string; icon: LucideIcon }[] = [
  { title: "Scholarships", detail: "Find student support", icon: GraduationCap },
  { title: "Exams", detail: "Review key dates", icon: FileClock },
  { title: "Courses", detail: "Explore learning paths", icon: BookOpen },
  { title: "Application help", detail: "Prepare documents", icon: FileCheck2 },
];

export function HomePage() {
  const [query, setQuery] = useState("");
  const [preferredLanguage, setPreferredLanguage] = useState("English");
  const [listening, setListening] = useState(false);
  const [fileName, setFileName] = useState("");
  const [trackingId, setTrackingId] = useState("");
  const [showDemo, setShowDemo] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const savedLanguage = window.sessionStorage.getItem("ai-os-language");
    if (savedLanguage) setPreferredLanguage(savedLanguage);
  }, []);

  function startRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const request = query.trim().toLowerCase();
    if (!request) return;
    if (request.includes("translat") || request.includes("summar") || request.includes("rewrite") || request.includes("grammar")) {
      window.sessionStorage.setItem("ai-os-demo-app", "browser");
      void navigate({ to: "/$page", params: { page: "integrations" } });
      return;
    }
    if (request.includes("message") || request.includes("ravi") || request.includes("tell ")) {
      window.sessionStorage.setItem("ai-os-demo-app", "messages");
      void navigate({ to: "/$page", params: { page: "integrations" } });
      return;
    }
    if (request.includes("product") || request.includes("shopping") || request.includes("cheaper")) {
      window.sessionStorage.setItem("ai-os-demo-app", "shopping");
      void navigate({ to: "/$page", params: { page: "integrations" } });
      return;
    }
    if (request.includes("water") || request.includes("complaint") || request.includes("street")) {
      void navigate({ to: "/complaint" });
      return;
    }
    if (request.includes("certificate") || request.includes("income")) {
      void navigate({ to: "/income-certificate" });
      return;
    }
    void navigate({ to: "/$page", params: { page: "assistant" } });
  }

  function trackRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (trackingId.trim()) {
      window.sessionStorage.setItem("ai-os-tracking-id", trackingId.trim());
      void navigate({ to: "/tracking" });
    }
  }

  return (
    <div className="space-y-8">
      <section className="universal-hero p-6 sm:p-9 lg:p-11">
        <div className="relative z-10 max-w-3xl">
          <div className="mb-6 flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-primary-foreground/25 px-3 py-1 text-xs font-semibold">One AI layer · many apps and services</span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-foreground/10 px-3 py-1 text-xs">
              <span className="size-1.5 rounded-full bg-success" /> Demo workspace
            </span>
          </div>
          <p className="text-sm font-bold uppercase">From Human Communication to Intelligent Action.</p>
          <h1 className="mt-3 font-display text-4xl font-extrabold leading-tight sm:text-5xl">AI OS</h1>
          <p className="mt-3 max-w-xl text-base leading-7 text-primary-foreground/85">
            Speak, type, or share context. AI OS discovers an available capability, checks permission, and guides you to a result.
          </p>

          <form onSubmit={startRequest} className="mt-7 rounded-lg border border-primary-foreground/20 bg-surface p-3 text-foreground shadow-lg">
            <label htmlFor="home-prompt" className="mb-1 block px-2 text-sm font-semibold text-foreground">What would you like AI OS to do?</label>
            <Textarea
              id="home-prompt"
              value={query}
              onChange={(event) => setQuery(event.currentTarget.value)}
              placeholder="Try: translate a page, draft a message, find a product, or start a civic service…"
              className="min-h-[74px] resize-y border-0 bg-transparent text-base shadow-none focus-visible:ring-0"
              aria-describedby="prompt-hint"
            />
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-2 pt-3">
              <div className="flex flex-wrap items-center gap-2">
                <Button type="button" variant={listening ? "default" : "outline"} size="sm" onClick={() => setListening((value) => !value)} aria-pressed={listening}>
                  <MessageCircle aria-hidden="true" /> {listening ? "Listening demo" : "Voice"}
                </Button>
                <Button type="button" variant="outline" size="sm" onClick={() => fileInput.current?.click()}>
                  <Camera aria-hidden="true" /> Camera
                </Button>
                <Button type="button" variant="outline" size="sm" onClick={() => fileInput.current?.click()}>
                  <FileText aria-hidden="true" /> Attach
                </Button>
                <input ref={fileInput} className="sr-only" type="file" accept="image/*,.pdf" onChange={(event) => setFileName(event.currentTarget.files?.[0]?.name ?? "")} aria-label="Attach an image or document" />
                <label htmlFor="home-language" className="sr-only">Choose language</label>
                <select id="home-language" className="h-9 rounded-md border border-input bg-background px-2 text-sm text-foreground" value={preferredLanguage} onChange={(event) => { setPreferredLanguage(event.currentTarget.value); window.sessionStorage.setItem("ai-os-language", event.currentTarget.value); }}>
                  <option>English</option><option>తెలుగు</option><option>हिन्दी</option>
                </select>
              </div>
              <Button type="submit" size="lg" className="min-h-11">
                Discover an action <ArrowRight aria-hidden="true" />
              </Button>
            </div>
            <p id="prompt-hint" className="px-2 pt-2 text-xs text-muted-foreground">
              {listening ? <span className="inline-flex items-center gap-2 text-primary"><Waveform label="Listening demo waveform" /> Listening demo · voice capture is not connected</span> : fileName ? `Selected: ${fileName}` : "Type in English, తెలుగు or हिन्दी. This prototype uses sample service data."}
            </p>
          </form>

          <div className="mt-4 flex flex-wrap gap-2">
            {suggestedPrompts.map((prompt) => (
              <Button key={prompt} type="button" variant="secondary" size="sm" className="max-w-full whitespace-normal text-left" onClick={() => setQuery(prompt)}>
                {prompt}
              </Button>
            ))}
          </div>
          <div className="mt-5">
            <Button type="button" variant="secondary" onClick={() => setShowDemo((value) => !value)}>
              <Sparkles aria-hidden="true" /> {showDemo ? "Close demo flows" : "Start Demo"}
            </Button>
          </div>
          {showDemo ? (
            <div className="mt-3 grid gap-2 sm:grid-cols-3" role="group" aria-label="Choose a demo flow">
              <Button asChild variant="secondary" className="justify-start whitespace-normal text-left"><Link to="/complaint">Telugu voice complaint <ArrowRight /></Link></Button>
              <Button asChild variant="secondary" className="justify-start whitespace-normal text-left"><Link to="/income-certificate">Income certificate <ArrowRight /></Link></Button>
              <Button asChild variant="secondary" className="justify-start whitespace-normal text-left"><Link to="/$page" params={{ page: "community" }}>IoT water alert <ArrowRight /></Link></Button>
            </div>
          ) : null}
        </div>
      </section>

      <section aria-labelledby="quick-actions-title">
        <SectionHeading title="Apps, agents & services" detail="AI OS uses declared capabilities from connected apps and service domains." />
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {quickActions.map(({ page, label, detail, icon: Icon }) => (
            <Link key={page} to="/$page" params={{ page }} className="surface-panel group flex min-h-24 items-center gap-4 p-4 no-underline transition hover:border-primary/40 hover:shadow-md">
              <span className="grid size-11 shrink-0 place-items-center rounded-md bg-secondary text-primary"><Icon aria-hidden="true" className="size-5" /></span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold text-foreground">{label}</span>
                <span className="mt-1 block text-sm text-muted-foreground">{detail}</span>
              </span>
              <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground transition group-hover:translate-x-1" />
            </Link>
          ))}
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <section className="surface-panel p-5 sm:p-6" aria-labelledby="track-title">
          <div className="flex items-start gap-4">
            <span className="grid size-11 shrink-0 place-items-center rounded-md bg-secondary text-primary"><FileClock aria-hidden="true" className="size-5" /></span>
            <div>
              <h2 id="track-title" className="font-display text-lg font-bold text-foreground">Track my request</h2>
              <p className="mt-1 text-sm text-muted-foreground">See where a submitted request is in its service journey.</p>
            </div>
          </div>
          <form className="mt-5 flex flex-col gap-3 sm:flex-row" onSubmit={trackRequest}>
            <Input aria-label="Request ID" placeholder="Enter request ID · e.g. WTR-2026-00481" value={trackingId} onChange={(event) => setTrackingId(event.currentTarget.value)} />
            <Button type="submit" className="shrink-0">Track <ArrowRight aria-hidden="true" /></Button>
          </form>
          <div className="mt-4 flex flex-wrap gap-2 text-xs text-muted-foreground">
            <span>Recent:</span>
            {RECENT_ACTIVITY.slice(0, 2).map((item) => (
              <button key={item.title} type="button" className="font-medium text-primary underline-offset-4 hover:underline" onClick={() => setTrackingId(item.detail.split(" · ")[0] ?? "")}>
                {item.detail.split(" · ")[0]}
              </button>
            ))}
          </div>
        </section>

        <section aria-labelledby="recent-activity-title">
          <SectionHeading title="Recent activity" detail="A sample view of recent service requests." action={<Link to="/$page" params={{ page: "activity" }} className="text-sm font-semibold text-primary">View all</Link>} />
          <div className="grid gap-3">
            {RECENT_ACTIVITY.map((activity, index) => (
              <div key={activity.title} className="surface-panel flex items-start gap-3 p-4">
                <span className={`mt-0.5 grid size-8 shrink-0 place-items-center rounded-full ${index === 0 ? "bg-warning/15 text-warning" : "bg-success/10 text-success"}`}>
                  {index === 0 ? <Clock3 aria-hidden="true" className="size-4" /> : <Check aria-hidden="true" className="size-4" />}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-foreground">{activity.title}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{activity.detail}</p>
                </div>
                <span className="shrink-0 text-xs text-muted-foreground">{activity.time}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
      <PwaInstallCard />
    </div>
  );
}

export function AssistantPage() {
  const [listening, setListening] = useState(false);
  const [subtitles, setSubtitles] = useState(true);
  const [chatInput, setChatInput] = useState("");
  const [lastMessage, setLastMessage] = useState("");
  const [chatResult, setChatResult] = useState<ChatResult | null>(null);
  const [chatStatus, setChatStatus] = useState("");
  const [chatBusy, setChatBusy] = useState(false);
  const navigate = useNavigate();

  async function submitChat(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const message = chatInput.trim();
    if (!message || chatBusy) return;
    setLastMessage(message);
    setChatBusy(true);
    setChatStatus("");
    try {
      setChatResult(await sendChatMessage({ message, language: "en" }));
      setChatInput("");
    } catch (error) {
      const normalized = message.toLowerCase();
      const intent = normalized.includes("water") || normalized.includes("complaint") || normalized.includes("street")
        ? "CREATE_COMPLAINT"
        : normalized.includes("track") || normalized.includes("status")
          ? "TRACK_COMPLAINT"
          : normalized.includes("certificate") || normalized.includes("income")
            ? "INCOME_CERTIFICATE"
            : "UNKNOWN";
      setChatResult({
        intent,
        confidence: intent === "UNKNOWN" ? 0.2 : 0.65,
        agent: null,
        response: intent === "UNKNOWN"
          ? "No backend response was available, so this is a local demo reply. Try a water complaint, request status, or income certificate prompt."
          : `No backend response was available. In this local demo, I matched your request to ${intent.toLowerCase().replaceAll("_", " ")}. Start the backend to see its full action plan.`,
        requires_confirmation: false,
        next_action: "DEMO_ONLY",
        plan: { status: "DEMO_ONLY" },
        session_id: "local-demo",
        model_provider: "local-demo",
      });
      const reason = error instanceof Error ? error.message : "request failed";
      setChatStatus(`Chat request failed (${reason}); showing a local demo response.`);
    } finally {
      setChatBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageIntro eyebrow="Universal assistant" title="AI OS Assistant" description="Ask in your own words. AI OS discovers matching capabilities and shows the action before it proceeds." action={<StatusChip tone="success">Ready to help</StatusChip>} />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_300px]">
        <section className="surface-panel flex min-h-[620px] flex-col p-4 sm:p-6" aria-label="AI OS conversation">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
            <div className="flex items-center gap-3">
              <span className="app-brand-mark"><Sparkles aria-hidden="true" className="size-5" /></span>
              <div><p className="font-semibold text-foreground">AI OS Assistant</p><p className="text-xs text-muted-foreground">Language: English / తెలుగు / हिन्दी</p></div>
            </div>
            <StatusChip tone="neutral">Browser context · Demo</StatusChip>
          </div>
          <div className="flex-1 space-y-5 py-6">
            <div className="ml-auto max-w-[86%] rounded-lg bg-secondary px-4 py-3 text-foreground">
              <p className="text-sm font-semibold">You</p><p className="mt-1 text-base">“Ma street lo water problem undi.”</p>
            </div>
            <div className="max-w-[94%] rounded-lg border border-border bg-background px-4 py-4 text-foreground">
              <div className="flex items-center gap-2 text-sm font-semibold"><Sparkles aria-hidden="true" className="size-4 text-primary" /> AI OS</div>
              <p className="mt-2 leading-7">I found an app capability that matches your request. I’ll use only the context shared for this action and return the result to the current experience.</p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="rounded-md bg-muted p-3"><p className="text-xs font-semibold uppercase text-muted-foreground">Discovered capability</p><p className="mt-1 font-semibold">TRANSLATE_SELECTION · Browser</p></div>
                <div className="rounded-md bg-muted p-3"><p className="text-xs font-semibold uppercase text-muted-foreground">Context scope</p><p className="mt-1 font-semibold">Selected paragraph only</p></div>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button onClick={() => { window.sessionStorage.setItem("ai-os-demo-app", "browser"); void navigate({ to: "/$page", params: { page: "integrations" } }); }}>Review integration flow <ArrowRight aria-hidden="true" /></Button>
                <Button variant="outline" onClick={() => setSubtitles((value) => !value)}>Toggle result preview</Button>
              </div>
            </div>
          </div>
          {listening ? <div className="mb-3 rounded-md bg-secondary/60 p-3 text-sm text-primary"><Waveform label="Listening demo waveform" /><p className="mt-1 text-center">Listening… “Ma street lo water problem undi”</p></div> : null}
          {chatResult ? <div className="mb-3 rounded-md border border-primary/20 bg-background p-4" aria-live="polite">
            <p className="text-xs font-semibold text-muted-foreground">You · {lastMessage}</p>
            <div className="flex items-center justify-between gap-2"><p className="text-sm font-semibold text-foreground">AI OS response</p><StatusChip tone="neutral">{chatResult.model_provider} · {chatResult.intent}</StatusChip></div>
            <p className="mt-2 text-sm leading-6 text-foreground">{chatResult.response}</p>
            <p className="mt-2 text-xs text-muted-foreground">Plan: {chatResult.plan.status} · No external action was executed.</p>
            {chatStatus ? <p className="mt-2 text-xs text-muted-foreground">{chatStatus}</p> : null}
          </div> : null}
          <div className="border-t border-border pt-4">
            <form onSubmit={(event) => void submitChat(event)} className="mb-4 flex gap-2">
              <Input aria-label="Message AI OS" value={chatInput} onChange={(event) => setChatInput(event.target.value)} placeholder="Describe what you need help with…" maxLength={4000} />
              <Button type="submit" disabled={chatBusy || !chatInput.trim()}>{chatBusy ? "Thinking…" : "Send"}<ArrowRight aria-hidden="true" /></Button>
            </form>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex gap-2">
                <Button type="button" variant={listening ? "default" : "outline"} onClick={() => setListening((value) => !value)} aria-pressed={listening}><MessageCircle aria-hidden="true" />{listening ? "Stop listening" : "Voice demo"}</Button>
                <Button type="button" variant={subtitles ? "secondary" : "outline"} onClick={() => setSubtitles((value) => !value)} aria-pressed={subtitles}>CC {subtitles ? "Subtitles on" : "Subtitles off"}</Button>
              </div>
              <span className="text-xs text-muted-foreground">Voice capture and service integrations are demo-only.</span>
            </div>
            {subtitles ? <p className="mt-3 border-l-2 border-primary pl-3 text-sm text-muted-foreground">Preview: translation output is returned to the browser context after the action is verified.</p> : null}
          </div>
        </section>

        <aside className="space-y-4">
          <div className="surface-soft p-5">
            <p className="text-sm font-semibold text-foreground">Your request, understood</p>
            <div className="mt-4 grid gap-4">
              {assistantSummaryItems.map(({ label, value, icon: Icon }) => (
                <div key={label} className="flex items-start gap-3">
                  <span className="grid size-8 shrink-0 place-items-center rounded-md bg-surface text-primary"><Icon aria-hidden="true" className="size-4" /></span>
                  <div><p className="text-xs text-muted-foreground">{label}</p><p className="text-sm font-semibold text-foreground">{value}</p></div>
                </div>
              ))}
            </div>
          </div>
          <div className="surface-panel p-5">
            <h2 className="font-display font-bold text-foreground">Explore the platform</h2>
            <div className="mt-3 grid gap-1">
              <Link to="/$page" params={{ page: "integrations" }} className="flex items-center justify-between py-2 text-sm text-foreground"><span>App integration levels</span><ArrowRight className="size-4 text-primary" /></Link>
              <Link to="/$page" params={{ page: "agents" }} className="flex items-center justify-between py-2 text-sm text-foreground"><span>Discover domain agents</span><ArrowRight className="size-4 text-primary" /></Link>
              <Link to="/$page" params={{ page: "government" }} className="flex items-center justify-between py-2 text-sm text-foreground"><span>Government service domain</span><ArrowRight className="size-4 text-primary" /></Link>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

export function GovernmentServicesPage() {
  const [category, setCategory] = useState<(typeof SERVICE_CATEGORIES)[number]>("All services");
  const [search, setSearch] = useState("");
  const [notice, setNotice] = useState("");
  const visibleServices = useMemo(() => SERVICES.filter((service) => {
    const categoryMatch = category === "All services" || service.category === category;
    const searchMatch = `${service.title} ${service.detail} ${service.category}`.toLowerCase().includes(search.toLowerCase());
    return categoryMatch && searchMatch;
  }), [category, search]);

  return (
    <div className="space-y-7">
      <PageIntro eyebrow="Services directory" title="Government Services" description="Find a service, understand what to prepare and start a guided request." action={<StatusChip tone="neutral">Sample service catalog</StatusChip>} />
      <div className="surface-panel flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
        <div className="relative min-w-0 flex-1">
          <Search aria-hidden="true" className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input className="pl-9" aria-label="Search services" placeholder="What service do you need?" value={search} onChange={(event) => setSearch(event.currentTarget.value)} />
        </div>
        <span className="text-sm text-muted-foreground">{visibleServices.length} services</span>
      </div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter services by category">
        {SERVICE_CATEGORIES.map((item) => <Button key={item} type="button" size="sm" variant={category === item ? "default" : "outline"} onClick={() => setCategory(item)} aria-pressed={category === item}>{item}</Button>)}
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {visibleServices.map((service) => {
          const iconName = service.icon;
          return (
            <article key={service.title} className="surface-panel flex min-h-56 flex-col p-5">
              <div className="flex items-start justify-between gap-3">
                <ServiceIcon name={iconName} />
                <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">{service.category}</span>
              </div>
              <h2 className="mt-4 font-display text-lg font-bold text-foreground">{service.title}</h2>
              <p className="mt-2 flex-1 text-sm leading-6 text-muted-foreground">{service.detail}</p>
              <div className="mt-4 grid grid-cols-2 gap-3 border-t border-border pt-3 text-xs">
                <div><p className="text-muted-foreground">Typical steps</p><p className="mt-1 font-semibold text-foreground">{service.time}</p></div>
                <div><p className="text-muted-foreground">Prepare</p><p className="mt-1 font-semibold text-foreground">{service.docs}</p></div>
              </div>
              <div className="mt-4">
                {service.title === "Income Certificate" ? (
                  <Button asChild className="w-full"><Link to="/income-certificate">Start application <ArrowRight aria-hidden="true" /></Link></Button>
                ) : service.category === "Complaints" ? (
                  <Button asChild className="w-full"><Link to="/complaint">Start complaint <ArrowRight aria-hidden="true" /></Link></Button>
                ) : service.category === "Welfare" ? (
                  <Button asChild variant="outline" className="w-full"><Link to="/$page" params={{ page: "education" }}>Explore guidance <ArrowRight aria-hidden="true" /></Link></Button>
                ) : (
                  <Button type="button" variant="outline" className="w-full" onClick={() => setNotice(`${service.title} guidance is a demo listing. The complete guided flow is available for Income Certificate and civic complaints.`)}>View service guidance <ArrowRight aria-hidden="true" /></Button>
                )}
              </div>
            </article>
          );
        })}
      </div>
      {visibleServices.length === 0 ? <p className="rounded-md bg-muted p-5 text-muted-foreground">No services match that search. Try another word or category.</p> : null}
      {notice ? <p role="status" className="rounded-md bg-secondary p-4 text-sm text-secondary-foreground">{notice}</p> : null}
      <p className="text-xs text-muted-foreground">Demonstration catalog only. Service availability, requirements and processing times must be verified with the relevant department.</p>
    </div>
  );
}

function PageScreen({ page }: { page: PageId }) {
  switch (page) {
    case "home": return <HomePage />;
    case "assistant": return <AssistantPage />;
    case "integrations": return <IntegrationPlayground />;
    case "government": return <GovernmentServicesPage />;
    case "schemes": return <SchemesPage />;
    case "education": return <EducationPage />;
    case "navigation": return <NavigationPage />;
    case "documents": return <DocumentsPage />;
    case "contacts": return <ContactsPage />;
    case "emergency": return <EmergencyPage />;
    case "accessibility": return <AccessibilityPage />;
    case "community": return <CommunityPage />;
    case "dashboard": return <CitizenDashboard />;
    case "worker-dashboard": return <WorkerDashboard />;
    case "admin-dashboard": return <AdminDashboard />;
    case "system-status": return <SystemStatusPage />;
    case "agents": return <AgentsPage />;
    case "model-gateway": return <ModelGatewayPage />;
    case "activity": return <ActivityPage />;
    case "profile": return <ProfilePage />;
    case "settings": return <SettingsPage />;
    default: return <UnavailablePage page={page} />;
  }
}

export function PageContent({ page }: { page: PageId }) {
  return <PageScreen page={page} />;
}

type IntegrationDemoId = "messages" | "browser" | "shopping";
type IntegrationDemoState = "idle" | "permission" | "confirmation" | "ready" | "complete";

const integrationDemos: Record<IntegrationDemoId, {
  app: string;
  context: string;
  request: string;
  capability: string;
  permission?: string;
  confirmation: boolean;
  result: string;
}> = {
  messages: {
    app: "Messaging app",
    context: "A message composer is open. The user selected Ravi as the recipient.",
    request: "Tell Ravi I will reach in 20 minutes.",
    capability: "CREATE_MESSAGE · Messaging app",
    permission: "Use the selected contact and create a message draft",
    confirmation: true,
    result: "A message draft for Ravi was created in the simulated messaging app. It was not sent.",
  },
  browser: {
    app: "Browser",
    context: "The user selected a paragraph on a sample page and chose Telugu as the output language.",
    request: "Translate the selected text into Telugu.",
    capability: "TRANSLATE_SELECTION · Browser",
    confirmation: false,
    result: "The selected sample text was translated in the demo result panel.",
  },
  shopping: {
    app: "Shopping app",
    context: "A sample product page is open. Product name and displayed price are shared as permitted context.",
    request: "Find this product for less than ₹2,000.",
    capability: "SEARCH_PRODUCTS · Shopping app",
    confirmation: false,
    result: "Two sample matching products were returned. No purchase was made.",
  },
};

const integrationStages = [
  { title: "Invoke AI OS", detail: "The user calls AI OS from an app action, share menu, keyboard, or SDK button." },
  { title: "Receive permitted context", detail: "The source app shares only the selected text, screen, or fields the user allowed." },
  { title: "Discover capability", detail: "AI OS checks the app registry for an action this app has declared." },
  { title: "Plan the action", detail: "The planner matches the request to an action and lists required inputs and permissions." },
  { title: "Check permission", detail: "AI OS checks whether this action may use the requested app data." },
  { title: "Ask for confirmation", detail: "The user reviews the exact action before any sensitive operation proceeds." },
  { title: "Execute in the app", detail: "The app's declared capability handles the action. AI OS does not control arbitrary app screens." },
  { title: "Verify the result", detail: "The app returns a result state that AI OS can check." },
  { title: "Return the result", detail: "AI OS shows the user what happened, including whether anything was actually sent or changed." },
];

function IntegrationPlayground() {
  const [selected, setSelected] = useState<IntegrationDemoId>("messages");
  const [state, setState] = useState<IntegrationDemoState>("idle");
  const demo = integrationDemos[selected];
  const completedStages = state === "idle" ? 0 : state === "permission" ? 4 : state === "confirmation" ? 5 : state === "ready" ? 6 : 9;

  useEffect(() => {
    const requestedDemo = window.sessionStorage.getItem("ai-os-demo-app");
    if (requestedDemo && Object.hasOwn(integrationDemos, requestedDemo)) {
      setSelected(requestedDemo as IntegrationDemoId);
      window.sessionStorage.removeItem("ai-os-demo-app");
    }
  }, []);

  function chooseDemo(id: IntegrationDemoId) {
    setSelected(id);
    setState("idle");
  }

  function begin() {
    setState(demo.permission ? "permission" : demo.confirmation ? "confirmation" : "ready");
  }

  function grantPermission() {
    setState(demo.confirmation ? "confirmation" : "ready");
  }

  return (
    <div className="space-y-6">
      <PageIntro {...PAGE_CATALOG.integrations} action={<StatusChip tone="warning">Simulation only</StatusChip>} />

      <div className="grid gap-3 md:grid-cols-3" role="group" aria-label="Choose a sample app integration">
        {(["messages", "browser", "shopping"] as const).map((id) => (
          <button key={id} type="button" aria-pressed={selected === id} onClick={() => chooseDemo(id)} className={`surface-panel flex min-h-24 items-center gap-3 p-4 text-left transition ${selected === id ? "border-primary ring-2 ring-primary/20" : "hover:border-primary/40"}`}>
            <span className="grid size-10 place-items-center rounded-md bg-secondary text-primary"><AppWindow aria-hidden="true" className="size-5" /></span>
            <span><span className="block font-semibold text-foreground">{integrationDemos[id].app}</span><span className="mt-1 block text-xs text-muted-foreground">{integrationDemos[id].capability}</span></span>
          </button>
        ))}
      </div>

      <section className="grid gap-3 md:grid-cols-3" aria-label="Three integration levels">
        <article className="surface-soft flex items-start gap-3 p-4"><Keyboard aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-primary" /><div><p className="text-xs font-bold uppercase text-primary">Level 1 · Input</p><h2 className="mt-1 text-sm font-semibold text-foreground">Keyboard and text tools</h2><p className="mt-1 text-xs leading-5 text-muted-foreground">Voice, translate, rewrite, summarize, and accessibility assistance in a text field.</p></div></article>
        <article className="surface-soft flex items-start gap-3 p-4"><AppWindow aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-primary" /><div><p className="text-xs font-bold uppercase text-primary">Level 2 · App</p><h2 className="mt-1 text-sm font-semibold text-foreground">App capability integration</h2><p className="mt-1 text-xs leading-5 text-muted-foreground">Apps declare supported actions through an SDK, share sheet, intent, or API.</p></div></article>
        <article className="surface-soft flex items-start gap-3 p-4"><PlugZap aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-primary" /><div><p className="text-xs font-bold uppercase text-primary">Level 3 · Service</p><h2 className="mt-1 text-sm font-semibold text-foreground">Provider adapters</h2><p className="mt-1 text-xs leading-5 text-muted-foreground">Maps, civic services, education, devices, and other authorized APIs.</p></div></article>
      </section>

      <div className="grid items-start gap-6 xl:grid-cols-[0.85fr_1.15fr]">
        <section className="surface-panel space-y-5 p-5 sm:p-6" aria-labelledby="integration-request-title">
          <div className="flex items-center gap-3"><span className="app-brand-mark"><Workflow aria-hidden="true" className="size-5" /></span><div><h2 id="integration-request-title" className="font-display text-lg font-bold text-foreground">Request from {demo.app}</h2><p className="text-xs text-muted-foreground">This card represents the other app's current screen.</p></div></div>
          <div className="rounded-md bg-muted p-4"><p className="text-xs font-bold uppercase text-muted-foreground">Context shared by app</p><p className="mt-2 text-sm leading-6 text-foreground">{demo.context}</p></div>
          <div className="rounded-md border border-primary/20 bg-primary/5 p-4"><p className="text-xs font-bold uppercase text-primary">User request</p><p className="mt-2 text-base font-semibold text-foreground">“{demo.request}”</p></div>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-border p-4"><div><p className="text-xs font-bold uppercase text-muted-foreground">App capability</p><p className="mt-1 text-sm font-semibold text-foreground">{demo.capability}</p></div><StatusChip tone="info">Registered demo</StatusChip></div>
          {state === "idle" ? <Button onClick={begin}>Invoke AI OS <ArrowRight aria-hidden="true" /></Button> : null}
          {state === "permission" ? <div className="space-y-3 rounded-md border border-warning/30 bg-warning/10 p-4"><p className="text-sm font-semibold text-foreground">Permission needed</p><p className="text-sm text-muted-foreground">Allow AI OS to: {demo.permission}?</p><div className="flex gap-2"><Button onClick={grantPermission}>Allow for this demo</Button><Button variant="outline" onClick={() => setState("idle")}>Cancel</Button></div></div> : null}
          {state === "confirmation" ? <div className="space-y-3 rounded-md border border-info/30 bg-info/10 p-4"><p className="text-sm font-semibold text-foreground">Review before continuing</p><p className="text-sm text-muted-foreground">AI OS will create a draft in the simulated messaging app. The message will not be sent.</p><div className="flex gap-2"><Button onClick={() => setState("ready")}>Confirm demo action</Button><Button variant="outline" onClick={() => setState("idle")}>Cancel</Button></div></div> : null}
          {state === "ready" ? <div className="space-y-3"><p role="status" className="text-sm text-success">Permission and confirmation steps are complete for this simulation.</p><Button onClick={() => setState("complete")}>Run mock action <ArrowRight aria-hidden="true" /></Button></div> : null}
          {state === "complete" ? <div className="rounded-md border border-success/25 bg-success/10 p-4" role="status"><p className="text-xs font-bold uppercase text-success">Verified demo result</p><p className="mt-2 text-sm leading-6 text-foreground">{demo.result}</p><Button variant="outline" className="mt-4" onClick={() => setState("idle")}>Reset simulation</Button></div> : null}
        </section>

        <section className="surface-panel p-5 sm:p-6" aria-labelledby="integration-flow-title">
          <SectionHeading title="The middle process" detail="Each step shows how AI OS coordinates with an app without taking over that app." />
          <ol className="space-y-0" id="integration-flow-title">
            {integrationStages.map((stage, index) => {
              const done = index < completedStages;
              const active = state !== "idle" && index === completedStages && completedStages < integrationStages.length;
              return <li key={stage.title} className="relative flex gap-3 pb-5 last:pb-0"><span className={`relative z-10 grid size-8 shrink-0 place-items-center rounded-full text-xs font-bold ${done ? "bg-success/10 text-success" : active ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>{done ? <Check aria-hidden="true" className="size-4" /> : index + 1}</span>{index < integrationStages.length - 1 ? <span className={`absolute bottom-0 left-[15px] top-8 w-px ${done ? "bg-success/40" : "bg-border"}`} /> : null}<div className="pt-0.5"><p className={`text-sm font-semibold ${done || active ? "text-foreground" : "text-muted-foreground"}`}>{stage.title}</p><p className="mt-1 text-xs leading-5 text-muted-foreground">{stage.detail}</p></div></li>;
            })}
          </ol>
          <p className="mt-5 rounded-md bg-muted p-3 text-xs leading-5 text-muted-foreground">Teaching prototype: app data and actions are simulated in this page. No message is sent, product is purchased, or external site contacted.</p>
        </section>
      </div>
    </div>
  );
}

function SchemesPage() {
  const [age, setAge] = useState("");
  const [education, setEducation] = useState("Any education level");
  const [checked, setChecked] = useState(false);
  return (
    <div className="space-y-7">
      <PageIntro {...PAGE_CATALOG.schemes} action={<StatusChip tone="neutral">Sample programs</StatusChip>} />
      <section className="surface-panel p-5 sm:p-6">
        <SectionHeading title="Find schemes you may qualify for" detail="Basic details can help narrow the examples shown below." />
        <div className="grid gap-4 sm:grid-cols-3">
          <div><FieldLabel htmlFor="scheme-age">Age</FieldLabel><Input id="scheme-age" type="number" min="1" placeholder="Your age" value={age} onChange={(event) => setAge(event.currentTarget.value)} /></div>
          <div><FieldLabel htmlFor="scheme-education">Education</FieldLabel><select id="scheme-education" className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground" value={education} onChange={(event) => setEducation(event.currentTarget.value)}><option>Any education level</option><option>School</option><option>Undergraduate</option><option>Postgraduate</option><option>Vocational</option></select></div>
          <div><FieldLabel htmlFor="scheme-income">Household income range</FieldLabel><select id="scheme-income" className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground"><option>Select a range</option><option>Below ₹1 lakh</option><option>₹1–3 lakh</option><option>₹3–6 lakh</option><option>Above ₹6 lakh</option></select></div>
        </div>
        <Button className="mt-4" onClick={() => setChecked(true)}>Check sample matches <ArrowRight aria-hidden="true" /></Button>
      </section>
      <section>
        <SectionHeading title={checked ? "Programs to explore" : "Popular programs"} detail={checked ? `Examples based on the details entered${age ? ` · age ${age}` : ""} · ${education}` : "Sample listings; official criteria may differ."} />
        <div className="grid gap-4 lg:grid-cols-3">
          {SCHEME_SAMPLES.map((scheme) => <article key={scheme.title} className="surface-panel p-5"><StatusChip tone="info">{scheme.tag}</StatusChip><h2 className="mt-4 font-display text-lg font-bold text-foreground">{scheme.title}</h2><p className="mt-2 min-h-16 text-sm leading-6 text-muted-foreground">{scheme.detail}</p><p className="mt-4 border-t border-border pt-3 text-xs text-muted-foreground">{scheme.deadline}</p><Button variant="outline" className="mt-4 w-full" onClick={() => setChecked(true)}>View sample guidance <ArrowRight aria-hidden="true" /></Button></article>)}
        </div>
      </section>
      <p className="text-xs text-muted-foreground">Scheme listings and banking-related integrations are mock examples. Confirm eligibility and dates with the official program.</p>
    </div>
  );
}

function EducationPage() {
  return (
    <div className="space-y-7">
      <PageIntro {...PAGE_CATALOG.education} action={<StatusChip tone="neutral">Guidance examples</StatusChip>} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {educationTiles.map(({ title, detail, icon: Icon }) => <div key={title} className="surface-panel p-4"><span className="grid size-10 place-items-center rounded-md bg-secondary text-primary"><Icon aria-hidden="true" className="size-5" /></span><h2 className="mt-4 font-semibold text-foreground">{title}</h2><p className="mt-1 text-sm text-muted-foreground">{detail}</p></div>)}
      </div>
      <section>
        <SectionHeading title="Scholarship guidance" detail="Sample opportunities and a practical preparation checklist." />
        <div className="grid gap-4 lg:grid-cols-2">
          {SCHEME_SAMPLES.filter((scheme) => scheme.group === "Education").map((scheme) => <div key={scheme.title} className="surface-panel flex items-start gap-4 p-5"><ServiceIcon name="graduation" /><div className="min-w-0 flex-1"><StatusChip tone="info">{scheme.tag}</StatusChip><h2 className="mt-3 font-display text-lg font-bold text-foreground">{scheme.title}</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">{scheme.detail}</p><div className="mt-4 flex flex-wrap gap-2"><span className="rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground">Education record</span><span className="rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground">Identity proof</span></div><p className="mt-4 text-xs text-muted-foreground">{scheme.deadline}</p></div></div>)}
          <div className="surface-soft p-5"><p className="text-sm font-semibold text-foreground">Ask the Education Assistant</p><p className="mt-2 text-sm text-muted-foreground">“Engineering scholarship ki eligibility enti?”</p><Button asChild className="mt-4"><Link to="/$page" params={{ page: "assistant" }}>Ask AI OS <ArrowRight aria-hidden="true" /></Link></Button></div>
        </div>
      </section>
    </div>
  );
}

function NavigationPage() {
  const [purpose, setPurpose] = useState("Income certificate kosam office ekkadiki vellali?");
  const [showRoute, setShowRoute] = useState(true);
  return (
    <div className="space-y-7">
      <PageIntro {...PAGE_CATALOG.navigation} action={<StatusChip tone="info">Purpose-aware</StatusChip>} />
      <section className="surface-panel p-5 sm:p-6">
        <FieldLabel htmlFor="visit-purpose">Where do you need to go and why?</FieldLabel>
        <div className="flex flex-col gap-3 sm:flex-row"><Input id="visit-purpose" value={purpose} onChange={(event) => setPurpose(event.currentTarget.value)} /><Button onClick={() => setShowRoute(true)}>Find service office <ArrowRight aria-hidden="true" /></Button></div>
      </section>
      {showRoute ? <div className="grid gap-5 xl:grid-cols-[1.1fr_0.9fr]">
        <section className="map-surface p-5" aria-label="Illustrative route preview"><div className="absolute left-5 top-5 rounded-md bg-surface px-3 py-2 text-sm font-semibold text-foreground shadow-sm"><MapPin className="mr-2 inline size-4 text-primary" />Sample route · 2.4 km</div><div className="absolute left-[18%] top-[66%] grid size-9 place-items-center rounded-full bg-primary text-primary-foreground shadow-lg"><MapPin aria-hidden="true" className="size-5" /></div><div className="absolute right-[20%] top-[30%] grid size-9 place-items-center rounded-full bg-info text-primary-foreground shadow-lg"><Landmark aria-hidden="true" className="size-5" /></div><div className="absolute bottom-5 right-5 rounded-md bg-surface px-3 py-2 text-xs text-muted-foreground">Illustrative map · not live directions</div></section>
        <div className="space-y-4">
          <section className="surface-panel p-5"><p className="text-xs font-semibold uppercase text-muted-foreground">Purpose understood</p><h2 className="mt-2 font-display text-xl font-bold text-foreground">Income certificate</h2><p className="mt-2 text-sm text-muted-foreground">Service: Government certificate · Office: Revenue Service Centre</p><div className="mt-4 flex items-center gap-3"><StatusChip tone="success">Open today · 9:30 AM–5 PM</StatusChip><span className="text-sm text-muted-foreground">Demo information</span></div><Button className="mt-5"><Navigation aria-hidden="true" /> Preview route</Button></section>
          <section className="surface-soft p-5"><h3 className="font-semibold text-foreground">Before you go</h3><div className="mt-3 grid gap-2 text-sm text-muted-foreground"><p className="flex items-center gap-2"><Check aria-hidden="true" className="size-4 text-success" />Identity proof</p><p className="flex items-center gap-2"><Check aria-hidden="true" className="size-4 text-success" />Address proof</p><p className="flex items-center gap-2"><Check aria-hidden="true" className="size-4 text-success" />Income proof</p></div></section>
        </div>
      </div> : null}
      <p className="text-xs text-muted-foreground">Office details, route distance and hours are sample information, not live map data.</p>
    </div>
  );
}

function DocumentsPage() {
  const [addedFiles, setAddedFiles] = useState<string[]>([]);
  const fileInput = useRef<HTMLInputElement>(null);
  return (
    <div className="space-y-7">
      <PageIntro {...PAGE_CATALOG.documents} action={<StatusChip tone="success">Private demo vault</StatusChip>} />
      <section className="surface-soft flex flex-col items-start justify-between gap-4 p-5 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-md bg-surface text-primary"><ShieldCheck aria-hidden="true" className="size-5" /></span><div><h2 className="font-semibold text-foreground">Your files stay in this preview</h2><p className="mt-1 text-sm text-muted-foreground">Uploads are not sent to a service or stored in a government system.</p></div></div>
        <Button onClick={() => fileInput.current?.click()}><FileText aria-hidden="true" /> Add document</Button>
        <input ref={fileInput} className="sr-only" type="file" multiple accept="image/*,.pdf" onChange={(event) => setAddedFiles((files) => [...files, ...Array.from(event.currentTarget.files ?? []).map((file) => file.name)])} aria-label="Choose documents to add to this demo vault" />
      </section>
      <div className="grid gap-3 md:grid-cols-2">
        {SAMPLE_DOCUMENTS.map((document) => <article key={document.name} className="surface-panel flex items-center gap-4 p-4"><ServiceIcon name={document.icon} /><div className="min-w-0 flex-1"><h2 className="truncate font-semibold text-foreground">{document.name}</h2><p className="mt-1 text-sm text-muted-foreground">{document.type} · {document.updated}</p></div><Button variant="ghost" size="icon" aria-label={`Review ${document.name}`} title={`Review ${document.name}`}><ChevronRight aria-hidden="true" /></Button></article>)}
        {addedFiles.map((name, index) => <article key={`${name}-${index}`} className="surface-panel flex items-center gap-4 p-4"><ServiceIcon name="file" /><div className="min-w-0 flex-1"><h2 className="truncate font-semibold text-foreground">{name}</h2><p className="mt-1 text-sm text-muted-foreground">Added to this preview · OCR not connected</p></div><StatusChip tone="neutral">Local demo</StatusChip></article>)}
      </div>
      <section className="surface-panel p-5"><SectionHeading title="Application checklist" detail="Common items for the Income Certificate demo workflow." /><div className="grid gap-3 sm:grid-cols-3">{["Identity proof", "Address proof", "Income proof"].map((item, index) => <div key={item} className="flex items-center gap-3 rounded-md bg-muted p-3"><span className="grid size-7 place-items-center rounded-full bg-surface text-primary">{index + 1}</span><span className="text-sm font-medium text-foreground">{item}</span></div>)}</div><Button asChild variant="outline" className="mt-4"><Link to="/income-certificate">Open certificate checklist <ArrowRight aria-hidden="true" /></Link></Button></section>
    </div>
  );
}

function ContactsPage() {
  const personal = [{ name: "Amma", detail: "Family contact · added by you", icon: UsersRound }, { name: "Ravi Kumar", detail: "Trusted contact · added by you", icon: UsersRound }];
  const serviceContacts = [{ name: "Municipal Water Department", detail: "Water supply and infrastructure", icon: Waves }, { name: "Revenue Service Centre", detail: "Certificates and revenue support", icon: Landmark }, { name: "Education Support Desk", detail: "Scholarships and student services", icon: GraduationCap }];
  return (
    <div className="space-y-7">
      <PageIntro {...PAGE_CATALOG.contacts} action={<StatusChip tone="neutral">Example contacts</StatusChip>} />
      <div className="grid gap-7 lg:grid-cols-2">
        {[{ title: "My contacts", items: personal }, { title: "Service contacts", items: serviceContacts }].map((group) => <section key={group.title}><SectionHeading title={group.title} detail="AI OS can help identify the right contact for your request." /><div className="grid gap-3">{group.items.map((item) => {const Icon = item.icon; return <article key={item.name} className="surface-panel flex items-center gap-3 p-4"><span className="grid size-10 place-items-center rounded-md bg-secondary text-primary"><Icon aria-hidden="true" className="size-5" /></span><div className="min-w-0 flex-1"><h2 className="font-semibold text-foreground">{item.name}</h2><p className="mt-1 text-sm text-muted-foreground">{item.detail}</p></div><Button variant="ghost" size="icon" aria-label={`View ${item.name}`}><ChevronRight aria-hidden="true" /></Button></article>;})}</div></section>)}
      </div>
      <p className="text-xs text-muted-foreground">Contact names are examples. No calls or messages are sent from this prototype.</p>
    </div>
  );
}

function EmergencyPage() {
  return (
    <div className="space-y-7">
      <PageIntro {...PAGE_CATALOG.emergency} action={<StatusChip tone="warning">Use local emergency services</StatusChip>} />
      <section className="surface-panel border-destructive/30 p-5 sm:p-7">
        <div className="flex flex-col items-start justify-between gap-5 md:flex-row md:items-center"><div><p className="text-xs font-bold uppercase text-destructive">Immediate assistance</p><h2 className="mt-2 font-display text-2xl font-bold text-foreground">Need help right now?</h2><p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">Call the local emergency number directly. AI OS does not dispatch emergency services.</p></div><Button asChild variant="destructive" size="lg" className="min-h-14 text-base"><a href="tel:112"><Phone aria-hidden="true" /> Call 112</a></Button></div>
      </section>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[{ name: "Police", number: "112", icon: ShieldCheck }, { name: "Ambulance", number: "108", icon: HeartPulse }, { name: "Fire", number: "101", icon: AlertTriangle }, { name: "Share location", number: "Not connected", icon: MapPin }].map(({ name, number, icon: Icon }) => <article key={name} className="surface-panel flex min-h-36 flex-col justify-between p-4"><div className="flex items-center justify-between"><span className="grid size-10 place-items-center rounded-md bg-secondary text-primary"><Icon aria-hidden="true" className="size-5" /></span><span className="text-sm font-semibold text-muted-foreground">{number}</span></div><div className="mt-4"><h2 className="font-semibold text-foreground">{name}</h2>{name !== "Share location" ? <Button asChild variant="outline" size="sm" className="mt-3"><a href={`tel:${number}`}>Call {name}</a></Button> : <Button variant="outline" size="sm" className="mt-3" disabled>Not connected</Button>}</div></article>)}
      </div>
      <section className="surface-soft flex flex-col items-start justify-between gap-4 p-5 sm:flex-row sm:items-center"><div><h2 className="font-semibold text-foreground">Quick voice command</h2><p className="mt-1 text-sm text-muted-foreground">“Help kavali.” · Voice assistance is a visual demo in this version.</p></div><Button asChild variant="outline"><Link to="/$page" params={{ page: "assistant" }}><MessageCircle aria-hidden="true" /> Open AI Assistant</Link></Button></section>
    </div>
  );
}

function AccessibilityPage() {
  const [voice, setVoice] = useState(true);
  const [captions, setCaptions] = useState(true);
  const [largeText, setLargeText] = useState(false);
  const [contrast, setContrast] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  return (
    <div className="space-y-7">
      <PageIntro {...PAGE_CATALOG.accessibility} />
      <div className="grid gap-6 xl:grid-cols-[1fr_0.9fr]">
        <section className="surface-panel divide-y divide-border p-5">
          <h2 className="mb-2 font-display text-lg font-bold text-foreground">Communication</h2>
          {[
            ["Voice input", "Speak to describe a request", voice, setVoice],
            ["Live subtitles", "Show spoken information as text", captions, setCaptions],
            ["Larger text", "Increase reading size in the preview", largeText, setLargeText],
            ["High contrast", "Strengthen separation in the preview", contrast, setContrast],
            ["Reduced motion", "Limit movement and transitions", reducedMotion, setReducedMotion],
          ].map(([title, detail, checked, onChange]) => {
            const id = `access-${String(title).toLowerCase().replaceAll(" ", "-")}`;
            return <div key={String(title)} className="flex items-center justify-between gap-4 py-4"><div><FieldLabel htmlFor={id}>{String(title)}</FieldLabel><p className="text-sm text-muted-foreground">{String(detail)}</p></div><Switch id={id} checked={Boolean(checked)} onCheckedChange={(value) => (onChange as (checked: boolean) => void)(value)} aria-label={String(title)} /></div>;
          })}
          <div className="pt-4"><FieldLabel htmlFor="access-language">Preferred language</FieldLabel><select id="access-language" className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground"><option>English</option><option>తెలుగు</option><option>हिन्दी</option></select></div>
          <div className="pt-4"><StatusChip tone="warning">Experimental</StatusChip><p className="mt-2 text-sm text-muted-foreground">Camera-based sign and gesture communication is not connected in this demo.</p></div>
        </section>
        <section className={`accessibility-preview surface-soft p-6 ${largeText ? "accessibility-large" : ""} ${contrast ? "accessibility-contrast" : ""}`} aria-label="Accessibility preview"><SectionHeading title="Live preview" detail="A sample message with your selected preferences." /><div className="rounded-md bg-surface p-4"><StatusChip tone="success">AI OS</StatusChip><p className="mt-3 leading-7 text-foreground">I can help you find a service, prepare your documents and review the next step.</p>{captions ? <p className="mt-3 border-l-2 border-primary pl-3 text-sm text-muted-foreground">Caption: AI OS can help you prepare the next step.</p> : null}</div><div className="mt-4 flex items-center gap-2 text-sm text-muted-foreground"><span className="size-2 rounded-full bg-success" />Voice output {voice ? "enabled" : "off"} · Reduced motion {reducedMotion ? "on" : "off"}</div></section>
      </div>
    </div>
  );
}

function CommunityPage() {
  return (
    <div className="space-y-7">
      <PageIntro {...PAGE_CATALOG.community} action={<StatusChip tone="success">Demo sensors online</StatusChip>} />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Metric label="Water network" value="Stable" detail="Community Zone A" icon={Waves} />
        <Metric label="Air quality" value="Good" detail="Sample reading · 42 AQI" icon={CloudSun} />
        <Metric label="Streetlights" value="28 / 30" detail="2 devices need review" icon={Lightbulb} />
        <Metric label="Waste points" value="6 / 6" detail="Collection status normal" icon={Activity} />
      </div>
      <div className="grid gap-5 xl:grid-cols-[1.1fr_0.9fr]">
        <section className="surface-panel p-5"><SectionHeading title="Water monitoring" detail="Sample sensor history · Community Zone A" action={<StatusChip tone="success">Normal</StatusChip>} /><div className="grid gap-4 sm:grid-cols-3"><div className="rounded-md bg-muted p-3"><p className="text-xs text-muted-foreground">Flow reading</p><p className="mt-1 font-display text-2xl font-bold text-foreground">18.4 <span className="text-sm font-medium">L/min</span></p></div><div className="rounded-md bg-muted p-3"><p className="text-xs text-muted-foreground">Device status</p><p className="mt-1 font-semibold text-success">Online · MQTT demo</p></div><div className="rounded-md bg-muted p-3"><p className="text-xs text-muted-foreground">Last updated</p><p className="mt-1 font-semibold text-foreground">10:42 AM</p></div></div><div className="sensor-chart mt-6" role="img" aria-label="Sample water sensor readings remain within the normal range"><div className="sensor-bars">{["normal", "normal", "normal", "warning", "normal", "normal", "normal", "normal", "normal", "normal", "normal", "normal"].map((state, index) => <span key={index} data-state={state} />)}</div><div className="mt-2 flex justify-between text-xs text-muted-foreground"><span>8 AM</span><span>9 AM</span><span>10 AM</span><span>11 AM</span></div></div></section>
        <section className="space-y-4"><div className="surface-panel p-5"><div className="flex items-start justify-between gap-3"><div><StatusChip tone="warning">Needs review</StatusChip><h2 className="mt-3 font-display text-lg font-bold text-foreground">Water reading anomaly detected</h2><p className="mt-2 text-sm text-muted-foreground">WATER-ESP32-001 · Community Zone A · 10:42 AM</p></div><AlertTriangle aria-hidden="true" className="size-5 text-warning" /></div><div className="mt-4 flex flex-wrap gap-2"><Button asChild><Link to="/complaint">Create complaint <ArrowRight aria-hidden="true" /></Link></Button><Button asChild variant="outline"><Link to="/$page" params={{ page: "worker-dashboard" }}>Worker view</Link></Button></div></div><div className="surface-soft p-5"><p className="text-sm font-semibold text-foreground">Device WATER-ESP32-001</p><div className="mt-3 grid gap-2 text-sm text-muted-foreground"><p className="flex items-center gap-2"><Wifi className="size-4 text-success" />Online · MQTT</p><p className="flex items-center gap-2"><MapPin className="size-4 text-primary" />Community Zone A</p><p className="flex items-center gap-2"><BellRing className="size-4 text-warning" />One sample alert for review</p></div></div></section>
      </div>
      <p className="text-xs text-muted-foreground">All readings and alerts are simulated; no physical sensor or worker is connected.</p>
    </div>
  );
}

function CitizenDashboard() {
  return (
    <div className="space-y-7">
      <PageIntro {...PAGE_CATALOG.dashboard} action={<StatusChip tone="neutral">Kavya Reddy</StatusChip>} />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"><Metric label="Open requests" value="2" detail="One waiting for review" icon={FileClock} /><Metric label="Completed" value="8" detail="Across public services" icon={CheckCircle2} /><Metric label="Documents ready" value="4" detail="In your demo vault" icon={FileText} /><Metric label="Next action" value="Review" detail="Income certificate details" icon={ArrowUpRight} /></div>
      <section><SectionHeading title="Your requests" detail="Sample request history with a next-step timeline." /><div className="grid gap-3">{RECENT_ACTIVITY.map((item) => <article key={item.title} className="surface-panel flex flex-wrap items-center gap-4 p-4"><span className="grid size-10 place-items-center rounded-md bg-secondary text-primary"><FileText aria-hidden="true" className="size-5" /></span><div className="min-w-0 flex-1"><h2 className="font-semibold text-foreground">{item.title}</h2><p className="mt-1 text-sm text-muted-foreground">{item.detail}</p></div><StatusChip tone={item.state === "Complete" ? "success" : "info"}>{item.state}</StatusChip><Button asChild variant="outline" size="sm"><Link to="/tracking">Track</Link></Button></article>)}</div></section>
    </div>
  );
}

function WorkerDashboard() {
  return (
    <div className="space-y-7">
      <PageIntro {...PAGE_CATALOG["worker-dashboard"]} action={<StatusChip tone="info">Field team demo</StatusChip>} />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"><Metric label="Assigned cases" value="12" detail="Across 3 service areas" icon={ClipboardList} /><Metric label="Open cases" value="7" detail="2 need attention" icon={FileClock} /><Metric label="Critical alerts" value="1" detail="Water reading · Zone A" icon={AlertTriangle} /><Metric label="Resolved today" value="5" detail="Sample shift activity" icon={CheckCircle2} /></div>
      <section><SectionHeading title="Complaint queue" detail="Example field cases · not connected to a live department." /><div className="overflow-x-auto rounded-lg border border-border bg-surface"><table className="w-full min-w-[760px] text-left text-sm"><thead className="bg-muted text-xs uppercase text-muted-foreground"><tr>{["ID", "Issue", "Location", "Priority", "Status", "Received"].map((heading) => <th key={heading} className="px-4 py-3 font-semibold">{heading}</th>)}</tr></thead><tbody className="divide-y divide-border">{WORKER_CASES.map((item) => <tr key={item.id}><td className="px-4 py-4 font-semibold text-primary">{item.id}</td><td className="px-4 py-4 text-foreground">{item.issue}</td><td className="px-4 py-4 text-muted-foreground">{item.location}</td><td className="px-4 py-4"><StatusChip tone={item.priority === "High" ? "warning" : "neutral"}>{item.priority}</StatusChip></td><td className="px-4 py-4 text-foreground">{item.status}</td><td className="px-4 py-4 text-muted-foreground">{item.time}</td></tr>)}</tbody></table></div></section>
      <div className="grid gap-5 lg:grid-cols-2"><section className="map-surface p-5"><div className="rounded-md bg-surface p-4"><h2 className="font-semibold text-foreground">Field map preview</h2><p className="mt-1 text-sm text-muted-foreground">Sample locations · live mapping not connected</p><div className="mt-4 flex gap-2"><span className="rounded-full bg-warning/15 px-3 py-1 text-xs text-warning">3 open reports</span><span className="rounded-full bg-info/10 px-3 py-1 text-xs text-info">1 sensor alert</span></div></div></section><section className="surface-panel p-5"><SectionHeading title="Audit timeline" /><div className="grid gap-3">{["Complaint received", "Worker assigned", "Review pending"].map((step, index) => <div key={step} className="flex items-center gap-3"><span className={`grid size-7 place-items-center rounded-full ${index < 2 ? "bg-success/10 text-success" : "bg-muted text-muted-foreground"}`}>{index < 2 ? <Check className="size-4" /> : <Clock3 className="size-4" />}</span><p className="text-sm text-foreground">{step}</p></div>)}</div></section></div>
    </div>
  );
}

function AdminDashboard() {
  return (
    <div className="space-y-7"><PageIntro {...PAGE_CATALOG["admin-dashboard"]} action={<StatusChip tone="warning">Sample metrics · view only</StatusChip>} /><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"><Metric label="Active users" value="1,248" detail="Sample platform count" icon={UsersRound} /><Metric label="Requests today" value="326" detail="Across service areas" icon={FileText} /><Metric label="Resolved cases" value="84%" detail="Sample completion rate" icon={CheckCircle2} /><Metric label="Connected devices" value="128" detail="Demo sensor network" icon={Wifi} /></div><div className="grid gap-5 lg:grid-cols-2"><section><SectionHeading title="Platform areas" detail="Administrative modules shown as a prototype." /><div className="grid gap-3 sm:grid-cols-2">{["Users and workers", "Service catalog", "AI agents", "API integrations", "Connected devices", "Audit activity"].map((item) => <div key={item} className="surface-panel flex items-center justify-between p-4"><span className="font-medium text-foreground">{item}</span><ChevronRight className="size-4 text-muted-foreground" /></div>)}</div></section><section className="surface-panel p-5"><SectionHeading title="System health" detail="Sample integration statuses." /><div className="grid gap-3">{["AI assistant", "Document OCR", "Speech services", "Community sensors"].map((item, index) => <div key={item} className="flex items-center justify-between border-b border-border pb-3 last:border-0"><span className="text-sm text-foreground">{item}</span><StatusChip tone={index === 1 ? "warning" : "success"}>{index === 1 ? "Demo only" : "Operational demo"}</StatusChip></div>)}</div></section></div></div>
  );
}

function SystemStatusPage() {
  return (
    <div className="space-y-7"><PageIntro {...PAGE_CATALOG["system-status"]} action={<StatusChip tone="info">Runtime walkthrough · Demo</StatusChip>} /><section className="surface-panel p-5 sm:p-7"><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{ACTION_STEPS.map((step, index) => <div key={step} className="relative flex min-h-24 items-center gap-4 rounded-md bg-muted p-4"><span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary text-sm font-bold text-primary-foreground">{index + 1}</span><div><p className="font-semibold text-foreground">{step}</p><p className="mt-1 text-xs text-muted-foreground">{ACTION_STEP_DETAILS[index]}</p></div>{index < ACTION_STEPS.length - 1 ? <ArrowDownRight aria-hidden="true" className="absolute -bottom-3 right-4 z-10 size-5 text-primary sm:hidden" /> : null}</div>)}</div></section><section className="surface-soft flex flex-wrap items-center justify-between gap-4 p-5"><div><h2 className="font-display text-lg font-bold text-foreground">Human communication → verified result</h2><p className="mt-1 text-sm text-muted-foreground">The same runtime can serve a keyboard, web app, external app, service, or connected device.</p></div><Button asChild><Link to="/$page" params={{ page: "integrations" }}>Explore integration demo <ArrowRight aria-hidden="true" /></Link></Button></section></div>
  );
}

function AgentsPage() {
  return (
    <div className="space-y-7"><PageIntro {...PAGE_CATALOG.agents} action={<StatusChip tone="neutral">Sample agent directory</StatusChip>} /><div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{AGENT_SAMPLES.map((agent) => <article key={agent.name} className="surface-panel flex min-h-56 flex-col p-5"><div className="flex items-start justify-between gap-3"><ServiceIcon name="badge" /><StatusChip tone="success">Online demo</StatusChip></div><h2 className="mt-4 font-display text-lg font-bold text-foreground">{agent.name}</h2><p className="mt-2 flex-1 text-sm leading-6 text-muted-foreground">{agent.description}</p><div className="mt-4 border-t border-border pt-3"><p className="text-xs font-semibold uppercase text-muted-foreground">Available tools</p><p className="mt-1 text-sm text-foreground">{agent.tools}</p></div></article>)}</div><p className="text-xs text-muted-foreground">Agent names and capabilities are demonstration content; no automated actions are connected.</p></div>
  );
}

function ModelGatewayPage() {
  const models = [
    ["Language assistant", "LLM", "Demo provider", "—", "Enabled"],
    ["Speech recognition", "ASR", "Browser preview", "—", "Demo only"],
    ["Voice response", "TTS", "Browser preview", "—", "Demo only"],
    ["Document reading", "OCR", "Not connected", "—", "Unavailable"],
    ["Image understanding", "Vision", "Not connected", "—", "Unavailable"],
    ["Language translation", "Translation", "Demo provider", "—", "Enabled"],
  ];
  return (
    <div className="space-y-7"><PageIntro {...PAGE_CATALOG["model-gateway"]} action={<StatusChip tone="warning">No live AI provider</StatusChip>} /><section><SectionHeading title="Model services" detail="Presentation-only capabilities and connection states." /><div className="overflow-x-auto rounded-lg border border-border bg-surface"><table className="w-full min-w-[680px] text-left text-sm"><thead className="bg-muted text-xs uppercase text-muted-foreground"><tr>{["Service", "Type", "Provider", "Latency", "Status"].map((heading) => <th key={heading} className="px-4 py-3 font-semibold">{heading}</th>)}</tr></thead><tbody className="divide-y divide-border">{models.map(([name, type, provider, latency, status]) => <tr key={name}><td className="px-4 py-4 font-semibold text-foreground">{name}</td><td className="px-4 py-4 text-muted-foreground">{type}</td><td className="px-4 py-4 text-muted-foreground">{provider}</td><td className="px-4 py-4 text-muted-foreground">{latency}</td><td className="px-4 py-4"><StatusChip tone={status === "Enabled" ? "success" : "neutral"}>{status}</StatusChip></td></tr>)}</tbody></table></div></section></div>
  );
}

function ActivityPage() {
  const events = ["Voice request received", "Language detected: Telugu + English", "Intent detected: WATER_COMPLAINT", "Civic Agent selected", "Review and permission required", "Complaint workflow opened"];
  return (
    <div className="space-y-7"><PageIntro {...PAGE_CATALOG.activity} action={<StatusChip tone="neutral">Sample timeline</StatusChip>} /><section className="surface-panel p-5 sm:p-7"><SectionHeading title="Water complaint · WTR-2026-00481" detail="A demonstration activity trail showing the steps before and after a citizen action." /><ol className="grid gap-0">{events.map((event, index) => <li key={event} className="relative flex gap-4 pb-6 last:pb-0"><span className={`relative z-10 grid size-9 shrink-0 place-items-center rounded-full ${index < 3 ? "bg-success/10 text-success" : "bg-secondary text-primary"}`}>{index < 3 ? <Check aria-hidden="true" className="size-4" /> : <Activity aria-hidden="true" className="size-4" />}</span>{index < events.length - 1 ? <span className="absolute bottom-0 left-[17px] top-9 w-px bg-border" /> : null}<div className="pt-1"><p className="font-semibold text-foreground">{event}</p><p className="mt-1 text-xs text-muted-foreground">10:42 AM · Demo event</p></div></li>)}</ol></section><Button asChild variant="outline"><Link to="/tracking">Open request tracking <ArrowRight aria-hidden="true" /></Link></Button></div>
  );
}

function ProfilePage() {
  return (
    <div className="space-y-7"><PageIntro {...PAGE_CATALOG.profile} /><section className="surface-panel max-w-3xl p-5 sm:p-7"><div className="mb-6 flex items-center gap-4"><span className="grid size-14 place-items-center rounded-full bg-secondary text-primary"><UsersRound aria-hidden="true" className="size-6" /></span><div><h2 className="font-display text-xl font-bold text-foreground">Kavya Reddy</h2><p className="text-sm text-muted-foreground">Citizen profile · demonstration account</p></div></div><div className="grid gap-4 sm:grid-cols-2"><div><FieldLabel htmlFor="profile-phone">Phone</FieldLabel><Input id="profile-phone" defaultValue="+91 98765 00000" /></div><div><FieldLabel htmlFor="profile-email">Email</FieldLabel><Input id="profile-email" type="email" defaultValue="kavya@example.test" /></div><div><FieldLabel htmlFor="profile-language">Preferred language</FieldLabel><select id="profile-language" className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground"><option>English</option><option>తెలుగు</option><option>हिन्दी</option></select></div><div><FieldLabel htmlFor="profile-location">Location permission</FieldLabel><Input id="profile-location" defaultValue="Ask before sharing" readOnly /></div></div><p className="mt-5 text-xs text-muted-foreground">Example profile details are not linked to an account and are not saved.</p></section><Button asChild variant="outline"><Link to="/$page" params={{ page: "settings" }}>Profile and privacy settings <ArrowRight aria-hidden="true" /></Link></Button></div>
  );
}

function SettingsPage() {
  const [saved, setSaved] = useState(false);
  return (
    <div className="space-y-7"><PageIntro {...PAGE_CATALOG.settings} /><div className="grid gap-5 lg:grid-cols-2"><section className="surface-panel p-5"><SectionHeading title="Language" detail="Choose a preferred language for the interface." /><select aria-label="Interface language" className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground"><option>English</option><option>తెలుగు</option><option>हिन्दी</option></select><p className="mt-3 text-sm text-muted-foreground">Code-mixed requests such as “Income certificate ki office ekkada?” are supported in the demo.</p></section><section className="surface-panel p-5"><SectionHeading title="Privacy and permission" detail="AI OS should ask before using sensitive details." /><div className="grid gap-4"><div className="flex items-center justify-between gap-3"><div><p className="font-medium text-foreground">Ask before sharing location</p><p className="text-sm text-muted-foreground">Location is not attached automatically.</p></div><Switch defaultChecked aria-label="Ask before sharing location" /></div><div className="flex items-center justify-between gap-3"><div><p className="font-medium text-foreground">Request confirmation before submit</p><p className="text-sm text-muted-foreground">Review details before an action.</p></div><Switch defaultChecked aria-label="Confirm before submitting actions" /></div><div className="flex items-center justify-between gap-3"><div><p className="font-medium text-foreground">Service updates</p><p className="text-sm text-muted-foreground">Notification integration is a demo.</p></div><Switch aria-label="Service updates" /></div></div></section></div><Button onClick={() => setSaved(true)}><Check aria-hidden="true" /> Save preferences</Button>{saved ? <p role="status" className="text-sm text-success">Preferences updated for this preview.</p> : null}</div>
  );
}

function UnavailablePage({ page }: { page: PageId }) {
  const metadata = PAGE_CATALOG[page];
  return <div className="space-y-6"><PageIntro {...metadata} /><section className="surface-soft p-6"><p className="text-sm text-muted-foreground">This page is represented with sample information in this prototype.</p></section></div>;
}
