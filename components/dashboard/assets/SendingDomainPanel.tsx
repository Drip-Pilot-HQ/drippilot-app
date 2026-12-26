"use client";

import { useState } from "react";
import { Globe } from "lucide-react";
import { Button } from "@/components/branding/Button";
import { useConfirm } from "@/components/branding/ConfirmProvider";
import { useWorkspaceRole } from "@/lib/hooks/use-workspace-role";
import { cn } from "@/lib/utils";
import {
  useCheckDomainMutation,
  useRemoveDomainMutation,
} from "@/store/server/sending-domain.queries";
import type { SendingDomain } from "@/types/assets";
import { ConnectDomainForm } from "./ConnectDomainForm";
import { DnsRecords } from "./DnsRecords";

/** The own domain of the workspace: connect it, see its DNS records, remove it. */
export function SendingDomainPanel({ domain }: { domain?: SendingDomain }) {
  const { isOwnerOrAdmin } = useWorkspaceRole();
  const { title, text, isProblem } = describe(domain);

  return (
    <section
      aria-labelledby="sending-domain-title"
      className={cn(
        "mb-8 p-6 bg-white border rounded-3xl space-y-5",
        isProblem ? "border-amber-300 bg-amber-50/40" : "border-slate-200",
      )}
    >
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 shrink-0 rounded-2xl bg-primary/5 flex items-center justify-center text-primary">
          <Globe className="w-6 h-6" aria-hidden="true" />
        </div>
        <div className="min-w-0" aria-live="polite">
          <h2
            id="sending-domain-title"
            className="text-lg font-black text-slate-900 wrap-break-word"
          >
            {title}
          </h2>
          <p className="text-sm text-slate-600 max-w-prose">{text}</p>
        </div>
      </div>
      {!isOwnerOrAdmin && !domain && (
        <p className="text-sm text-slate-600">
          An owner or admin of your workspace can connect it.
        </p>
      )}
      {isOwnerOrAdmin &&
        (domain ? <DomainDetails domain={domain} /> : <ConnectDomainForm />)}
    </section>
  );
}

function DomainDetails({ domain }: { domain: SendingDomain }) {
  const isWorking = domain.status === "verified" && !domain.failingSince;
  const [isOpen, setIsOpen] = useState(false);
  const check = useCheckDomainMutation();
  const remove = useRemoveDomainMutation();
  const confirm = useConfirm();

  const handleRemove = async () => {
    const isConfirmed = await confirm({
      title: "Remove Domain",
      description: `Remove ${domain.name} and all its email addresses? Drafts and paused campaigns that use them need a new address before they can start. A running campaign has to be paused first.`,
      confirmLabel: "Remove Domain",
      variant: "danger",
    });
    if (isConfirmed) remove.mutate(domain.id);
  };

  return (
    <>
      {(isOpen || !isWorking) && domain.dnsRecords.length > 0 && (
        <DnsRecords records={domain.dnsRecords} />
      )}
      <div className="flex flex-wrap gap-3">
        {isWorking ? (
          <Button
            variant="outline"
            aria-expanded={isOpen}
            onClick={() => setIsOpen(!isOpen)}
            className="rounded-xl h-11 text-sm"
          >
            {isOpen ? "Hide DNS Records" : "Show DNS Records"}
          </Button>
        ) : (
          <Button
            isLoading={check.isPending}
            onClick={() => check.mutate(domain.id)}
            className="rounded-xl h-11 text-sm"
          >
            Check Again
          </Button>
        )}
        <Button
          variant="outline"
          isLoading={remove.isPending}
          onClick={handleRemove}
          className="rounded-xl h-11 text-sm text-rose-600"
        >
          Remove Domain
        </Button>
      </div>
    </>
  );
}

function describe(domain?: SendingDomain): {
  title: string;
  text: string;
  isProblem?: boolean;
} {
  if (!domain) {
    return {
      title: "Send from your own domain",
      text: "Your leads see an address like you@yourcompany.com. Their answers still arrive in your inbox here.",
    };
  }
  const { name, status, dnsRecords, failingSince } = domain;
  if (status === "failed") {
    return {
      title: `Emails from ${name} have stopped`,
      text: "Some DNS records are gone, so its campaigns are paused. Add the missing records again, press Check Again, then start your campaigns.",
      isProblem: true,
    };
  }
  if (failingSince) {
    return {
      title: `${name} has a problem`,
      text: "Some DNS records are not found any more. If they stay away for an hour, its campaigns will be paused.",
      isProblem: true,
    };
  }
  if (status === "verified") {
    return {
      title: `${name} is ready`,
      text: "You can create as many addresses on it as you need.",
    };
  }
  if (dnsRecords.length === 0) {
    return {
      title: `${name} is being set up`,
      text: "The DNS records appear here in a few minutes.",
    };
  }
  return {
    title: `Add these records to ${name}`,
    text: "Add them where you manage your domain, for example at GoDaddy or Cloudflare. It can take some hours until they are found. We look every 15 minutes, so you can close this page.",
  };
}
