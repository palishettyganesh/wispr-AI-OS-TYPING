export const PAGE_CATALOG = {
  home: {
    title: "AI OS Workspace",
    description: "One interaction layer for apps, services, agents, and connected devices.",
    eyebrow: "Universal AI workspace",
    intro: "Start with a request. AI OS discovers the right capability and guides the action.",
  },
  login: {
    title: "Welcome to AI OS",
    description: "Public entry to a universal AI interaction layer for connected apps, services, agents, and devices.",
    eyebrow: "Public access",
    intro: "Enter the open demo without creating an account.",
  },
  assistant: {
    title: "AI OS Assistant",
    description: "Use text, voice, or shared context to ask AI OS for help across connected apps and services.",
    eyebrow: "Universal assistant",
    intro: "Tell AI OS what you need. We’ll find the right service and guide you through it.",
  },
  integrations: {
    title: "Integration Playground",
    description: "Explore how AI OS works across input tools, connected apps, and external services through shared context and declared capabilities.",
    eyebrow: "Universal Action Protocol · Demo",
    intro: "Select an integration level and follow a request from invocation through permission, action, and a verified result.",
  },
  government: {
    title: "Government Services",
    description: "Find certificates, report civic issues and explore public services in one place.",
    eyebrow: "Services directory",
    intro: "Search common services, see what to prepare and start a guided request.",
  },
  schemes: {
    title: "Banking & Schemes",
    description: "Explore public benefit schemes and see the documents commonly required to apply.",
    eyebrow: "Benefits and support",
    intro: "Browse sample schemes and check which ones may fit your situation.",
  },
  education: {
    title: "Education",
    description: "Explore scholarships, exams and education support with clear next steps.",
    eyebrow: "Learning support",
    intro: "Find education opportunities and understand the documents and dates to prepare.",
  },
  navigation: {
    title: "Purpose-aware Navigation",
    description: "Plan a visit around the service you need, with a checklist before you go.",
    eyebrow: "Plan a service visit",
    intro: "Start with your purpose. AI OS connects the service, office and preparation list.",
  },
  documents: {
    title: "Documents",
    description: "Review a private document vault and organize files for public service applications.",
    eyebrow: "Your document vault",
    intro: "Keep the documents used in guided applications organized in one private place.",
  },
  contacts: {
    title: "Contacts",
    description: "Find personal and service contacts for common civic and community needs.",
    eyebrow: "People and services",
    intro: "Reach a trusted contact or find the right public service team.",
  },
  emergency: {
    title: "Emergency Help",
    description: "Reach emergency services and trusted contacts quickly from one accessible screen.",
    eyebrow: "Quick assistance",
    intro: "Use the emergency number or reach a trusted contact. Demo links do not dispatch help automatically.",
  },
  accessibility: {
    title: "Accessibility",
    description: "Adjust communication and reading preferences for a more accessible civic experience.",
    eyebrow: "Your experience",
    intro: "Choose how AI OS communicates and review the controls available in this prototype.",
  },
  community: {
    title: "Smart Community",
    description: "View a demo of connected community sensors, water monitoring and civic alerts.",
    eyebrow: "Connected infrastructure · Demo data",
    intro: "See how sensor signals can become a verified public-service action.",
  },
  dashboard: {
    title: "Citizen Dashboard",
    description: "Review a citizen’s recent requests, service progress and next actions.",
    eyebrow: "Your overview",
    intro: "Track requests and see the next steps across your public-service activity.",
  },
  "worker-dashboard": {
    title: "Worker Dashboard",
    description: "Review a demonstration queue of civic cases and community alerts for field teams.",
    eyebrow: "Field operations · Demo data",
    intro: "A focused view of assigned cases, priorities and community alerts.",
  },
  "admin-dashboard": {
    title: "Admin Dashboard",
    description: "Review example platform activity, service health and connected device status.",
    eyebrow: "Platform overview · Demo data",
    intro: "A high-level view of platform operations using sample data only.",
  },
  "system-status": {
    title: "AI OS System Status",
    description: "Explore the AI OS architecture from citizen input to verified public-service action.",
    eyebrow: "How the system connects",
    intro: "Follow the path from a request to an action and its verification.",
  },
  agents: {
    title: "AI Agent Directory",
    description: "Browse sample AI service agents and the tasks they are designed to support.",
    eyebrow: "Service agents · Demo",
    intro: "Each agent focuses on a service area and shows its available capabilities.",
  },
  "model-gateway": {
    title: "Model Gateway",
    description: "Review sample language, speech and document model statuses for the AI OS prototype.",
    eyebrow: "AI services · Demo",
    intro: "A presentation view of the model capabilities used by a future service layer.",
  },
  activity: {
    title: "Activity Log",
    description: "Review a sample timeline of how an AI-assisted civic request moves toward action.",
    eyebrow: "Action history · Demo",
    intro: "A transparent timeline of the steps in a sample AI-assisted request.",
  },
  profile: {
    title: "Profile",
    description: "Review the example citizen profile and preferred communication settings.",
    eyebrow: "Your account",
    intro: "Keep your contact and communication preferences in one place.",
  },
  settings: {
    title: "Settings",
    description: "Review language, privacy, security and notification preferences for AI OS.",
    eyebrow: "Preferences",
    intro: "Choose how AI OS communicates and what it should ask permission to use.",
  },
} as const;

export type PageId = keyof typeof PAGE_CATALOG;

export function isPageId(value: string): value is PageId {
  return Object.hasOwn(PAGE_CATALOG, value);
}

export function makePageHead(title: string, description: string) {
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  };
}

export const SERVICE_CATEGORIES = ["All services", "Certificates", "Complaints", "Welfare", "Utilities"] as const;

export const SERVICES = [
  { title: "Income Certificate", category: "Certificates", detail: "Proof of family income for public benefits and applications.", time: "4 guided steps", docs: "Identity · address · income", href: "/income-certificate", icon: "file" },
  { title: "Caste Certificate", category: "Certificates", detail: "Understand requirements for a community certificate request.", time: "5 typical steps", docs: "Identity · address", href: "/income-certificate", icon: "badge" },
  { title: "Residence Certificate", category: "Certificates", detail: "Prepare proof of residence for a public-service application.", time: "4 typical steps", docs: "Identity · address", href: "/income-certificate", icon: "home" },
  { title: "Birth Certificate", category: "Certificates", detail: "Get guidance on requesting a birth record copy.", time: "3 typical steps", docs: "Identity · birth record", href: "/income-certificate", icon: "file" },
  { title: "Water Complaint", category: "Complaints", detail: "Report a water supply or infrastructure issue in your area.", time: "4 guided steps", docs: "Optional photo", href: "/complaint", icon: "droplet" },
  { title: "Streetlight Complaint", category: "Complaints", detail: "Report a streetlight that is damaged or not working.", time: "4 guided steps", docs: "Location · optional photo", href: "/complaint", icon: "light" },
  { title: "Garbage Complaint", category: "Complaints", detail: "Tell the local team about missed collection or dumping.", time: "4 guided steps", docs: "Location · optional photo", href: "/complaint", icon: "recycle" },
  { title: "Road Complaint", category: "Complaints", detail: "Share a road or drainage issue with a location pin.", time: "4 guided steps", docs: "Location · optional photo", href: "/complaint", icon: "road" },
  { title: "Scholarship Guidance", category: "Welfare", detail: "Review a sample scholarship and its common requirements.", time: "Guided overview", docs: "Education proof", href: "/$page", icon: "graduation" },
  { title: "Water Service Request", category: "Utilities", detail: "Find water service information and nearby office guidance.", time: "Guided overview", docs: "Depends on request", href: "/$page", icon: "droplet" },
] as const;

export const RECENT_ACTIVITY = [
  { title: "Water complaint submitted", detail: "WTR-2026-00481 · Municipal Water Department", time: "2 hours ago", state: "In review" },
  { title: "Income certificate application", detail: "INC-2026-00124 · Application received", time: "Yesterday", state: "Submitted" },
  { title: "Office navigation", detail: "Revenue Service Centre · Route viewed", time: "2 days ago", state: "Complete" },
] as const;

export const SAMPLE_DOCUMENTS = [
  { name: "Aadhaar card", type: "Identity proof", updated: "Added 12 Nov 2026", icon: "id" },
  { name: "Address proof", type: "Residence", updated: "Added 08 Nov 2026", icon: "home" },
  { name: "Income statement", type: "Income proof", updated: "Added 02 Nov 2026", icon: "file" },
  { name: "Education certificate", type: "Education", updated: "Added 21 Oct 2026", icon: "graduation" },
] as const;

export const SCHEME_SAMPLES = [
  { title: "National Scholarship Portal", group: "Education", detail: "Scholarship discovery and application guidance for eligible students.", deadline: "Check current application dates", tag: "Education support" },
  { title: "Public Health Assistance", group: "Health", detail: "Explore sample public assistance options and typical proof requirements.", deadline: "Applications vary by program", tag: "Health support" },
  { title: "Small Farmer Support", group: "Agriculture", detail: "Review common agriculture support information and eligibility topics.", deadline: "Seasonal program", tag: "Agriculture" },
] as const;

export const WORKER_CASES = [
  { id: "WTR-2026-00481", issue: "Water supply", location: "Ward 12 · Lake Road", priority: "High", status: "Assigned", time: "10:42 AM" },
  { id: "CIV-2026-00316", issue: "Streetlight", location: "Ward 08 · Market Street", priority: "Normal", status: "Reviewing", time: "9:18 AM" },
  { id: "CIV-2026-00298", issue: "Waste collection", location: "Ward 12 · Park Lane", priority: "Normal", status: "Open", time: "Yesterday" },
] as const;

export const AGENT_SAMPLES = [
  { name: "Government Agent", description: "Guides certificate requests, required documents and application steps.", tools: "Service finder · eligibility · application guide" },
  { name: "Civic Agent", description: "Helps prepare public issue reports and request tracking.", tools: "Complaint intake · location · status lookup" },
  { name: "Education Agent", description: "Surfaces scholarships, exam information and course guidance.", tools: "Scholarship finder · dates · checklist" },
  { name: "Navigation Agent", description: "Connects a service purpose to an office visit plan.", tools: "Office finder · route · visit checklist" },
  { name: "Emergency Agent", description: "Presents emergency contacts and quick-access actions.", tools: "Emergency contacts · location sharing" },
  { name: "IoT Agent", description: "Summarizes sample sensor events for community operators.", tools: "Sensor status · alert summary · notification" },
] as const;

export const ACTION_STEPS = [
  "Input received",
  "Language and intent understood",
  "Context resolved",
  "Capability discovered",
  "Action planned",
  "Permission checked",
  "User confirmation",
  "Action executed",
  "Result verified",
  "Response returned",
] as const;

export const ACTION_STEP_DETAILS = [
  "Text · voice · camera · app · device",
  "Normalize language and identify what the user wants",
  "Use only user- and app-permitted context",
  "Find a matching app or service action in the registry",
  "List inputs, scope, provider, and expected result",
  "Check OS, AI OS, and application permissions",
  "Ask when an action is sensitive or changes data",
  "Call the app capability or service adapter",
  "Check the provider's response and final state",
  "Return a clear result in the current experience",
] as const;
