import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AlertCircle, Loader2 } from 'lucide-react';
import { BrandLogo } from '../components/ui/BrandLogo';
import { resolveNfcCard } from '../lib/portfolioService';
import { isSupabaseConfigured } from '../lib/supabase';

export const NfcTapPage: React.FC = () => {
  const { uid, cardUid } = useParams<{ uid?: string; cardUid?: string }>();
  const rawUid = (uid || cardUid || '').trim();
  const navigate = useNavigate();

  const [statusMessage, setStatusMessage] = useState(
    'Resolving UniLinked card...'
  );
  const [invalidCard, setInvalidCard] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const runResolve = async () => {
      if (!rawUid) {
        setInvalidCard('No NFC card ID was provided in this link.');
        return;
      }

      if (!isSupabaseConfigured) {
        setInvalidCard('Supabase is not configured in this environment yet.');
        return;
      }

      try {
        const result = await resolveNfcCard(rawUid);
        if (!active) return;

        // Invalid / unknown card or explicitly disabled card
        if (!result || result.status === 'disabled') {
          setInvalidCard(
            `The card "${rawUid.toUpperCase()}" is either invalid or currently inactive.`
          );
          return;
        }

        // Unassigned card -> send buyer to /signup?card=:uid
        if (result.status === 'unassigned' || !result.username) {
          setStatusMessage('Unassigned card detected. Redirecting to setup...');
          navigate(`/signup?card=${encodeURIComponent(result.card_uid)}`, {
            replace: true,
          });
          return;
        }

        // Paired & active card -> send straight to /u/:username
        if (result.status === 'active' && result.username) {
          setStatusMessage(`Opening /u/${result.username}...`);
          navigate(`/u/${result.username}`, { replace: true });
          return;
        }

        setInvalidCard(
          `The card "${rawUid.toUpperCase()}" is currently inactive.`
        );
      } catch (err) {
        if (!active) return;
        setInvalidCard(
          err instanceof Error
            ? err.message
            : 'Unable to verify this UniLinked NFC card.'
        );
      }
    };

    void runResolve();
    return () => {
      active = false;
    };
  }, [rawUid, navigate]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#060911] px-4 text-center text-slate-200">
      <BrandLogo />
      <div className="surface-panel mt-8 w-full max-w-md rounded-2xl p-7">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-white/12 bg-white/[0.04] text-white">
          {invalidCard ? (
            <AlertCircle className="h-5 w-5 text-rose-400" />
          ) : (
            <Loader2 className="h-5 w-5 animate-spin" />
          )}
        </div>
        <h1 className="mt-4 font-display text-lg font-semibold text-white">
          {invalidCard ? 'Invalid or Inactive UniLinked Card' : 'Opening UniLinked'}
        </h1>
        <p className="mt-2 text-sm text-slate-400">
          {invalidCard ?? statusMessage}
        </p>

        {invalidCard && (
          <div className="mt-6 flex items-center justify-center gap-3">
            <Link
              to="/login"
              className="rounded-lg bg-white px-4 py-2 text-xs font-semibold text-[#060911] transition hover:bg-slate-200"
            >
              Sign In
            </Link>
            <Link
              to="/"
              className="rounded-lg border border-white/12 px-4 py-2 text-xs font-medium text-slate-200 transition hover:bg-white/[0.06]"
            >
              Back to Home
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};
