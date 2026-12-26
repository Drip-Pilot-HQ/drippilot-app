import { CircleAlert, CircleCheck } from "lucide-react";
import { CopyButton } from "@/components/account/referral/CopyButton";
import type { SendingDomainRecord } from "@/types/assets";

const isSpf = ({ value }: SendingDomainRecord) => value.startsWith("v=spf1");

export function DnsRecords({ records }: { records: SendingDomainRecord[] }) {
  const hasMissing = records.some(({ isFound }) => !isFound);
  const isSpfMissing = records.some((record) => isSpf(record) && !record.isFound);

  return (
    <div className="space-y-4">
      <ul className="divide-y divide-slate-100 border border-slate-200 rounded-2xl">
        {records.map((record) => (
          <li key={`${record.name} ${record.value}`} className="p-4 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm font-bold text-slate-700">
                {record.type} record
              </span>
              <RecordState isFound={record.isFound} />
            </div>
            <RecordField label="Name" value={record.name} />
            <RecordField label="Value" value={record.value} />
          </li>
        ))}
      </ul>
      {hasMissing && (
        <p className="text-sm text-slate-600 max-w-prose">
          Some providers add your domain to the name by themselves. There, enter
          only the part before your domain, or <code translate="no">@</code> if
          nothing is left.
        </p>
      )}
      {isSpfMissing && (
        <p className="text-sm text-slate-600 max-w-prose">
          A domain can have only one record that starts with{" "}
          <code translate="no">v=spf1</code>. If yours has one already, add{" "}
          <code translate="no">include:mailgun.org</code> to it instead of
          creating a second one.
        </p>
      )}
    </div>
  );
}

function RecordState({ isFound }: { isFound: boolean }) {
  const Icon = isFound ? CircleCheck : CircleAlert;
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-sm font-bold ${isFound ? "text-emerald-700" : "text-amber-700"}`}
    >
      <Icon className="w-4 h-4" aria-hidden="true" />
      {isFound ? "Found" : "Not found yet"}
    </span>
  );
}

function RecordField({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-wrap items-start gap-x-3 gap-y-1">
      <span className="w-full sm:w-12 shrink-0 sm:pt-2 text-sm text-slate-500">{label}</span>
      <code
        translate="no"
        className="flex-1 min-w-0 px-3 py-2 rounded-lg bg-slate-50 text-sm text-slate-900 break-all"
      >
        {value}
      </code>
      <CopyButton value={value} label={label} />
    </div>
  );
}
