import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, LogIn, Mail, MessageSquare, RefreshCw, Send } from 'lucide-react';
import { buildContactMailto, CONTACT_EMAIL } from '../data/catalog';
import { subscribeRequestMessages } from '../lib/firestoreService';
import { useStore } from '../context/StoreContext';
import { CustomRequest, RequestMessage, UserRole } from '../types';

interface RequestThreadPanelProps {
  request: CustomRequest;
  viewerRole: UserRole;
  isOpen: boolean;
}

function formatMessageTime(iso: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const RequestThreadPanel: React.FC<RequestThreadPanelProps> = ({
  request,
  viewerRole,
  isOpen,
}) => {
  const {
    currentUser,
    isBackendConfigured,
    sendThreadMessage,
    markThreadRead,
    setAuthModalOpen,
    pushToast,
  } = useStore();

  const [messages, setMessages] = useState<RequestMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [retryToken, setRetryToken] = useState(0);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const listEndRef = useRef<HTMLDivElement | null>(null);

  // Derive participant role accurately for the signed-in user
  const effectiveRole: UserRole =
    currentUser?.uid && currentUser.uid === request.sellerId && request.buyerId !== currentUser.uid
      ? 'seller'
      : currentUser?.uid && currentUser.uid === request.buyerId && request.sellerId !== currentUser.uid
      ? 'buyer'
      : viewerRole;

  const unreadCount =
    effectiveRole === 'buyer' ? request.unreadForBuyer ?? 0 : request.unreadForSeller ?? 0;

  // Mark thread as read whenever opened with unread items
  useEffect(() => {
    if (!isOpen || !isBackendConfigured || !currentUser || unreadCount <= 0) return;
    markThreadRead(request.id, effectiveRole).catch(() => {
      // Non-fatal
    });
  }, [isOpen, isBackendConfigured, currentUser, unreadCount, request.id, effectiveRole, markThreadRead]);

  // Real-time messages listener when thread is open
  useEffect(() => {
    if (!isOpen || !isBackendConfigured || !currentUser) {
      setMessages([]);
      setLoading(false);
      setLoadError(null);
      return;
    }
    setLoading(true);
    setLoadError(null);
    const unsub = subscribeRequestMessages(
      request.id,
      (items) => {
        setMessages(items);
        setLoadError(null);
        setLoading(false);
      },
      (errMsg) => {
        setLoadError(errMsg);
        setLoading(false);
      }
    );
    return unsub;
  }, [isOpen, isBackendConfigured, currentUser, request.id, retryToken]);

  useEffect(() => {
    if (isOpen && messages.length > 0) {
      listEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [isOpen, messages.length]);

  if (!isOpen) return null;

  const submitMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || sending) return;
    setSending(true);
    setSendError(null);
    try {
      await sendThreadMessage(request.id, trimmed, effectiveRole);
      setDraft('');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to send reply. Please retry.';
      setSendError(msg);
      pushToast('error', 'Could not send reply', msg);
    } finally {
      setSending(false);
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitMessage(draft);
  };

  const isFirstPartyOrUnassigned =
    !request.sellerId || request.sellerId === 'softivanza';

  return (
    <div className="mt-4 rounded-xl border border-white/[0.08] bg-[#0C0F18] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] pb-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-white">
          <MessageSquare className="h-3.5 w-3.5 text-[#9B87FF]" />
          <span>Discussion thread</span>
          <span className="font-mono text-[11px] font-normal text-slate-400 tabular-nums">
            ({messages.length})
          </span>
        </div>
        <a
          href={buildContactMailto(
            `SOFTIVANZA Request ${request.id.slice(0, 8)} — ${request.title}`
          )}
          className="inline-flex items-center gap-1.5 text-[11px] text-[#B8AAFF] hover:text-white"
        >
          <Mail className="h-3 w-3" />
          {CONTACT_EMAIL}
        </a>
      </div>

      {!currentUser ? (
        <div className="mt-3 rounded-lg border border-white/[0.08] bg-[#151925] p-4 text-center">
          <p className="text-xs text-slate-300">
            Sign in with your buyer or seller account to view and send replies in this thread.
          </p>
          <div className="mt-3 flex flex-wrap justify-center gap-2.5">
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg accent-gradient px-3.5 py-1.5 text-xs font-semibold text-white cursor-pointer"
            >
              <LogIn className="h-3.5 w-3.5" />
              Sign in
            </button>
            <a
              href={buildContactMailto(`Custom Request ${request.id.slice(0, 8)}: ${request.title}`)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] px-3.5 py-1.5 text-xs text-slate-200 hover:bg-white/[0.05]"
            >
              <Mail className="h-3.5 w-3.5" />
              Email {CONTACT_EMAIL}
            </a>
          </div>
        </div>
      ) : (
        <>
          {isFirstPartyOrUnassigned && effectiveRole === 'buyer' && (
            <div className="mt-3 rounded-lg border border-[#795BFF]/25 bg-[#795BFF]/[0.08] px-3 py-2 text-xs text-slate-300">
              Need a direct response or manual payment details? Email{' '}
              <a
                href={buildContactMailto(`Custom Request: ${request.title}`)}
                className="font-medium text-[#B8AAFF] underline underline-offset-2 hover:text-white"
              >
                {CONTACT_EMAIL}
              </a>{' '}
              with your request ID <span className="font-mono">{request.id.slice(0, 8)}</span>.
            </div>
          )}

          {loadError && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
              <span className="inline-flex items-center gap-1.5">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                {loadError}
              </span>
              <button
                type="button"
                onClick={() => setRetryToken((t) => t + 1)}
                className="inline-flex items-center gap-1 rounded border border-rose-400/40 px-2 py-0.5 text-[11px] font-semibold text-white hover:bg-rose-500/20 cursor-pointer"
              >
                <RefreshCw className="h-3 w-3" />
                Retry
              </button>
            </div>
          )}

          <div className="mt-3 max-h-72 space-y-2.5 overflow-y-auto pr-1">
            {loading ? (
              <div className="py-6 text-center text-xs text-slate-500">
                Loading messages…
              </div>
            ) : messages.length === 0 ? (
              <div className="rounded-lg border border-dashed border-white/[0.08] py-6 text-center text-xs text-slate-400">
                No replies yet — start the conversation below.
              </div>
            ) : (
              messages.map((msg) => {
                const isMine = currentUser.uid === msg.senderId;
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[90%] rounded-xl px-3.5 py-2.5 text-sm sm:max-w-[80%] ${
                        isMine
                          ? 'border border-[#795BFF]/40 bg-[#795BFF]/18 text-white'
                          : 'border border-white/[0.08] bg-[#151925] text-slate-200'
                      }`}
                    >
                      <div className="mb-1 flex flex-wrap items-center gap-2 text-[11px]">
                        <span className="font-semibold text-white">{msg.senderName}</span>
                        <span
                          className={`text-[11px] font-medium capitalize ${
                            msg.senderRole === 'seller'
                              ? 'text-emerald-300'
                              : 'text-[#C5B8FF]'
                          }`}
                        >
                          · {msg.senderRole}
                        </span>
                        <span className="text-slate-500 tabular-nums">
                          {formatMessageTime(msg.createdAt)}
                        </span>
                      </div>
                      <p className="whitespace-pre-wrap text-xs leading-relaxed sm:text-sm">
                        {msg.body}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
            <div ref={listEndRef} />
          </div>

          {sendError && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
              <span>{sendError}</span>
              {draft.trim() && (
                <button
                  type="button"
                  disabled={sending}
                  onClick={() => submitMessage(draft)}
                  className="inline-flex items-center gap-1 rounded border border-rose-400/40 px-2.5 py-0.5 text-[11px] font-semibold text-white hover:bg-rose-500/20 disabled:opacity-50 cursor-pointer"
                >
                  <RefreshCw className="h-3 w-3" />
                  Retry send
                </button>
              )}
            </div>
          )}

          <form onSubmit={handleSend} className="mt-3 flex flex-col gap-2 sm:flex-row">
            <input
              value={draft}
              onChange={(e) => {
                setDraft(e.target.value);
                if (sendError) setSendError(null);
              }}
              placeholder={
                isBackendConfigured
                  ? 'Write a reply...'
                  : 'Connect Firebase to send live replies'
              }
              maxLength={2000}
              disabled={!isBackendConfigured || sending}
              className="flex-1 rounded-lg border border-white/[0.1] bg-[#151925] px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-[#795BFF] focus:outline-none disabled:opacity-50 sm:text-sm"
            />
            <button
              type="submit"
              disabled={!isBackendConfigured || sending || !draft.trim()}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg accent-gradient px-4 py-2 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-40 cursor-pointer shrink-0"
            >
              <Send className="h-3.5 w-3.5" />
              {sending ? 'Sending…' : 'Send reply'}
            </button>
          </form>
        </>
      )}
    </div>
  );
};
