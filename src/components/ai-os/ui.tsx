import type { ReactNode } from "react";
import {
  BadgeCheck,
  Building2,
  FileText,
  GraduationCap,
  House,
  Lightbulb,
  MapPin,
  Recycle,
  ShieldCheck,
  Droplets,
} from "lucide-react";

const serviceIcons = {
  file: FileText,
  badge: BadgeCheck,
  home: House,
  droplet: Droplets,
  light: Lightbulb,
  recycle: Recycle,
  road: MapPin,
  graduation: GraduationCap,
  id: ShieldCheck,
  office: Building2,
  pin: MapPin,
} as const;

export type ServiceIconName = keyof typeof serviceIcons;

export function PageIntro({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <header className="page-heading">
      <div>
        <p className="page-eyebrow">{eyebrow}</p>
        <h1 className="page-title text-foreground">{title}</h1>
        <p className="mt-3 max-w-2xl text-base leading-7 text-muted-foreground">{description}</p>
      </div>
      {action}
    </header>
  );
}

export function SectionHeading({ title, detail, action }: { title: string; detail?: string; action?: ReactNode }) {
  return (
    <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 className="font-display text-lg font-bold text-foreground">{title}</h2>
        {detail ? <p className="mt-1 text-sm text-muted-foreground">{detail}</p> : null}
      </div>
      {action}
    </div>
  );
}

export function ServiceIcon({ name, className = "" }: { name: ServiceIconName; className?: string }) {
  const Icon = serviceIcons[name];
  return (
    <span className={`grid size-10 shrink-0 place-items-center rounded-md bg-secondary text-primary ${className}`}>
      <Icon aria-hidden="true" className="size-5" />
    </span>
  );
}

export function StatusChip({
  children,
  tone = "info",
}: {
  children: ReactNode;
  tone?: "success" | "warning" | "info" | "neutral";
}) {
  const toneClass = {
    success: "bg-success/10 text-success",
    warning: "bg-warning/15 text-warning",
    info: "bg-info/10 text-info",
    neutral: "bg-muted text-muted-foreground",
  }[tone];

  return (
    <span className={`inline-flex min-h-7 items-center gap-1.5 rounded-full px-2.5 text-xs font-semibold ${toneClass}`}>
      <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
      {children}
    </span>
  );
}

export function Metric({ label, value, detail, icon: Icon }: { label: string; value: string; detail: string; icon: typeof FileText }) {
  return (
    <div className="surface-panel flex min-h-32 flex-col justify-between p-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm text-muted-foreground">{label}</span>
        <Icon aria-hidden="true" className="size-4 text-primary" />
      </div>
      <div>
        <p className="font-display text-2xl font-bold text-foreground">{value}</p>
        <p className="mt-1 text-xs text-muted-foreground">{detail}</p>
      </div>
    </div>
  );
}

export function Waveform({ label = "Voice activity" }: { label?: string }) {
  return (
    <span className="flex h-8 items-center justify-center gap-1 text-current" role="img" aria-label={label}>
      {Array.from({ length: 17 }, (_, index) => (
        <span key={index} className="wave-bar" />
      ))}
    </span>
  );
}

export function FieldLabel({ children, htmlFor }: { children: ReactNode; htmlFor: string }) {
  return <label htmlFor={htmlFor} className="mb-2 block text-sm font-semibold text-foreground">{children}</label>;
}