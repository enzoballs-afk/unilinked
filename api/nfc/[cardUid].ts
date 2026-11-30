import type { VercelRequest, VercelResponse } from '@vercel/node';
import { createClient } from '@supabase/supabase-js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const rawUid = req.query.cardUid;
  const cardUid = Array.isArray(rawUid) ? rawUid[0] : rawUid;

  if (!cardUid) {
    return res.status(400).json({ error: 'Missing cardUid parameter.' });
  }

  const supabaseUrl =
    process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '';
  const supabaseKey =
    process.env.SUPABASE_PUBLISHABLE_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    process.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
    process.env.VITE_SUPABASE_ANON_KEY ||
    '';

  if (!supabaseUrl || !supabaseKey) {
    return res.status(503).json({
      error: 'Supabase environment variables are not configured on the server.',
    });
  }

  const supabase = createClient(supabaseUrl, supabaseKey);
  const { data, error } = await supabase.rpc('resolve_nfc_card', {
    p_card_uid: cardUid,
  });

  if (error) {
    return res.status(500).json({ error: error.message });
  }

  const row = Array.isArray(data) ? data[0] : data;

  if (!row || row.status === 'disabled') {
    return res.redirect(302, `/card/${encodeURIComponent(cardUid)}`);
  }

  if (row.status === 'unassigned' || !row.username) {
    return res.redirect(
      302,
      `/signup?card=${encodeURIComponent(row.card_uid || cardUid)}`
    );
  }

  return res.redirect(302, `/u/${encodeURIComponent(row.username)}`);
}
