import React from 'react';
import { Mail, ShieldAlert } from 'lucide-react';
import {
  buildContactMailto,
  CONTACT_EMAIL,
  MANUAL_PAYMENT_STEPS,
  MANUAL_PAYMENT_WARNING,
} from '../data/catalog';

interface ManualPaymentBoxProps {
  title?: string;
  subject?: string;
  body?: string;
  compact?: boolean;
  showMailButton?: boolean;
}

export const ManualPaymentBox: React.FC<ManualPaymentBoxProps> = ({
  title = 'How manual payment works (PKR)',
  subject = 'SOFTIVANZA Manual Payment Details',
  body,
  compact = false,
  showMailButton = true,
}) => {
  const mailtoUrl = buildContactMailto(subject, body);

  return (
    <div
      className={`rounded-xl border border-white/[0.08] bg-[#0D1019] ${
        compact ? 'p-3.5' : 'p-5'
      } text-left`}
    >
      <h4 className={`${compact ? 'text-xs' : 'text-sm'} font-semibold text-white`}>
        {title}
      </h4>

      <ol className={`mt-2.5 space-y-1.5 ${compact ? 'text-[11px]' : 'text-xs'} text-slate-300`}>
        {MANUAL_PAYMENT_STEPS.map((step, idx) => (
          <li key={step} className="flex items-start gap-2">
            <span className="font-mono text-[#9B87FF] tabular-nums shrink-0">
              0{idx + 1}.
            </span>
            <span>{step}</span>
          </li>
        ))}
      </ol>

      <div
        className={`mt-3 flex items-start gap-2 rounded-lg border border-amber-500/25 bg-amber-500/[0.07] ${
          compact ? 'p-2.5 text-[11px]' : 'p-3 text-xs'
        } leading-relaxed text-amber-200/95`}
      >
        <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" />
        <span>{MANUAL_PAYMENT_WARNING}</span>
      </div>

      {showMailButton && (
        <div className="mt-3">
          <a
            href={mailtoUrl}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-white/[0.12] bg-[#151925] px-3.5 py-2 text-xs font-semibold text-[#B8AAFF] hover:border-[#795BFF]/60 hover:text-white transition-colors"
          >
            <Mail className="h-3.5 w-3.5" />
            Email {CONTACT_EMAIL}
          </a>
        </div>
      )}
    </div>
  );
};
