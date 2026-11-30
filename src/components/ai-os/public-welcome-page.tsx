import { useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { ArrowRight, Bell, Camera, Check, Globe2, HeartHandshake, MapPin, Mic, ShieldCheck, Sparkles, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";

const androidPermissions = [
  { id: "microphone", label: "Microphone", purpose: "Voice requests", icon: Mic },
  { id: "camera", label: "Camera", purpose: "Document and issue photos", icon: Camera },
  { id: "location", label: "Location", purpose: "Nearby services and directions", icon: MapPin },
  { id: "notifications", label: "Notifications", purpose: "Request status updates", icon: Bell },
] as const;

type AndroidPermissionId = (typeof androidPermissions)[number]["id"];

export function PublicWelcomePage() {
  const navigate = useNavigate();
  const [language, setLanguage] = useState("English");
  const [guestCreated, setGuestCreated] = useState(false);
  const [grantedPermissions, setGrantedPermissions] = useState<AndroidPermissionId[]>([]);

  useEffect(() => {
    setGuestCreated(Boolean(window.sessionStorage.getItem("ai-os-guest")));
    const savedLanguage = window.sessionStorage.getItem("ai-os-language");
    if (savedLanguage) setLanguage(savedLanguage);
    try {
      const savedPermissions = JSON.parse(window.sessionStorage.getItem("ai-os-android-permissions") ?? "[]") as AndroidPermissionId[];
      setGrantedPermissions(savedPermissions.filter((permission) => androidPermissions.some((item) => item.id === permission)));
    } catch {
      window.sessionStorage.removeItem("ai-os-android-permissions");
    }
  }, []);

  function createGuestAccount() {
    const guestId = `guest-${Date.now().toString(36)}`;
    const guest = { id: guestId, displayName: "Guest Citizen", accountType: "GUEST", role: "CITIZEN" };
    window.sessionStorage.setItem("ai-os-guest", JSON.stringify(guest));
    window.sessionStorage.setItem("ai-os-language", language);
    setGuestCreated(true);
  }

  function setPermission(permission: AndroidPermissionId, allowed: boolean) {
    setGrantedPermissions((current) => {
      const next = allowed ? [...new Set([...current, permission])] : current.filter((item) => item !== permission);
      window.sessionStorage.setItem("ai-os-android-permissions", JSON.stringify(next));
      return next;
    });
  }

  function enterApplication(page: "home" | "assistant" | "integrations") {
    if (!guestCreated) createGuestAccount();
    window.sessionStorage.setItem("ai-os-language", language);
    void navigate({ to: "/$page", params: { page } });
  }

  return (
    <main className="welcome-page min-h-screen overflow-hidden bg-background text-foreground">
      <div className="welcome-orb welcome-orb-one" aria-hidden="true" />
      <div className="welcome-orb welcome-orb-two" aria-hidden="true" />
      <div className="relative mx-auto flex min-h-screen max-w-7xl flex-col px-5 py-5 sm:px-8 sm:py-7">
        <header className="flex items-center justify-between gap-4">
          <a href="/" className="flex items-center gap-3 text-foreground no-underline" aria-label="AI OS public access home">
            <span className="app-brand-mark"><Sparkles aria-hidden="true" className="size-5" /></span>
            <span><span className="block font-display text-lg font-extrabold">AI OS</span><span className="block text-[11px] text-muted-foreground">Public access prototype</span></span>
          </a>
          <label className="flex items-center gap-2 rounded-full border border-border bg-surface/80 px-3 py-2 text-sm shadow-sm">
            <Globe2 aria-hidden="true" className="size-4 text-primary" />
            <span className="sr-only">Choose language</span>
            <select className="max-w-28 bg-transparent text-foreground outline-none" value={language} onChange={(event) => setLanguage(event.currentTarget.value)}>
              <option>English</option><option>Telugu</option><option>Hindi</option>
            </select>
          </label>
        </header>

        <div className="grid flex-1 items-center gap-12 py-12 lg:grid-cols-[1.1fr_0.9fr] lg:py-16">
          <section className="welcome-copy max-w-2xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary/5 px-3 py-1.5 text-xs font-semibold text-primary"><span className="size-2 animate-pulse rounded-full bg-success" /> Open demo · No account required</div>
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-primary">From Human Communication to Intelligent Action</p>
            <h1 className="mt-4 font-display text-5xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">One AI.<br /><span className="text-primary">Every app.</span></h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-muted-foreground">One AI layer for the apps and services you use. Describe what you need and see how AI OS discovers a permitted action and returns the result.</p>

            {!guestCreated ? <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button size="lg" className="min-h-12" onClick={createGuestAccount}>Create guest account <ArrowRight aria-hidden="true" /></Button>
              <Button size="lg" variant="outline" className="min-h-12 bg-surface/70" onClick={() => enterApplication("integrations")}>Explore app integrations <Sparkles aria-hidden="true" /></Button>
            </div> : (
              <div className="mt-8 space-y-5 rounded-2xl border border-primary/20 bg-surface/85 p-5 shadow-lg backdrop-blur sm:p-6">
                <div className="flex items-start gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-full bg-success/10 text-success"><Check aria-hidden="true" className="size-5" /></span><div><h2 className="font-display text-lg font-bold">Guest citizen profile ready</h2><p className="mt-1 text-sm text-muted-foreground">Default user type: Citizen · Guest session · No password or personal details</p></div></div>
                <div><h3 className="font-semibold text-foreground">Android permission demo <span className="font-normal text-muted-foreground">· optional</span></h3><p className="mt-1 text-xs leading-5 text-muted-foreground">Choose what a future Android app could request. These buttons only simulate permission choices in this web prototype.</p></div>
                <div className="grid gap-2 sm:grid-cols-2">
                  {androidPermissions.map(({ id, label, purpose, icon: Icon }) => {
                    const allowed = grantedPermissions.includes(id);
                    return <div key={id} className="flex items-center gap-3 rounded-xl border border-border bg-background/75 p-3"><Icon aria-hidden="true" className="size-4 shrink-0 text-primary" /><div className="min-w-0 flex-1"><p className="text-sm font-semibold">{label}</p><p className="text-[11px] text-muted-foreground">{purpose}</p></div><Button size="sm" variant={allowed ? "secondary" : "outline"} onClick={() => setPermission(id, !allowed)}>{allowed ? "Allowed" : "Allow"}</Button></div>;
                  })}
                </div>
                <Button size="lg" className="min-h-12 w-full sm:w-auto" onClick={() => enterApplication("home")}>Enter as Guest Citizen <ArrowRight aria-hidden="true" /></Button>
                <p className="text-xs text-muted-foreground">You can skip every permission. In Android, the operating system asks at runtime when a feature needs access.</p>
              </div>
            )}
            {!guestCreated ? <p className="mt-4 text-sm text-muted-foreground">No password or personal details needed. Guest profile is stored only for this browser session.</p> : null}

            <div className="mt-10 grid gap-3 sm:grid-cols-3">
              <div className="flex items-start gap-3 rounded-xl border border-border/70 bg-surface/70 p-3 backdrop-blur"><ShieldCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-success" /><span className="text-xs leading-5 text-muted-foreground">Sample data stays in the demo</span></div>
              <div className="flex items-start gap-3 rounded-xl border border-border/70 bg-surface/70 p-3 backdrop-blur"><HeartHandshake aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" /><span className="text-xs leading-5 text-muted-foreground">Designed for clear next steps</span></div>
              <div className="flex items-start gap-3 rounded-xl border border-border/70 bg-surface/70 p-3 backdrop-blur"><Volume2 aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-info" /><span className="text-xs leading-5 text-muted-foreground">Explore voice and language concepts</span></div>
            </div>
          </section>

          <section className="welcome-preview mx-auto w-full max-w-lg" aria-label="AI OS sample preview">
            <div className="welcome-preview-card rounded-2xl border border-border/80 bg-surface/90 p-5 shadow-2xl backdrop-blur-xl sm:p-7">
              <div className="flex items-center justify-between border-b border-border pb-4"><div className="flex items-center gap-3"><span className="app-brand-mark size-10"><Sparkles aria-hidden="true" className="size-4" /></span><div><p className="font-semibold">AI OS Assistant</p><p className="text-xs text-muted-foreground">Ready when you are</p></div></div><span className="size-2 rounded-full bg-success" /></div>
              <div className="mt-6 space-y-4">
                <div className="rounded-xl border border-border bg-background/70 p-3"><p className="text-[11px] font-bold uppercase text-muted-foreground">Inside a browser</p><p className="mt-1 text-sm text-foreground">Selected text · “A sample paragraph from this page…”</p></div>
                <div className="max-w-[88%] rounded-2xl rounded-tl-sm bg-muted p-4"><p className="text-xs font-semibold text-muted-foreground">YOU</p><p className="mt-2 text-sm leading-6">“Translate this into Telugu.”</p></div>
                <div className="ml-auto max-w-[92%] rounded-2xl rounded-tr-sm bg-primary p-4 text-primary-foreground"><p className="text-xs font-semibold text-primary-foreground/70">AI OS</p><p className="mt-2 text-sm leading-6">Browser capability found. I’ll translate only the text you selected.</p><div className="mt-4 flex flex-wrap gap-2"><span className="rounded-full bg-primary-foreground/15 px-2.5 py-1 text-[11px]">Context permitted</span><span className="rounded-full bg-primary-foreground/15 px-2.5 py-1 text-[11px]">Result verified</span></div></div>
                <div className="flex items-center gap-2 rounded-xl border border-dashed border-border p-3 text-xs text-muted-foreground"><span className="grid size-7 place-items-center rounded-lg bg-secondary text-primary"><ShieldCheck aria-hidden="true" className="size-4" /></span>Only supported actions are available to AI OS.</div>
              </div>
              <Button variant="outline" className="mt-5 w-full" onClick={() => enterApplication("assistant")}>Open the assistant <ArrowRight aria-hidden="true" /></Button>
            </div>
            <p className="mt-4 text-center text-xs text-muted-foreground">Interactive prototype · Requests use sample data</p>
          </section>
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-border/70 pt-4 text-xs text-muted-foreground"><span>AI OS · Public demo workspace</span><span>Accessible entry · {language} selected</span></footer>
      </div>
    </main>
  );
}
