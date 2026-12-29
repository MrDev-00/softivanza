import React, { useState } from 'react';
import { ArrowUpRight, Clock, RefreshCw, ShieldAlert } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatVersionDisplay } from '../lib/githubUpdates';
import { Product } from '../types';

interface UpdatePromptBannerProps {
  product: Product;
  compact?: boolean;
}

export const UpdatePromptBanner: React.FC<UpdatePromptBannerProps> = ({
  product,
  compact = false,
}) => {
  const {
    currentUser,
    dismissListingUpdate,
    isListingUpdateDismissed,
    replaceListingVersion,
    pushToast,
  } = useStore();

  const [replacing, setReplacing] = useState(false);
  const [expandedNotes, setExpandedNotes] = useState(false);

  if (!product.githubRepoUrl || !product.updateAvailable || !product.latestVersion) {
    return null;
  }

  if (isListingUpdateDismissed(product)) {
    return null;
  }

  const currentDisplay = formatVersionDisplay(product.currentVersion || product.version);
  const latestDisplay = formatVersionDisplay(product.latestVersion);
  const releaseHref = product.latestReleaseUrl || `${product.githubRepoUrl}/releases`;
  const isOwner = Boolean(currentUser?.uid && currentUser.uid === product.sellerId && !product.isBuiltIn);
  const rawNotes = (product.latestReleaseNotes || '').trim();
  const hasLongNotes = rawNotes.length > 180;
  const shownNotes =
    expandedNotes || !hasLongNotes ? rawNotes : `${rawNotes.slice(0, 180).trim()}…`;

  const handleReplace = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setReplacing(true);
    try {
      await replaceListingVersion(product);
    } catch (err) {
      pushToast(
        'error',
        'Could not replace version',
        err instanceof Error ? err.message : undefined
      );
    } finally {
      setReplacing(false);
    }
  };

  const handleDismiss = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!product.latestVersion) return;
    dismissListingUpdate(product.id, product.latestVersion);
    pushToast(
      'info',
      'Reminder dismissed',
      `Hidden for ${latestDisplay}. You will be prompted again if a newer release is published.`
    );
  };

  if (compact) {
    return (
      <div
        onClick={(e) => e.stopPropagation()}
        className="mt-3 rounded-lg border border-amber-400/30 bg-amber-500/[0.08] p-2.5 text-[11px]"
      >
        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <span className="font-semibold text-amber-200 tabular-nums">
            Update available: {currentDisplay} → {latestDisplay}
          </span>
          {product.latestReleaseDate && (
            <span className="font-mono text-[10px] text-amber-300/80 tabular-nums">
              {product.latestReleaseDate}
            </span>
          )}
        </div>
        {rawNotes && (
          <p className="mt-1 line-clamp-2 text-slate-300">{rawNotes}</p>
        )}
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <a
            href={releaseHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-md bg-amber-400 px-2 py-1 text-[11px] font-semibold text-[#090B12] hover:bg-amber-300"
          >
            Update now
            <ArrowUpRight className="h-3 w-3" />
          </a>
          <button
            type="button"
            onClick={handleDismiss}
            className="rounded-md border border-white/[0.1] px-2 py-1 text-[11px] text-slate-300 hover:bg-white/[0.06] cursor-pointer"
          >
            Remind me later
          </button>
          {isOwner && (
            <button
              type="button"
              disabled={replacing}
              onClick={handleReplace}
              className="inline-flex items-center gap-1 rounded-md border border-emerald-400/40 bg-emerald-500/15 px-2 py-1 text-[11px] font-medium text-emerald-200 hover:bg-emerald-500/25 disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw className={`h-3 w-3 ${replacing ? 'animate-spin' : ''}`} />
              {replacing ? 'Replacing…' : 'Replace previous version'}
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="rounded-2xl border border-amber-400/35 bg-gradient-to-br from-amber-500/[0.1] to-[#151925] p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="text-xs font-semibold text-amber-300">
            GitHub release detected
          </div>
          <h3 className="mt-1 text-base font-bold text-white tabular-nums sm:text-lg">
            Update available: {currentDisplay} → {latestDisplay}
          </h3>
        </div>
        {product.latestReleaseDate && (
          <span className="inline-flex items-center gap-1.5 font-mono text-xs text-amber-200/90 tabular-nums">
            <Clock className="h-3.5 w-3.5" />
            Released {product.latestReleaseDate}
          </span>
        )}
      </div>

      {rawNotes && (
        <div className="mt-3 rounded-xl border border-white/[0.07] bg-[#0B0E17]/80 p-3.5 text-xs leading-relaxed text-slate-300 whitespace-pre-line">
          {shownNotes}
          {hasLongNotes && (
            <button
              type="button"
              onClick={() => setExpandedNotes((v) => !v)}
              className="ml-2 font-medium text-[#B8AAFF] underline cursor-pointer"
            >
              {expandedNotes ? 'Show less' : 'Read full notes'}
            </button>
          )}
        </div>
      )}

      <p className="mt-3 flex items-start gap-2 text-xs text-slate-300">
        <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" />
        <span>
          Back up your data and settings before updating. Opening Update now takes you directly to the official GitHub release.
        </span>
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-2.5">
        <a
          href={releaseHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-lg bg-amber-400 px-4 py-2 text-xs font-semibold text-[#090B12] hover:bg-amber-300"
        >
          Update now
          <ArrowUpRight className="h-3.5 w-3.5" />
        </a>

        <button
          type="button"
          onClick={handleDismiss}
          className="rounded-lg border border-white/[0.12] bg-[#0D1019] px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-white/[0.06] cursor-pointer"
        >
          Remind me later
        </button>

        {isOwner && (
          <button
            type="button"
            disabled={replacing}
            onClick={handleReplace}
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3.5 py-2 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25 disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${replacing ? 'animate-spin' : ''}`} />
            {replacing ? 'Replacing version…' : 'Replace previous version'}
          </button>
        )}
      </div>
    </div>
  );
};
