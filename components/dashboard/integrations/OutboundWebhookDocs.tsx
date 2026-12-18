"use client";

import { useState } from "react";
import {
  BookOpen,
  Check,
  Layers,
  RefreshCw,
  Send,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";
import { CodeBlock } from "./WebhookDocs";
import { ConsentByUseNotice } from "@/components/dashboard/consent/ConsentByUseNotice";

// ── Static data ───────────────────────────────────────────────────────────────

const STEPS = [
  {
    icon: Send,
    color: "bg-primary/10 text-primary",
    step: 1,
    title: "Add an outbound webhook",
    desc: "Paste a URL from Zapier (Webhooks by Zapier → Catch Hook), Make, n8n or your own server, and pick which statuses to send.",
  },
  {
    icon: Sparkles,
    color: "bg-emerald-50 text-emerald-600",
    step: 2,
    title: "The AI qualifies your leads",
    desc: "When a lead replies and the AI marks them Hot, Warm, Cold or Converted, we send that lead to your URL right away.",
  },
  {
    icon: ShieldCheck,
    color: "bg-secondary/10 text-secondary",
    step: 3,
    title: "Verify and use it",
    desc: "Check the signature with your secret, then update your CRM, alert your team, or start any automation you like.",
  },
];

const FIELDS: { name: string; type: string; desc: string }[] = [
  {
    name: "id",
    type: "string",
    desc: "Event ID (evt_…). Same on every retry — use it to ignore duplicates",
  },
  { name: "type", type: "string", desc: "Always lead.status_changed" },
  { name: "createdAt", type: "ISO date", desc: "When the status changed" },
  {
    name: "data.lead",
    type: "object",
    desc: "The lead, with the same fields as GET /v1/leads",
  },
  {
    name: "data.lead.leadStatus",
    type: "enum",
    desc: "New status: hot | warm | cold | converted",
  },
  {
    name: "data.lead.previousStatus",
    type: "enum",
    desc: "Status before this change (may be null)",
  },
  {
    name: "data.lead.statusChangedAt",
    type: "ISO date",
    desc: "Use this to order events",
  },
  {
    name: "data.conversationSummary",
    type: "string",
    desc: "AI summary of the conversation (may be null)",
  },
  { name: "test", type: "boolean", desc: "Only present (true) on test sends" },
];

const PAYLOAD_EXAMPLE = `{
  "id": "evt_6f1c0f3e-8a2b-4c1d-9e7f-1a2b3c4d5e6f",
  "type": "lead.status_changed",
  "createdAt": "2026-11-24T10:15:00.000Z",
  "workspaceId": "a1b2c3d4-…",
  "data": {
    "lead": {
      "id": "d4e5f6a7-…",
      "email": "jane@example.com",
      "phone": "+12125551234",
      "name": "Jane Doe",
      "firstName": "Jane",
      "lastName": "Doe",
      "address": "123 Main St, Austin, TX",
      "tags": ["meta-ads"],
      "leadStatus": "hot",
      "previousStatus": "warm",
      "statusChangedAt": "2026-11-24T10:15:00.000Z",
      "createdAt": "2026-11-01T09:00:00.000Z",
      "updatedAt": "2026-11-24T10:15:00.000Z"
    },
    "conversationSummary": "Jane replied that she is looking for a 3-bedroom home in Austin and is pre-approved for \$450k. She asked about homes near good schools and wants to move within 60 days. She asked to book a viewing for Saturday morning."
  }
}`;

const NODE_EXAMPLE = `const crypto = require("crypto");

// Use the RAW request body (the exact bytes we sent), not re-serialised JSON.
function verifyDripPilotWebhook(rawBody, headers, secret) {
  const timestamp = headers["x-drippilot-timestamp"];
  const signature = headers["x-drippilot-signature"] || "";

  // Reject old requests (5 minutes) to block replays.
  if (!timestamp || Math.abs(Date.now() / 1000 - Number(timestamp)) > 300) return false;

  const expected = "v1=" + crypto
    .createHmac("sha256", secret)
    .update(\`\${timestamp}.\${rawBody}\`)
    .digest("hex");

  const a = Buffer.from(expected);
  const b = Buffer.from(signature);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

// Express example
app.post("/drippilot", express.raw({ type: "application/json" }), (req, res) => {
  const rawBody = req.body.toString("utf8");
  if (!verifyDripPilotWebhook(rawBody, req.headers, process.env.DRIPPILOT_WEBHOOK_SECRET)) {
    return res.status(401).send("invalid signature");
  }
  const event = JSON.parse(rawBody);
  // Ignore duplicates: if you've already handled event.id, return 200.
  res.sendStatus(200);
});`;

const PYTHON_EXAMPLE = `import hashlib, hmac, time

def verify_drippilot_webhook(raw_body: bytes, headers, secret: str) -> bool:
    timestamp = headers.get("X-DripPilot-Timestamp", "")
    signature = headers.get("X-DripPilot-Signature", "")

    # Reject old requests (5 minutes) to block replays.
    if not timestamp or abs(time.time() - int(timestamp)) > 300:
        return False

    signed = f"{timestamp}.".encode() + raw_body
    expected = "v1=" + hmac.new(secret.encode(), signed, hashlib.sha256).hexdigest()
    return hmac.compare_digest(expected, signature)

# Flask example
@app.post("/drippilot")
def drippilot():
    if not verify_drippilot_webhook(request.get_data(), request.headers, os.environ["DRIPPILOT_WEBHOOK_SECRET"]):
        return "invalid signature", 401
    event = request.get_json()
    # Ignore duplicates: if you've already handled event["id"], return 200.
    return "", 200`;

type Tab = "payload" | "node" | "python";

const TABS: { id: Tab; label: string; lang: string }[] = [
  { id: "payload", label: "Payload", lang: "json" },
  { id: "node", label: "Verify (Node.js)", lang: "javascript" },
  { id: "python", label: "Verify (Python)", lang: "python" },
];

const TAB_CODE: Record<Tab, string> = {
  payload: PAYLOAD_EXAMPLE,
  node: NODE_EXAMPLE,
  python: PYTHON_EXAMPLE,
};

// ── Main Component ────────────────────────────────────────────────────────────

export function OutboundWebhookDocs() {
  const [activeTab, setActiveTab] = useState<Tab>("payload");

  return (
    <div
      className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
      data-testid="outbound-webhook-docs"
    >
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-5 sm:px-8">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <BookOpen className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            How to receive lead updates
          </h2>
          <p className="text-sm text-slate-500">
            A quick guide for sending qualified leads to Zapier, Make, n8n or
            your own app
          </p>
        </div>
      </div>

      <div className="space-y-10 p-5 sm:p-8">
        <section className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
            {STEPS.map((s) => (
              <div
                key={s.step}
                className="rounded-xl border border-slate-200 p-5"
              >
                <div className="mb-3 flex items-center gap-3">
                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-lg ${s.color}`}
                  >
                    <s.icon className="h-4.5 w-4.5" />
                  </div>
                  <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                    Step {s.step}
                  </span>
                </div>
                <h3 className="mb-1 text-sm font-semibold text-slate-900">
                  {s.title}
                </h3>
                <p className="text-sm leading-relaxed text-slate-500">
                  {s.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Left — fields */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Layers className="h-4 w-4 text-slate-400" />
              <h3 className="text-sm font-semibold text-slate-900">
                What you receive
              </h3>
              <span className="text-xs text-slate-400">
                JSON body of each request
              </span>
            </div>

            <div className="overflow-hidden rounded-xl border border-slate-200">
              <div className="hidden grid-cols-[1.3fr_auto_1.6fr] gap-x-4 border-b border-slate-100 bg-slate-50/60 px-4 py-2.5 sm:grid">
                <span className="text-xs font-medium text-slate-500">
                  Field
                </span>
                <span className="text-xs font-medium text-slate-500">Type</span>
                <span className="text-xs font-medium text-slate-500">
                  Description
                </span>
              </div>
              {FIELDS.map((f, i) => (
                <div
                  key={f.name}
                  className={`px-4 py-3 ${i < FIELDS.length - 1 ? "border-b border-slate-100" : ""}`}
                >
                  <div className="sm:hidden">
                    <div className="mb-1 flex flex-wrap items-center gap-2">
                      <code className="font-mono text-xs font-semibold text-primary">
                        {f.name}
                      </code>
                      <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-slate-500">
                        {f.type}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500">{f.desc}</p>
                  </div>
                  <div className="hidden grid-cols-[1.3fr_auto_1.6fr] items-start gap-x-4 sm:grid">
                    <code className="font-mono text-xs font-semibold text-primary break-all">
                      {f.name}
                    </code>
                    <span className="self-start whitespace-nowrap rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-slate-500">
                      {f.type}
                    </span>
                    <span className="text-xs leading-relaxed text-slate-500">
                      {f.desc}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right — code */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-slate-400" />
              <h3 className="text-sm font-semibold text-slate-900">Examples</h3>
              <span className="text-xs text-slate-400">copy &amp; paste</span>
            </div>

            <div className="flex gap-1 rounded-lg border border-slate-200 bg-slate-50 p-1">
              {TABS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`flex-1 rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                    activeTab === t.id
                      ? "bg-white text-slate-900 shadow-sm"
                      : "text-slate-500 hover:text-slate-700"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <CodeBlock
              code={TAB_CODE[activeTab]}
              lang={TABS.find((t) => t.id === activeTab)?.lang}
            />
          </div>
        </div>

        <ConsentByUseNotice channel="outbound" />

        <section className="space-y-3">
          <h3 className="text-sm font-semibold text-slate-900">Good to know</h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-4">
              <div className="mb-2 flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-primary" />
                <p className="text-sm font-medium text-slate-900">Signature</p>
              </div>
              <p className="text-xs leading-relaxed text-slate-500">
                Every request has{" "}
                <code className="rounded border border-slate-200 bg-white px-1 py-0.5 font-mono text-[11px] text-primary">
                  X-DripPilot-Signature
                </code>
                : an HMAC-SHA256 of{" "}
                <code className="font-mono text-[11px]">timestamp.body</code>{" "}
                using your secret.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-4">
              <div className="mb-2 flex items-center gap-2">
                <Check className="h-4 w-4 text-emerald-600" strokeWidth={3} />
                <p className="text-sm font-medium text-slate-900">
                  Respond quickly
                </p>
              </div>
              <p className="text-xs leading-relaxed text-slate-500">
                Return any{" "}
                <code className="rounded border border-slate-200 bg-white px-1 py-0.5 font-mono text-[11px] text-slate-600">
                  2xx
                </code>{" "}
                within 10 seconds. Redirects are not followed and count as a
                failure.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-4">
              <div className="mb-2 flex items-center gap-2">
                <RefreshCw className="h-4 w-4 text-secondary" />
                <p className="text-sm font-medium text-slate-900">Retries</p>
              </div>
              <p className="text-xs leading-relaxed text-slate-500">
                Failures are retried after 1m, 5m, 30m, 2h, 6h, 12h and 24h. A{" "}
                <code className="font-mono text-[11px]">410 Gone</code> or 20
                failures in a row pauses the webhook.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-4">
              <div className="mb-2 flex items-center gap-2">
                <Zap className="h-4 w-4 text-amber-500" />
                <p className="text-sm font-medium text-slate-900">
                  Duplicates &amp; order
                </p>
              </div>
              <p className="text-xs leading-relaxed text-slate-500">
                You may get the same event twice — skip ones whose{" "}
                <code className="font-mono text-[11px]">id</code> you&apos;ve
                seen. Events can arrive out of order; sort by{" "}
                <code className="font-mono text-[11px]">statusChangedAt</code>.
              </p>
              <p className="mt-2 text-xs leading-relaxed text-slate-500">
                An owner or admin can redeliver an event from the delivery log.
                It has the same{" "}
                <code className="font-mono text-[11px]">id</code> and body, a
                new timestamp and signature, and the header{" "}
                <code className="font-mono text-[11px]">
                  X-DripPilot-Redelivery: true
                </code>
                . If you skip IDs you&apos;ve seen, redeliveries are always
                safe.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
