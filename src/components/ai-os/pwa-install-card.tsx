import { useEffect, useState } from "react";
import { Download, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

type InstallChoice = { outcome: "accepted" | "dismissed"; platform: string };

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<InstallChoice>;
};

export function PwaInstallCard() {
  const [visible, setVisible] = useState(true);
  const [promptEvent, setPromptEvent] = useState<InstallPromptEvent | null>(null);
  const [offlineReady, setOfflineReady] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const handleInstallPrompt = (event: Event) => {
      event.preventDefault();
      setPromptEvent(event as InstallPromptEvent);
    };
    const handleInstalled = () => {
      setPromptEvent(null);
      setNotice("AI OS is installed on this device.");
      setVisible(false);
    };

    window.addEventListener("beforeinstallprompt", handleInstallPrompt);
    window.addEventListener("appinstalled", handleInstalled);

    if ("serviceWorker" in navigator) {
      void navigator.serviceWorker.register("/sw.js")
        .then(() => setOfflineReady(true))
        .catch(() => setOfflineReady(false));
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", handleInstallPrompt);
      window.removeEventListener("appinstalled", handleInstalled);
    };
  }, []);

  async function installApp() {
    if (!promptEvent) {
      setNotice("Install is not available here right now. Try your browser’s Add to Home Screen option.");
      return;
    }
    await promptEvent.prompt();
    const choice = await promptEvent.userChoice;
    setPromptEvent(null);
    if (choice.outcome === "accepted") {
      setVisible(false);
      return;
    }
    setNotice("You can install AI OS later from this device.");
  }

  if (!visible && !notice) return null;

  return (
    <section className="surface-panel flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between" aria-labelledby="install-ai-os-title">
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-md bg-secondary text-primary"><Download aria-hidden="true" className="size-5" /></span>
        <div>
          <h2 id="install-ai-os-title" className="font-display font-bold text-foreground">Install AI OS</h2>
          <p className="mt-1 text-sm text-muted-foreground">Get faster access to AI OS from your device.</p>
          <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground"><ShieldCheck aria-hidden="true" className="size-3.5 text-success" />{offlineReady ? "Offline-friendly shell ready" : "Offline shell is preparing"}</p>
          {notice ? <p role="status" className="mt-2 text-sm text-primary">{notice}</p> : null}
        </div>
      </div>
      <div className="flex shrink-0 gap-2">
        <Button type="button" onClick={installApp}>Install</Button>
        {visible ? <Button type="button" variant="outline" onClick={() => setVisible(false)}>Later</Button> : null}
      </div>
    </section>
  );
}