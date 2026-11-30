import { MessageSquare } from 'lucide-react';
import { fetchConversationThreads, subscribeToMessages } from '../lib/messageService';
import { ChatDrawer } from '../components/ui/ChatDrawer';
import { useAuth } from '../contexts/AuthContext';
import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Link } from 'react-router-dom';
import {
  ExternalLink,
  LayoutDashboard,
  Loader2,
  LogOut,
  Nfc,
  Pencil,
  Settings,
} from 'lucide-react';
import { AccountSettingsTab } from '../components/dashboard/AccountSettingsTab';
import { NfcCardsTab } from '../components/dashboard/NfcCardsTab';
import {
  OverviewTab,
  type DashboardTab,
} from '../components/dashboard/OverviewTab';
import { PortfolioEditorTab } from '../components/dashboard/PortfolioEditorTab';
import { BrandLogo } from '../components/ui/BrandLogo';
import { Toast } from '../components/ui/Toast';
import { useAuth } from '../contexts/AuthContext';
import {
  calculateProfileCompletion,
  fetchOwnDashboardData,
  upsertOwnProfile,
} from '../lib/portfolioService';
import type {
  NfcCardRecord,
  ProfileRecord,
  ProjectRecord,
} from '../types';

export const DashboardPage: React.FC = () => {
  const { user, signOut } = useAuth();
  // Add new Messages tab
  const [threads, setThreads] = useState<Array<{ otherUserId: string; lastMessage: any; unreadCount: number }>>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedThreadId, setSelectedThreadId] = useState<string>('');
  const { user } = useAuth();

  // Load conversation threads on mount and when user changes
  useEffect(() => {
    if (!user) return;
    void (async () => {
      const conv = await fetchConversationThreads();
      setThreads(conv);
    })();
    // Subscribe to realtime updates for messages involving the current user
    const channel = supabase
      .channel('public:messages')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'messages' }, (payload) => {
        // Refresh threads on any change
        void (async () => {
          const conv = await fetchConversationThreads();
          setThreads(conv);
        })();
      })
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  // Add Messages tab to tabs array (insert after 'nfc')
  const tabs: { id: DashboardTab; label: string; icon: React.ReactNode }[] = [
    {
      id: 'overview',
      label: 'Overview',
      icon: <LayoutDashboard className="h-4 w-4" />, 
    },
    {
      id: 'editor',
      label: 'Edit Portfolio',
      icon: <Pencil className="h-4 w-4" />, 
    },
    {
      id: 'nfc',
      label: 'NFC Cards',
      icon: <Nfc className="h-4 w-4" />, 
    },
    {
      id: 'messages',
      label: 'Messages',
      icon: <MessageSquare className="h-4 w-4" />, 
    },
    {
      id: 'settings',
      label: 'Account Settings',
      icon: <Settings className="h-4 w-4" />, 
    },
  ];

  // Render Messages tab content
  const renderMessagesTab = () => (
    <div className="space-y-4">
      {threads.length === 0 && (
        <p className="text-sm text-slate-400">No conversations yet. Start a chat from a public profile.</p>
      )}
      {threads.map((thread) => (
        <button
          key={thread.otherUserId}
          type="button"
          className="flex w-full items-start gap-3 rounded-lg bg-white/5 p-3 hover:bg-white/10"
          onClick={() => {
            setSelectedThreadId(thread.otherUserId);
            setDrawerOpen(true);
          }}
        >
          {/* Placeholder avatar */}
          <div className="h-10 w-10 flex-shrink-0 rounded-full bg-slate-600" />
          <div className="flex-1 text-left">
            <p className="font-medium text-slate-100">{thread.otherUserId}</p>
            <p className="text-xs text-slate-400 line-clamp-1">{thread.lastMessage.content}</p>
          </div>
          <div className="flex flex-col items-end space-y-1">
            <span className="text-xs text-slate-500">
              {new Date(thread.lastMessage.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
            </span>
            {thread.unreadCount > 0 && (
              <span className="inline-flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-red-600 px-1 text-xs font-medium text-white">
                {thread.unreadCount}
              </span>
            )}
          </div>
        </button>
      ))}
    </div>
  );

  // Existing component code continues below (no change to other parts)

  const [profile, setProfile] = useState<ProfileRecord | null>(null);
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [cards, setCards] = useState<NfcCardRecord[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [togglingPublish, setTogglingPublish] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    if (!user) return;
    try {
      setLoadingData(true);
      setErrorMsg(null);
      const data = await fetchOwnDashboardData(user.id);
      setProfile(data.profile);
      setProjects(data.projects);
      setCards(data.cards);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Failed to load dashboard data from Supabase.'
      );
    } finally {
      setLoadingData(false);
    }
  }, [user]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  useEffect(() => {
    if (!toastMsg) return;
    const timer = window.setTimeout(() => setToastMsg(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toastMsg]);

  const handleTogglePublish = async () => {
    if (!user || !profile) return;
    try {
      setTogglingPublish(true);
      const updated = await upsertOwnProfile(user.id, {
        is_published: !profile.is_published,
      });
      setProfile(updated);
      setToastMsg(
        updated.is_published
          ? 'Your portfolio is now published live.'
          : 'Your portfolio has been switched to Draft.'
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Could not update publish status.'
      );
    } finally {
      setTogglingPublish(false);
    }
  };

  const handleCopyLink = (url: string) => {
    navigator.clipboard.writeText(url);
    setToastMsg('Copied portfolio link to clipboard.');
  };

  const completion = calculateProfileCompletion(profile, projects, cards);

  const tabs: { id: DashboardTab; label: string; icon: React.ReactNode }[] = [
    {
      id: 'overview',
      label: 'Overview',
      icon: <LayoutDashboard className="h-4 w-4" />,
    },
    {
      id: 'editor',
      label: 'Edit Portfolio',
      icon: <Pencil className="h-4 w-4" />,
    },
    {
      id: 'nfc',
      label: 'NFC Cards',
      icon: <Nfc className="h-4 w-4" />,
    },
    {
      id: 'settings',
      label: 'Account Settings',
      icon: <Settings className="h-4 w-4" />,
    },
  ];

  return (
    <div className="min-h-screen bg-[#060911] text-slate-100">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#060911]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <Link to="/" className="inline-flex items-center">
              <BrandLogo />
            </Link>
            <span className="hidden rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[11px] font-medium text-slate-300 sm:inline-block">
              Dashboard
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            {profile && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    handleCopyLink(
                      `${window.location.origin}/u/${profile.username}`
                    )
                  }
                  className="hidden cursor-pointer items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-white/[0.09] sm:inline-flex"
                >
                  Copy Link
                </button>
                <a
                  href={`/u/${profile.username}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-white/[0.09]"
                >
                  View Public Portfolio
                  <ExternalLink className="h-3 w-3" />
                </a>
              </>
            )}
            <button
              type="button"
              onClick={() => void signOut()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/10 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:bg-white/[0.06] hover:text-white"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Log Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Sub-Navigation Tabs */}
        <div className="mb-8 flex flex-wrap items-center gap-2 border-b border-white/[0.08] pb-4">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-medium transition sm:text-sm ${
                activeTab === tab.id
                  ? 'bg-white text-[#060911]'
                  : 'text-slate-400 hover:bg-white/[0.05] hover:text-white'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        {loadingData ? (
          <div className="flex min-h-[320px] items-center justify-center">
            <div className="flex items-center gap-3 text-sm text-slate-400">
              <Loader2 className="h-4 w-4 animate-spin text-white" />
              <span>Loading your workspace...</span>
            </div>
          </div>
        ) : errorMsg ? (
          <div className="surface-panel rounded-2xl p-6 text-sm text-rose-200">
            <p className="font-semibold text-white">Unable to load dashboard</p>
            <p className="mt-1 text-rose-300">{errorMsg}</p>
          </div>
        ) : !profile ? (
          <div className="surface-panel rounded-2xl p-6 text-sm text-slate-300">
            <p className="font-semibold text-white">Profile record not found</p>
            <p className="mt-1 text-slate-400">
              Ensure the database schema migration in{' '}
              <code className="font-mono">supabase/migrations/001_initial_schema.sql</code>{' '}
              has been applied in Supabase.
            </p>
          </div>
        ) : (
          <>
                    {activeTab === 'messages' && (
          renderMessagesTab()
        )}
              <OverviewTab
                profile={profile}
                projects={projects}
                cards={cards}
                completion={completion}
                togglingPublish={togglingPublish}
                onTogglePublish={handleTogglePublish}
                onSwitchTab={setActiveTab}
                onCopyLink={handleCopyLink}
              />
            )}

            {activeTab === 'editor' && user && (
              <PortfolioEditorTab
                userId={user.id}
                profile={profile}
                projects={projects}
                hasActiveCard={cards.some((c) => c.status === 'active')}
                onSwitchToNfc={() => setActiveTab('nfc')}
                onProfileUpdated={setProfile}
                onProjectsUpdated={setProjects}
                onNotify={setToastMsg}
              />
            )}

            {activeTab === 'nfc' && (
              <NfcCardsTab
                profile={profile}
                cards={cards}
                onCardsUpdated={(nextCards) => {
                  setCards(nextCards);
                  if (!nextCards.some((c) => c.status === 'active')) {
                    setProfile((prev) =>
                      prev ? { ...prev, is_published: false } : prev
                    );
                  }
                }}
                onNotify={setToastMsg}
              />
            )}

            {activeTab === 'settings' && (
              <AccountSettingsTab
                profile={profile}
                onProfileUpdated={setProfile}
                onNotify={setToastMsg}
              />
            )}
          </>
        )}
      </main>

      <Toast message={toastMsg} onDismiss={() => setToastMsg(null)} />
    </div>
  );
};
