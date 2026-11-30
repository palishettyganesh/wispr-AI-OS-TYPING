export type ChatRequest = { message: string; language?: string; session_id?: string };

export type ChatResult = {
  intent: string;
  confidence: number;
  agent: string | null;
  response: string;
  requires_confirmation: boolean;
  next_action: string;
  plan: { status: string };
  session_id: string;
  model_provider: string;
};

type ApiEnvelope<T> = {
  success: boolean;
  data: T;
  message: string;
  error: { code: string; details?: string | null } | null;
};

const configuredApiBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim();
const apiBaseUrl = (configuredApiBaseUrl || (import.meta.env.DEV ? "http://localhost:8000" : "")).replace(/\/$/, "");

export async function sendChatMessage(request: ChatRequest): Promise<ChatResult> {
  if (!apiBaseUrl) {
    throw new Error("VITE_API_BASE_URL is not configured for this deployment");
  }
  if (import.meta.env.PROD && !apiBaseUrl.startsWith("https://")) {
    throw new Error("VITE_API_BASE_URL must use HTTPS in production");
  }
  const response = await fetch(`${apiBaseUrl}/api/v1/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(request),
  });
  const envelope = (await response.json().catch(() => null)) as ApiEnvelope<ChatResult> | null;
  if (!response.ok || !envelope?.success || !envelope.data) {
    throw new Error(envelope?.error?.code ?? `AI OS API request failed (${response.status})`);
  }
  return envelope.data;
}

