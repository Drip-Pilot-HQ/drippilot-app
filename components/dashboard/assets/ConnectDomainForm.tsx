"use client";

import { useState } from "react";
import { Button } from "@/components/branding/Button";
import { useConnectDomainMutation } from "@/store/server/sending-domain.queries";

export function ConnectDomainForm() {
  const [name, setName] = useState("");
  const connect = useConnectDomainMutation();

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    connect.mutate(name.trim());
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-2">
      <label
        htmlFor="sending-domain"
        className="block text-sm font-bold text-slate-700"
      >
        Your domain
      </label>
      <div className="flex flex-col sm:flex-row gap-3 max-w-xl">
        <input
          id="sending-domain"
          name="sending-domain"
          required
          inputMode="url"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="yourcompany.com"
          className="flex-1 min-w-0 px-4 h-12 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary font-bold text-slate-900 text-base placeholder:font-normal placeholder:text-slate-400"
        />
        <Button
          type="submit"
          isLoading={connect.isPending}
          className="rounded-xl h-12 text-sm"
        >
          Connect Domain
        </Button>
      </div>
    </form>
  );
}
