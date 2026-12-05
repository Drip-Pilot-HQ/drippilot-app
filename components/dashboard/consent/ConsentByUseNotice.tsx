"use client";

import { ShieldCheck } from "lucide-react";

type Channel = "api" | "inbound" | "outbound";

/** Using these integrations counts as the customer's confirmation that consent exists. */
export const CONSENT_BY_USE_TEXT: Record<Channel, string> = {
  api: "By sending leads to Drip Pilot through the API, you confirm that every lead has given consent to receive messages from you, that you keep a record of that consent, and that you will not send contacts who have opted out.",
  inbound:
    "By sending leads to Drip Pilot through an inbound webhook, you confirm that every lead has given consent to receive messages from you, that you keep a record of that consent, and that you will not send contacts who have opted out.",
  outbound:
    "By enabling an outbound webhook, you confirm that you have the lead's consent to share their information with the connected system, and that you will honour opt-outs and unsubscribes there.",
};

export function ConsentByUseNotice({ channel }: { channel: Channel }) {
  return (
    <div
      className="flex items-start gap-3 rounded-xl border border-orange-100 bg-orange-50/40 px-4 py-3"
      data-testid={`consent-by-use-${channel}`}
    >
      <ShieldCheck className="w-4 h-4 mt-0.5 shrink-0 text-primary" />
      <p className="text-xs text-slate-600 leading-relaxed">
        <span className="font-semibold text-slate-800">Consent: </span>
        {CONSENT_BY_USE_TEXT[channel]}
      </p>
    </div>
  );
}
