import React, { useState } from 'react';
import { Copy, ExternalLink, Loader2, Nfc, Unlink } from 'lucide-react';
import { pairNfcCard, unpairNfcCard } from '../../lib/portfolioService';
import type { NfcCardRecord, ProfileRecord } from '../../types';
import { Button } from '../ui/Button';

interface NfcCardsTabProps {
  profile: ProfileRecord;
  cards: NfcCardRecord[];
  onCardsUpdated: (cards: NfcCardRecord[]) => void;
  onNotify: (message: string) => void;
}

export const NfcCardsTab: React.FC<NfcCardsTabProps> = ({
  profile,
  cards,
  onCardsUpdated,
  onNotify,
}) => {
  const [cardUid, setCardUid] = useState('');
  const [edition, setEdition] = useState<'signature' | 'student'>('signature');
  const [label, setLabel] = useState('Primary NFC Card');
  const [pairing, setPairing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handlePair = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const cleaned = cardUid.trim().toUpperCase();
    if (!/^[A-Z0-9-]{4,32}$/.test(cleaned)) {
      setErrorMsg(
        'Card Serial must be 4–32 characters using uppercase letters, numbers, or hyphens (e.g. TF-1042).'
      );
      return;
    }

    try {
      setPairing(true);
      const paired = await pairNfcCard(cleaned, edition, label);
      const exists = cards.some((c) => c.id === paired.id);
      onCardsUpdated(
        exists
          ? cards.map((c) => (c.id === paired.id ? paired : c))
          : [paired, ...cards]
      );
      setCardUid('');
      onNotify(`NFC card ${paired.card_uid} paired to /u/${profile.username}.`);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to pair NFC card.'
      );
    } finally {
      setPairing(false);
    }
  };

  const handleUnpair = async (card: NfcCardRecord) => {
    setErrorMsg(null);
    try {
      await unpairNfcCard(card.id);
      onCardsUpdated(cards.filter((c) => c.id !== card.id));
      onNotify(`Unpaired ${card.card_uid}.`);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to unpair NFC card.'
      );
    }
  };

  const copyText = (text: string) => {
    navigator.clipboard.writeText(text);
    onNotify('Copied NFC redirect link.');
  };

  return (
    <div className="space-y-6">
      {errorMsg && (
        <div
          role="alert"
          className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-200"
        >
          {errorMsg}
        </div>
      )}

      {/* Pair New NFC Card */}
      <form
        onSubmit={handlePair}
        className="surface-panel rounded-2xl p-6 sm:p-8"
      >
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/12 bg-white/[0.04] text-white">
            <Nfc className="h-4.5 w-4.5" />
          </span>
          <div>
            <h2 className="font-display text-lg font-semibold text-white">
              Connect Physical NFC Card
            </h2>
            <p className="text-xs text-slate-400">
              Enter the serial ID etched on your UniLinked card or NFC tag to link it to your portfolio.
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Card Serial ID
            </label>
            <input
              type="text"
              required
              value={cardUid}
              onChange={(e) =>
                setCardUid(
                  e.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, '')
                )
              }
              placeholder="TF-1042"
              className="w-full rounded-lg border border-white/12 bg-[#070B14] px-3.5 py-2.5 font-mono text-sm text-white focus:border-white/30 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Card Edition
            </label>
            <select
              value={edition}
              onChange={(e) =>
                setEdition(e.target.value as 'signature' | 'student')
              }
              className="w-full rounded-lg border border-white/12 bg-[#070B14] px-3.5 py-2.5 text-sm text-white focus:border-white/30 focus:outline-none"
            >
              <option value="signature">UniLinked Signature Card</option>
              <option value="student">UniLinked Student Card</option>
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Card Label
            </label>
            <input
              type="text"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="Everyday Wallet Card"
              className="w-full rounded-lg border border-white/12 bg-[#070B14] px-3.5 py-2.5 text-sm text-white focus:border-white/30 focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-5 flex justify-end">
          <Button type="submit" variant="primary" size="md" disabled={pairing}>
            {pairing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Pairing...
              </>
            ) : (
              <>
                <Nfc className="h-4 w-4" />
                Pair NFC Card
              </>
            )}
          </Button>
        </div>
      </form>

      {/* Assigned NFC Cards List */}
      <div className="surface-panel rounded-2xl p-6 sm:p-8">
        <h3 className="font-display text-base font-semibold text-white">
          Paired Cards ({cards.length})
        </h3>

        {cards.length === 0 ? (
          <p className="mt-3 text-sm text-slate-400">
            No physical NFC cards paired to your account yet.
          </p>
        ) : (
          <div className="mt-4 space-y-3">
            {cards.map((card) => {
              const tapLink = `${window.location.origin}/tap/${card.card_uid}`;
              return (
                <div
                  key={card.id}
                  className="flex flex-col justify-between gap-4 rounded-xl border border-white/[0.08] bg-[#070B14] p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-sm font-semibold text-white">
                        {card.card_uid}
                      </span>
                      <span className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium capitalize text-emerald-300">
                        {card.status}
                      </span>
                      <span className="text-[11px] capitalize text-slate-400">
                        {card.card_edition} Edition
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-400">
                      {card.label} · {card.tap_count} tap
                      {card.tap_count === 1 ? '' : 's'}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => copyText(tapLink)}
                    >
                      <Copy className="h-3.5 w-3.5" />
                      Copy Tap Link
                    </Button>
                    <a
                      href={`/tap/${card.card_uid}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg border border-white/12 px-3 py-2 text-xs font-medium text-slate-300 transition hover:bg-white/[0.06] hover:text-white"
                    >
                      Test Tap
                      <ExternalLink className="h-3 w-3" />
                    </a>
                    <button
                      type="button"
                      onClick={() => handleUnpair(card)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-rose-500/25 px-3 py-2 text-xs font-medium text-rose-300 transition hover:bg-rose-500/10"
                    >
                      <Unlink className="h-3.5 w-3.5" />
                      Unpair
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
