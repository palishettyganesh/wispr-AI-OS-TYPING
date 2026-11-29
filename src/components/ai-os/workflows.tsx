import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  CircleAlert,
  Clock3,
  FileCheck2,
  FileText,
  MapPin,
  Mic,
  ShieldCheck,
  Upload,
  Volume2,
  Waves,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { FieldLabel, PageIntro, SectionHeading, ServiceIcon, StatusChip, Waveform } from "@/components/ai-os/ui";

const applicationSteps = ["Service", "Eligibility", "Documents", "Review & submit"];
const complaintSteps = ["Issue", "Location", "Evidence", "Confirmation"];

function StepProgress({ steps, current }: { steps: readonly string[]; current: number }) {
  return (
    <section className="surface-panel p-4 sm:p-5" aria-label={`Step ${current + 1} of ${steps.length}`}>
      <div className="mb-3 flex items-center justify-between gap-3"><p className="text-sm font-semibold text-foreground">Step {current + 1} of {steps.length}</p><p className="text-sm text-muted-foreground">{steps[current]}</p></div>
      <Progress value={((current + 1) / steps.length) * 100} aria-label={`Progress: step ${current + 1} of ${steps.length}`} />
      <ol className="mt-4 grid grid-cols-4 gap-2">{steps.map((step, index) => <li key={step} className={`text-xs ${index === current ? "font-bold text-primary" : index < current ? "font-medium text-success" : "text-muted-foreground"}`}><span className="mr-1">{index < current ? "✓" : index + 1}</span>{step}</li>)}</ol>
    </section>
  );
}

function track(id: string) {
  window.sessionStorage.setItem("ai-os-tracking-id", id);
}

export function IncomeCertificateFlow() {
  const [step, setStep] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [checked, setChecked] = useState([false, false, false]);
  const [fileNames, setFileNames] = useState<string[]>([]);
  const [fullName, setFullName] = useState("Kavya Reddy");
  const [address, setAddress] = useState("Ward 12 · Lake Road");
  const fileInput = useRef<HTMLInputElement>(null);

  function continueStep() {
    setStep((current) => Math.min(current + 1, applicationSteps.length - 1));
  }

  if (submitted) {
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="surface-panel p-6 text-center sm:p-9">
          <span className="mx-auto grid size-14 place-items-center rounded-full bg-success/10 text-success"><CheckCircle2 aria-hidden="true" className="size-7" /></span>
          <p className="mt-5 text-xs font-bold uppercase text-success">Application submitted · Demo</p>
          <h1 className="mt-2 font-display text-3xl font-extrabold text-foreground">Your application is ready</h1>
          <p className="mt-3 text-muted-foreground">The request was added to this demonstration flow. It was not sent to a government system.</p>
          <div className="mx-auto mt-6 max-w-sm rounded-md bg-muted p-4"><p className="text-xs font-semibold uppercase text-muted-foreground">Application ID</p><p className="mt-1 font-display text-xl font-bold text-primary">INC-2026-00124</p><div className="mt-3"><StatusChip tone="success">Submitted</StatusChip></div></div>
          <div className="mt-6 flex flex-wrap justify-center gap-3"><Button asChild onClick={() => track("INC-2026-00124")}><Link to="/tracking">Track application <ArrowRight aria-hidden="true" /></Link></Button><Button asChild variant="outline"><Link to="/$page" params={{ page: "assistant" }}>Back to AI Assistant</Link></Button></div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <PageIntro eyebrow="Guided application · Demo" title="Income Certificate" description="A simple four-step guide to prepare an income certificate request." action={<StatusChip tone="neutral">No live submission</StatusChip>} />
      <StepProgress steps={applicationSteps} current={step} />

      {step === 0 ? <section className="surface-panel p-5 sm:p-7"><div className="flex items-start gap-4"><ServiceIcon name="file" /><div><h2 className="font-display text-xl font-bold text-foreground">What this certificate is for</h2><p className="mt-2 max-w-2xl leading-7 text-muted-foreground">An income certificate can be requested as proof of household income for public benefits and other applications. Exact requirements vary by location.</p></div></div><div className="mt-6 grid gap-3 sm:grid-cols-3"><div className="rounded-md bg-muted p-4"><p className="text-xs font-semibold uppercase text-muted-foreground">Typical time</p><p className="mt-1 font-semibold text-foreground">Varies by office</p></div><div className="rounded-md bg-muted p-4"><p className="text-xs font-semibold uppercase text-muted-foreground">You may need</p><p className="mt-1 font-semibold text-foreground">Identity and income proof</p></div><div className="rounded-md bg-muted p-4"><p className="text-xs font-semibold uppercase text-muted-foreground">Your control</p><p className="mt-1 font-semibold text-foreground">Review before submit</p></div></div><Button className="mt-6" onClick={continueStep}>Continue <ArrowRight aria-hidden="true" /></Button></section> : null}

      {step === 1 ? <section className="surface-panel p-5 sm:p-7"><SectionHeading title="Eligibility checklist" detail="Use this checklist to prepare; the official authority determines eligibility." /><div className="grid gap-3">{["I can provide identity proof", "I can provide proof of current address", "I understand income criteria differ by program"].map((item, index) => <label key={item} htmlFor={`eligible-${index}`} className="flex cursor-pointer items-start gap-3 rounded-md bg-muted p-4"><Checkbox id={`eligible-${index}`} checked={checked[index] ?? false} onCheckedChange={(value) => setChecked((items) => items.map((itemChecked, itemIndex) => itemIndex === index ? value === true : itemChecked))} /><span><span className="block font-medium text-foreground">{item}</span><span className="mt-1 block text-sm text-muted-foreground">This is a preparation prompt, not an official eligibility decision.</span></span></label>)}</div><div className="mt-6 flex flex-wrap gap-3"><Button variant="outline" onClick={() => setStep(0)}><ArrowLeft aria-hidden="true" /> Back</Button><Button onClick={continueStep}>Continue <ArrowRight aria-hidden="true" /></Button></div></section> : null}

      {step === 2 ? <section className="surface-panel p-5 sm:p-7"><SectionHeading title="Documents" detail="Add a sample file or continue with the example documents." /><div className="grid gap-3 sm:grid-cols-3">{["Identity proof", "Address proof", "Income proof"].map((item, index) => <div key={item} className="rounded-md bg-muted p-4"><span className="grid size-8 place-items-center rounded-full bg-surface text-primary">{index + 1}</span><p className="mt-3 font-semibold text-foreground">{item}</p><p className="mt-1 text-xs text-muted-foreground">{fileNames[index] ?? "Sample document ready"}</p></div>)}</div><div className="mt-5 flex flex-wrap items-center gap-3"><Button type="button" variant="outline" onClick={() => fileInput.current?.click()}><Upload aria-hidden="true" /> Upload document</Button><input ref={fileInput} className="sr-only" type="file" multiple accept="image/*,.pdf" onChange={(event) => setFileNames((names) => [...names, ...Array.from(event.currentTarget.files ?? []).map((file) => file.name)])} aria-label="Upload identity, address or income proof" /><span className="text-sm text-muted-foreground">OCR extraction is a visual demo; uploaded files stay in this preview.</span></div><div className="mt-5 rounded-md border border-info/25 bg-info/10 p-4"><p className="flex items-center gap-2 text-sm font-semibold text-info"><FileText aria-hidden="true" className="size-4" /> Sample OCR preview</p><p className="mt-2 text-sm text-foreground">Name: Kavya Reddy · Document type: Identity proof · Review each field before using it.</p></div><div className="mt-6 flex flex-wrap gap-3"><Button variant="outline" onClick={() => setStep(1)}><ArrowLeft aria-hidden="true" /> Back</Button><Button onClick={continueStep}>Review details <ArrowRight aria-hidden="true" /></Button></div></section> : null}

      {step === 3 ? <section className="surface-panel p-5 sm:p-7"><SectionHeading title="Review & submit" detail="Check the example details before confirming this demo request." /><div className="grid gap-4 sm:grid-cols-2"><div><FieldLabel htmlFor="certificate-name">Applicant name</FieldLabel><Input id="certificate-name" value={fullName} onChange={(event) => setFullName(event.currentTarget.value)} /></div><div><FieldLabel htmlFor="certificate-address">Address</FieldLabel><Input id="certificate-address" value={address} onChange={(event) => setAddress(event.currentTarget.value)} /></div><div><FieldLabel htmlFor="certificate-purpose">Purpose</FieldLabel><Input id="certificate-purpose" defaultValue="Public benefit application" /></div><div><FieldLabel htmlFor="certificate-documents">Documents</FieldLabel><Input id="certificate-documents" value={fileNames.length > 0 ? fileNames.join(", ") : "Identity · address · income proof"} readOnly /></div></div><div className="mt-5 flex items-start gap-3 rounded-md bg-warning/10 p-4"><CircleAlert aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-warning" /><p className="text-sm leading-6 text-foreground">This is a local demo confirmation. No application is sent to a government service.</p></div><div className="mt-6 flex flex-wrap gap-3"><Button variant="outline" onClick={() => setStep(2)}><ArrowLeft aria-hidden="true" /> Edit documents</Button><Button onClick={() => setSubmitted(true)}>Submit application <ArrowRight aria-hidden="true" /></Button></div></section> : null}
      <p className="text-xs text-muted-foreground">Requirements and processing times shown here are examples. Check your local authority’s current guidance.</p>
    </div>
  );
}

export function ComplaintFlow() {
  const [step, setStep] = useState(0);
  const [issue, setIssue] = useState("Water");
  const [description, setDescription] = useState("Water supply problem on our street.");
  const [location, setLocation] = useState("Ward 12 · Lake Road");
  const [photo, setPhoto] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const department = issue === "Water" ? "Municipal Water Department" : issue === "Streetlight" ? "Local Public Works Department" : "Civic Services Department";
  const complaintId = issue === "Water" ? "WTR-2026-00482" : "CIV-2026-00482";

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
  }

  if (submitted) {
    return (
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="surface-panel p-6 text-center sm:p-9"><span className="mx-auto grid size-14 place-items-center rounded-full bg-success/10 text-success"><CheckCircle2 aria-hidden="true" className="size-7" /></span><p className="mt-5 text-xs font-bold uppercase text-success">Complaint submitted · Demo</p><h1 className="mt-2 font-display text-3xl font-extrabold text-foreground">Your report is ready</h1><p className="mt-3 text-muted-foreground">A sample complaint was created for this preview. It was not sent to a department.</p><div className="mx-auto mt-6 grid max-w-xl gap-3 text-left sm:grid-cols-2"><div className="rounded-md bg-muted p-4"><p className="text-xs text-muted-foreground">Complaint ID</p><p className="mt-1 font-bold text-primary">{complaintId}</p></div><div className="rounded-md bg-muted p-4"><p className="text-xs text-muted-foreground">Department</p><p className="mt-1 font-semibold text-foreground">{department}</p></div><div className="rounded-md bg-muted p-4"><p className="text-xs text-muted-foreground">Location</p><p className="mt-1 font-semibold text-foreground">{location}</p></div><div className="rounded-md bg-muted p-4"><p className="text-xs text-muted-foreground">Priority · Status</p><p className="mt-1 font-semibold text-foreground">Normal · Submitted</p></div></div><div className="mt-6 flex flex-wrap justify-center gap-3"><Button asChild onClick={() => track(complaintId)}><Link to="/tracking">Track complaint <ArrowRight aria-hidden="true" /></Link></Button><Button asChild variant="outline"><Link to="/$page" params={{ page: "dashboard" }}>Open dashboard</Link></Button></div></div>
        <section className="surface-panel p-5"><SectionHeading title="Request timeline" /><div className="grid gap-3 sm:grid-cols-3">{["Complaint submitted", "Department assigned", "Worker reviewing"].map((item, index) => <div key={item} className="flex items-center gap-3"><span className={`grid size-8 place-items-center rounded-full ${index === 0 ? "bg-success/10 text-success" : "bg-muted text-muted-foreground"}`}>{index === 0 ? <Check className="size-4" /> : <Clock3 className="size-4" />}</span><span className="text-sm text-foreground">{item}</span></div>)}</div></section>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <PageIntro eyebrow="Civic issue report · Demo" title="Report a local issue" description="Share what happened, where it is and any evidence you want to include." action={<StatusChip tone="neutral">No live dispatch</StatusChip>} />
      <StepProgress steps={complaintSteps} current={step} />
      <form className="surface-panel p-5 sm:p-7" onSubmit={submit}>
        {step === 0 ? <div><SectionHeading title="What is the issue?" detail="Choose the closest type and describe it in your own words." /><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{["Water", "Garbage", "Streetlight", "Roads", "Drainage", "Electricity", "Public safety", "Other"].map((item) => <button key={item} type="button" className={`min-h-12 rounded-md border px-3 text-left text-sm font-semibold transition ${issue === item ? "border-primary bg-secondary text-secondary-foreground" : "border-border bg-background text-foreground hover:bg-muted"}`} aria-pressed={issue === item} onClick={() => setIssue(item)}>{item}</button>)}</div><div className="mt-5"><FieldLabel htmlFor="complaint-description">Describe the issue</FieldLabel><Textarea id="complaint-description" value={description} onChange={(event) => setDescription(event.currentTarget.value)} className="min-h-28" placeholder="Tell us what happened…" /><div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground"><Mic aria-hidden="true" className="size-4" />Voice description is shown as a demo; type your description here.</div></div><Button type="button" className="mt-6" onClick={() => setStep(1)}>Continue to location <ArrowRight aria-hidden="true" /></Button></div> : null}

        {step === 1 ? <div><SectionHeading title="Where is it?" detail="Confirm the location before continuing." /><div className="grid gap-5 lg:grid-cols-[0.8fr_1.2fr]"><div><FieldLabel htmlFor="complaint-location">Issue location</FieldLabel><Input id="complaint-location" value={location} onChange={(event) => setLocation(event.currentTarget.value)} /><Button type="button" variant="outline" className="mt-3" onClick={() => setLocation("Ward 12 · Lake Road")}><MapPin aria-hidden="true" /> Use sample location</Button><p className="mt-3 text-xs text-muted-foreground">Location access is not requested; edit the sample address if needed.</p></div><div className="map-surface flex items-end p-4"><span className="rounded-md bg-surface px-3 py-2 text-sm font-semibold text-foreground"><MapPin className="mr-2 inline size-4 text-primary" />{location || "Choose a location"}</span></div></div><div className="mt-6 flex flex-wrap gap-3"><Button type="button" variant="outline" onClick={() => setStep(0)}><ArrowLeft aria-hidden="true" /> Back</Button><Button type="button" onClick={() => setStep(2)}>Continue to evidence <ArrowRight aria-hidden="true" /></Button></div></div> : null}

        {step === 2 ? <div><SectionHeading title="Add evidence" detail="A photo can help explain the issue, but it is optional." /><div className="rounded-md border border-dashed border-border bg-muted/50 p-7 text-center"><span className="mx-auto grid size-12 place-items-center rounded-md bg-surface text-primary"><Upload aria-hidden="true" className="size-5" /></span><p className="mt-3 font-semibold text-foreground">Add a photo of the issue</p><p className="mt-1 text-sm text-muted-foreground">Choose an image from this device. It stays in the preview.</p><Button type="button" variant="outline" className="mt-4" onClick={() => fileInput.current?.click()}>Choose photo</Button><input ref={fileInput} className="sr-only" type="file" accept="image/*" capture="environment" onChange={(event) => setPhoto(event.currentTarget.files?.[0]?.name ?? "")} aria-label="Choose an issue photo" />{photo ? <p className="mt-3 text-sm text-success">Selected: {photo}</p> : null}</div><div className="mt-6 flex flex-wrap gap-3"><Button type="button" variant="outline" onClick={() => setStep(1)}><ArrowLeft aria-hidden="true" /> Back</Button><Button type="button" onClick={() => setStep(3)}>Review report <ArrowRight aria-hidden="true" /></Button></div></div> : null}

        {step === 3 ? <div><SectionHeading title="Review before submitting" detail="Check each detail. You can go back and edit anything." /><div className="grid gap-3 sm:grid-cols-2"><div className="rounded-md bg-muted p-4"><p className="text-xs text-muted-foreground">Issue</p><p className="mt-1 font-semibold text-foreground">{issue}</p></div><div className="rounded-md bg-muted p-4"><p className="text-xs text-muted-foreground">Department</p><p className="mt-1 font-semibold text-foreground">{department}</p></div><div className="rounded-md bg-muted p-4"><p className="text-xs text-muted-foreground">Location</p><p className="mt-1 font-semibold text-foreground">{location}</p></div><div className="rounded-md bg-muted p-4"><p className="text-xs text-muted-foreground">Evidence</p><p className="mt-1 font-semibold text-foreground">{photo || "No photo attached"}</p></div><div className="rounded-md bg-muted p-4 sm:col-span-2"><p className="text-xs text-muted-foreground">Description</p><p className="mt-1 font-semibold text-foreground">{description || "No description added"}</p></div></div><div className="mt-5 flex items-start gap-3 rounded-md bg-warning/10 p-4"><CircleAlert aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-warning" /><p className="text-sm leading-6 text-foreground">This confirmation creates a sample tracking record only. Nothing is sent to a real department.</p></div><div className="mt-6 flex flex-wrap gap-3"><Button type="button" variant="outline" onClick={() => setStep(2)}><ArrowLeft aria-hidden="true" /> Edit report</Button><Button type="submit">Confirm & submit <Check aria-hidden="true" /></Button></div></div> : null}
      </form>
    </div>
  );
}

const trackingTimeline = [
  { title: "Complaint submitted", detail: "Your request was received", complete: true },
  { title: "Department assigned", detail: "Sent to the relevant service team", complete: true },
  { title: "Worker reviewing", detail: "The field team is reviewing the report", complete: true },
  { title: "Action taken", detail: "Work update will appear here", complete: false },
  { title: "Verified", detail: "Resolution will be checked", complete: false },
  { title: "Resolved", detail: "You will see the final status here", complete: false },
];

export function TrackingPage() {
  const [requestId, setRequestId] = useState("WTR-2026-00481");
  const [trackedId, setTrackedId] = useState("WTR-2026-00481");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const savedId = window.sessionStorage.getItem("ai-os-tracking-id");
    if (savedId) {
      setRequestId(savedId);
      setTrackedId(savedId);
      window.sessionStorage.removeItem("ai-os-tracking-id");
    }
  }, []);

  function searchRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextId = requestId.trim();
    if (nextId) {
      setTrackedId(nextId);
      setNotice("Showing a sample timeline for this request ID.");
    }
  }

  function listenToStatus() {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(new SpeechSynthesisUtterance(`Request ${trackedId}. Department assigned. Worker reviewing.`));
      setNotice("Reading the sample request status aloud.");
      return;
    }
    setNotice("Voice playback is not available in this browser.");
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <PageIntro eyebrow="Request status" title="Track a request" description="Follow a service request from submission through department review and resolution." action={<StatusChip tone="info">Sample tracker</StatusChip>} />
      <form onSubmit={searchRequest} className="surface-panel flex flex-col gap-3 p-4 sm:flex-row"><Input aria-label="Request ID" placeholder="Enter request ID" value={requestId} onChange={(event) => setRequestId(event.currentTarget.value)} /><Button type="submit">Track request <ArrowRight aria-hidden="true" /></Button></form>
      {notice ? <p role="status" className="text-sm text-primary">{notice}</p> : null}
      <section className="surface-panel p-5 sm:p-7"><div className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-xs font-semibold uppercase text-muted-foreground">Request ID</p><h2 className="mt-1 font-display text-2xl font-bold text-primary">{trackedId}</h2><p className="mt-2 text-sm text-muted-foreground">{trackedId.startsWith("INC") ? "Income Certificate · Revenue Service Centre" : "Water complaint · Municipal Water Department"}</p></div><div className="flex flex-wrap items-center gap-2"><StatusChip tone="info">Worker reviewing</StatusChip><Button type="button" variant="outline" onClick={listenToStatus}><Volume2 aria-hidden="true" /> Listen to status</Button></div></div><ol className="mt-8 grid gap-0">{trackingTimeline.map((item, index) => <li key={item.title} className="relative flex gap-4 pb-7 last:pb-0"><span className={`relative z-10 grid size-10 shrink-0 place-items-center rounded-full ${item.complete ? "bg-success/10 text-success" : "bg-muted text-muted-foreground"}`}>{item.complete ? <Check aria-hidden="true" className="size-5" /> : <span className="text-sm font-semibold">{index + 1}</span>}</span>{index < trackingTimeline.length - 1 ? <span className={`absolute bottom-0 left-[19px] top-10 w-px ${item.complete ? "bg-success/40" : "bg-border"}`} /> : null}<div className="pt-1"><p className={`font-semibold ${item.complete ? "text-foreground" : "text-muted-foreground"}`}>{item.title}</p><p className="mt-1 text-sm text-muted-foreground">{item.detail}</p>{index === 0 ? <p className="mt-1 text-xs text-muted-foreground">Today · 10:42 AM</p> : null}</div></li>)}</ol></section>
      <div className="grid gap-4 sm:grid-cols-2"><div className="surface-soft flex items-start gap-3 p-4"><ShieldCheck aria-hidden="true" className="mt-0.5 size-5 text-primary" /><p className="text-sm leading-6 text-muted-foreground">Only continue with a request ID you recognize. This demo tracker does not contact a department.</p></div><div className="surface-soft flex items-start gap-3 p-4"><Waves aria-hidden="true" className="mt-0.5 size-5 text-primary" /><p className="text-sm leading-6 text-muted-foreground">Status updates, worker assignment and resolution are sample events for this prototype.</p></div></div>
      <Button asChild variant="outline"><Link to="/$page" params={{ page: "dashboard" }}>Back to citizen dashboard <ArrowRight aria-hidden="true" /></Link></Button>
    </div>
  );
}