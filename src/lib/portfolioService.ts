import type {
  CardRecord,
  NfcCardRecord,
  ProfileRecord,
  ProjectRecord,
} from '../types';
import { isSupabaseConfigured, requireSupabase } from './supabase';

export interface ProfileCompletionItem {
  key: string;
  label: string;
  done: boolean;
}

export function calculateProfileCompletion(
  profile: ProfileRecord | null,
  projects: ProjectRecord[],
  cards: NfcCardRecord[]
): { percentage: number; items: ProfileCompletionItem[] } {
  const items: ProfileCompletionItem[] = [
    {
      key: 'identity',
      label: 'Add full name and student role or headline',
      done: Boolean(profile?.full_name.trim() && profile?.professional_title.trim()),
    },
    {
      key: 'campus',
      label: 'Set university, course/program, and year level',
      done: Boolean(
        profile?.university?.trim() &&
          profile?.course?.trim() &&
          profile?.year_level?.trim()
      ),
    },
    {
      key: 'bio',
      label: 'Write an About Me bio',
      done: Boolean(profile?.bio && profile.bio.trim().length >= 20),
    },
    {
      key: 'avatar',
      label: 'Upload a profile photo',
      done: Boolean(profile?.avatar_url),
    },
    {
      key: 'skills',
      label: 'Add at least 3 skills',
      done: Boolean(profile?.skills && profile.skills.length >= 3),
    },
    {
      key: 'projects',
      label: 'Add at least 1 portfolio project',
      done: projects.length >= 1,
    },
    {
      key: 'published',
      label: 'Publish your student profile live',
      done: Boolean(profile?.is_published),
    },
    {
      key: 'nfc',
      label: 'Pair a physical NFC card',
      done: cards.some((card) => card.status === 'active'),
    },
  ];

  const completed = items.filter((item) => item.done).length;
  return {
    percentage: Math.round((completed / items.length) * 100),
    items,
  };
}

export async function fetchOwnDashboardData(userId: string): Promise<{
  profile: ProfileRecord | null;
  projects: ProjectRecord[];
  cards: NfcCardRecord[];
}> {
  const sb = requireSupabase();

  const [profileRes, projectsRes, cardsRes] = await Promise.all([
    sb.from('profiles').select('*').eq('id', userId).maybeSingle(),
    sb
      .from('projects')
      .select('*')
      .eq('user_id', userId)
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false }),
    sb
      .from('nfc_cards')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false }),
  ]);

  if (profileRes.error) throw profileRes.error;
  if (projectsRes.error) throw projectsRes.error;
  if (cardsRes.error) throw cardsRes.error;

  return {
    profile: profileRes.data as ProfileRecord | null,
    projects: (projectsRes.data ?? []) as ProjectRecord[],
    cards: (cardsRes.data ?? []) as NfcCardRecord[],
  };
}

export async function upsertOwnProfile(
  userId: string,
  updates: Partial<Omit<ProfileRecord, 'id' | 'created_at' | 'updated_at'>>
): Promise<ProfileRecord> {
  const sb = requireSupabase();

  const { data, error } = await sb
    .from('profiles')
    .update(updates)
    .eq('id', userId)
    .select('*')
    .single();

  if (error) {
    if (error.code === '23505') {
      throw new Error('That profile handle is already taken.');
    }
    throw error;
  }

  return data as ProfileRecord;
}

export async function uploadPortfolioFile(
  bucket: 'avatars' | 'project-images' | 'resumes',
  userId: string,
  file: File
): Promise<string> {
  const sb = requireSupabase();
  const safeExt =
    file.name.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '') || 'bin';
  const filePath = `${userId}/${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 8)}.${safeExt}`;

  const { error: uploadError } = await sb.storage
    .from(bucket)
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: false,
    });

  if (uploadError) throw uploadError;

  const { data } = sb.storage.from(bucket).getPublicUrl(filePath);
  return data.publicUrl;
}

export async function createProject(
  userId: string,
  input: {
    title: string;
    category: string;
    year: string;
    description: string;
    outcome: string;
    project_url: string;
    image_url: string | null;
    tags: string[];
  }
): Promise<ProjectRecord> {
  const sb = requireSupabase();
  const { data, error } = await sb
    .from('projects')
    .insert({
      user_id: userId,
      ...input,
    })
    .select('*')
    .single();

  if (error) throw error;
  return data as ProjectRecord;
}

export async function updateProject(
  userId: string,
  projectId: string,
  input: Partial<
    Omit<ProjectRecord, 'id' | 'user_id' | 'created_at' | 'updated_at'>
  >
): Promise<ProjectRecord> {
  const sb = requireSupabase();
  const { data, error } = await sb
    .from('projects')
    .update(input)
    .eq('id', projectId)
    .eq('user_id', userId)
    .select('*')
    .single();

  if (error) throw error;
  return data as ProjectRecord;
}

export async function deleteProject(
  userId: string,
  projectId: string
): Promise<void> {
  const sb = requireSupabase();
  const { error } = await sb
    .from('projects')
    .delete()
    .eq('id', projectId)
    .eq('user_id', userId);

  if (error) throw error;
}

export async function pairNfcCard(
  cardUid: string,
  edition: 'student' | 'signature',
  label: string
): Promise<NfcCardRecord> {
  const sb = requireSupabase();
  const { data, error } = await sb.rpc('pair_nfc_card', {
    p_card_uid: cardUid,
    p_edition: edition,
    p_label: label,
  });

  if (error) throw error;
  return data as NfcCardRecord;
}

export async function unpairNfcCard(cardId: string): Promise<void> {
  const sb = requireSupabase();
  const { error } = await sb.rpc('unpair_nfc_card', {
    p_card_id: cardId,
  });

  if (error) throw error;
}

export async function fetchPublicPortfolio(username: string): Promise<{
  profile: ProfileRecord | null;
  projects: ProjectRecord[];
}> {
  const sb = requireSupabase();
  const cleanHandle = username.trim().toLowerCase();

  const { data: profile, error: profileError } = await sb
    .from('profiles')
    .select('*')
    .eq('username', cleanHandle)
    .eq('is_published', true)
    .maybeSingle();

  if (profileError) throw profileError;
  if (!profile) {
    return { profile: null, projects: [] };
  }

  const { data: projects, error: projectsError } = await sb
    .from('projects')
    .select('*')
    .eq('user_id', profile.id)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false });

  if (projectsError) throw projectsError;

  return {
    profile: profile as ProfileRecord,
    projects: (projects ?? []) as ProjectRecord[],
  };
}

export async function fetchPublishedStudents(): Promise<ProfileRecord[]> {
  const sb = requireSupabase();
  const { data, error } = await sb
    .from('profiles')
    .select('*')
    .eq('is_published', true)
    .order('updated_at', { ascending: false })
    .limit(100);

  if (error) throw error;
  return (data ?? []) as ProfileRecord[];
}

export type StudentSearchResult = Pick<
  ProfileRecord,
  'id' | 'username' | 'full_name' | 'university' | 'avatar_url'
>;

/** Search published public profiles by name, username, or university. */
export async function searchPublishedStudents(
  rawQuery: string,
  limit = 6
): Promise<StudentSearchResult[]> {
  if (!isSupabaseConfigured) return [];
  const clean = rawQuery.trim().replace(/[,()]/g, ' ').trim();
  if (!clean) return [];

  const sb = requireSupabase();
  const pattern = `%${clean}%`;
  const { data, error } = await sb
    .from('profiles')
    .select('id, username, full_name, university, avatar_url')
    .eq('is_published', true)
    .or(
      `full_name.ilike.${pattern},username.ilike.${pattern},university.ilike.${pattern}`
    )
    .order('updated_at', { ascending: false })
    .limit(limit);

  if (error) throw error;
  return (data ?? []) as StudentSearchResult[];
}

export async function recordPortfolioView(username: string): Promise<void> {
  try {
    const sb = requireSupabase();
    await sb.rpc('record_portfolio_view', {
      p_username: username.trim().toLowerCase(),
    });
  } catch {
    // Gracefully ignore if migration 003 has not been applied yet
  }
}

export async function fetchCardWithProfile(cardCode: string): Promise<{
  card: CardRecord | null;
  profile: ProfileRecord | null;
  projects: ProjectRecord[];
}> {
  const sb = requireSupabase();
  const cleanCode = cardCode.trim().toUpperCase();

  const { data: card, error: cardError } = await sb
    .from('cards')
    .select('*')
    .eq('card_code', cleanCode)
    .maybeSingle();

  if (cardError) throw cardError;
  if (!card) {
    return { card: null, profile: null, projects: [] };
  }

  const typedCard = card as CardRecord;
  if (!typedCard.is_active || !typedCard.owner_id) {
    return { card: typedCard, profile: null, projects: [] };
  }

  const [profileRes, projectsRes] = await Promise.all([
    sb
      .from('profiles')
      .select('*')
      .eq('id', typedCard.owner_id)
      .maybeSingle(),
    sb
      .from('projects')
      .select('*')
      .eq('user_id', typedCard.owner_id)
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false }),
  ]);

  if (profileRes.error) throw profileRes.error;
  if (projectsRes.error) throw projectsRes.error;

  return {
    card: typedCard,
    profile: (profileRes.data as ProfileRecord | null) ?? null,
    projects: (projectsRes.data ?? []) as ProjectRecord[],
  };
}

export async function claimCardByCode(
  cardCode: string,
  userId: string
): Promise<CardRecord> {
  const sb = requireSupabase();
  const cleanCode = cardCode.trim().toUpperCase();

  const { data, error } = await sb
    .from('cards')
    .update({
      owner_id: userId,
      claimed_at: new Date().toISOString(),
    })
    .eq('card_code', cleanCode)
    .eq('is_active', true)
    .select('*')
    .single();

  if (error) throw error;
  return data as CardRecord;
}

export async function resolveNfcCard(cardUid: string): Promise<{
  card_uid: string;
  status: string;
  username: string | null;
  is_published: boolean;
} | null> {
  const sb = requireSupabase();
  const { data, error } = await sb.rpc('resolve_nfc_card', {
    p_card_uid: cardUid,
  });

  if (error) throw error;
  const rows = Array.isArray(data) ? data : data ? [data] : [];
  return (rows[0] ?? null) as {
    card_uid: string;
    status: string;
    username: string | null;
    is_published: boolean;
  } | null;
}
