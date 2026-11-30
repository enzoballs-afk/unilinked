import type { VercelRequest, VercelResponse } from '@vercel/node';
import { createClient } from '@supabase/supabase-js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const rawUsername = req.query.username;
  const username = (Array.isArray(rawUsername) ? rawUsername[0] : rawUsername || '')
    .trim()
    .toLowerCase();

  if (!username) {
    return res.status(400).json({ error: 'Missing username parameter.' });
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

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select(
      'id, username, full_name, professional_title, location, bio, contact_email, avatar_url, resume_url, theme, skills, social_links, is_published, updated_at'
    )
    .eq('username', username)
    .eq('is_published', true)
    .maybeSingle();

  if (profileError) {
    return res.status(500).json({ error: profileError.message });
  }

  if (!profile) {
    return res.status(404).json({ error: 'Published portfolio not found.' });
  }

  const { data: projects, error: projectsError } = await supabase
    .from('projects')
    .select(
      'id, title, category, year, description, outcome, project_url, image_url, tags, sort_order'
    )
    .eq('user_id', profile.id)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false });

  if (projectsError) {
    return res.status(500).json({ error: projectsError.message });
  }

  return res.status(200).json({
    profile,
    projects: projects ?? [],
  });
}
