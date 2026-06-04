/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Trash2, 
  Save, 
  X, 
  Youtube, 
  FileDown, 
  TrendingUp, 
  CheckCircle, 
  AlertTriangle, 
  Settings, 
  LogOut,
  Sparkles,
  Link2,
  Lock
} from 'lucide-react';
import { BlogPost, BlogPrompt, AssetLink, WebsiteLink, AdConfig, AdPlacement } from '../types';
import { 
  createNewPost, 
  updateExistingPost, 
  deleteExistingPost, 
  clearAllPostsDatabase,
  signInWithEmailPassword, 
  signOutUser, 
  isFallbackMode,
  getGlobalAdPlacements,
  saveGlobalAdPlacements
} from '../supabase';

interface AdminPanelProps {
  posts: BlogPost[];
  onRefresh: () => void;
  onClose: () => void;
  currentAdmin: any;
  setCurrentAdmin: (user: any) => void;
  onEditPost: BlogPost | null;
  clearEditPost: () => void;
}

const CATEGORIES = ["Tutorial", "Prompts", "Resources", "Development", "Design"];

export default function AdminPanel({ 
  posts, 
  onRefresh, 
  onClose, 
  currentAdmin, 
  setCurrentAdmin,
  onEditPost,
  clearEditPost
}: AdminPanelProps) {
  // --- STATE LAYER ---
  const [activeTab, setActiveTab] = useState<'posts' | 'ads'>('posts');
  const [globalAdPlacements, setGlobalAdPlacements] = useState<AdPlacement[]>([]);

  useEffect(() => {
    setGlobalAdPlacements(getGlobalAdPlacements());
  }, []);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [summary, setSummary] = useState('');
  const [content, setContent] = useState('');
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [bannerImage, setBannerImage] = useState('');
  
  // YouTube Template Specific states
  const [isYoutubeTemplate, setIsYoutubeTemplate] = useState(true);
  const [prompts, setPrompts] = useState<BlogPrompt[]>([{ title: 'AI Prompt', content: '' }]);
  const [assets, setAssets] = useState<AssetLink[]>([]);
  const [links, setLinks] = useState<WebsiteLink[]>([]);
  const [adPositions, setAdPositions] = useState<AdConfig>({
    header: true,
    midContent: true,
    sidebar: true,
    footer: true,
  });

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showSqlCheatsheet, setShowSqlCheatsheet] = useState(false);

  // --- POPULATE ON EDIT ---
  useEffect(() => {
    if (onEditPost) {
      setTitle(onEditPost.title);
      setCategory(onEditPost.category);
      setSummary(onEditPost.summary);
      setContent(onEditPost.content);
      setYoutubeUrl(onEditPost.youtubeUrl || '');
      setBannerImage(onEditPost.bannerImage || '');
      setIsYoutubeTemplate(onEditPost.isYoutubeTemplate);
      setPrompts(onEditPost.prompts || [{ title: 'AI Prompt', content: '' }]);
      setAssets(onEditPost.downloadableAssets || []);
      setLinks(onEditPost.websiteLinks || []);
      setAdPositions(onEditPost.adPositions);
      setSelectedPostId(onEditPost.id);
    } else {
      resetForm();
    }
  }, [onEditPost]);

  const resetForm = () => {
    setTitle('');
    setCategory(CATEGORIES[0]);
    setSummary('');
    setContent('');
    setYoutubeUrl('');
    setBannerImage('');
    setIsYoutubeTemplate(true);
    setPrompts([{ title: 'AI Prompt', content: '' }]);
    setAssets([]);
    setLinks([]);
    setAdPositions({
      header: true,
      midContent: true,
      sidebar: true,
      footer: true,
    });
    setSelectedPostId(null);
    clearEditPost();
  };

  // --- DYNAMIC FORM HANDLERS ---
  const addPromptField = () => {
    setPrompts([...prompts, { title: `AI Prompt #${prompts.length + 1}`, content: '' }]);
  };

  const updatePromptField = (index: number, key: keyof BlogPrompt, value: string) => {
    const next = [...prompts];
    next[index] = { ...next[index], [key]: value };
    setPrompts(next);
  };

  const removePromptField = (index: number) => {
    const next = prompts.filter((_, i) => i !== index);
    setPrompts(next.length ? next : [{ title: 'AI Prompt', content: '' }]);
  };

  const addAssetField = () => {
    setAssets([...assets, { name: '', url: '', size: '' }]);
  };

  const updateAssetField = (index: number, key: keyof AssetLink, value: string) => {
    const next = [...assets];
    next[index] = { ...next[index], [key]: value };
    setAssets(next);
  };

  const removeAssetField = (index: number) => {
    setAssets(assets.filter((_, i) => i !== index));
  };

  const addLinkField = () => {
    setLinks([...links, { label: '', url: '' }]);
  };

  const updateLinkField = (index: number, key: keyof WebsiteLink, value: string) => {
    const next = [...links];
    next[index] = { ...next[index], [key]: value };
    setLinks(next);
  };

  const removeLinkField = (index: number) => {
    setLinks(links.filter((_, i) => i !== index));
  };

  // --- SIGN IN/OUT ---
  const handleEmailPasswordLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail.trim() || !loginPassword.trim()) {
      setErrorMessage("Please fill in both email and password fields.");
      return;
    }
    setLoading(true);
    setErrorMessage('');
    signInWithEmailPassword(
      loginEmail,
      loginPassword,
      (user) => {
        setCurrentAdmin(user);
        setLoading(false);
        setSuccessMessage(`Welcome back! Creator access granted.`);
        setTimeout(() => setSuccessMessage(''), 4000);
      },
      (err) => {
        setErrorMessage(err instanceof Error ? err.message : String(err));
        setLoading(false);
      }
    );
  };

  const handleLogout = () => {
    signOutUser(() => {
      setCurrentAdmin(null);
      resetForm();
    });
  };

  // --- SAVE OPERATION ---
  const handleSavePost = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!title.trim() || !summary.trim() || !content.trim()) {
      setErrorMessage("Please complete all required fields (Title, Summary, Content).");
      return;
    }

    const payload = {
      title,
      slug: title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
      category,
      summary,
      content,
      youtubeUrl: youtubeUrl.trim() || undefined,
      bannerImage: bannerImage.trim() || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80",
      isYoutubeTemplate,
      prompts: isYoutubeTemplate ? prompts.filter(p => p.content.trim()) : undefined,
      downloadableAssets: isYoutubeTemplate ? assets.filter(a => a.name.trim() && a.url.trim()) : undefined,
      websiteLinks: isYoutubeTemplate ? links.filter(l => l.label.trim() && l.url.trim()) : undefined,
      adPositions,
    };

    setLoading(true);
    try {
      if (selectedPostId) {
        await updateExistingPost(selectedPostId, payload);
        setSuccessMessage('Successfully updated YouTube Resource Post!');
      } else {
        await createNewPost(payload);
        setSuccessMessage('Successfully created and published new YouTube Resource Post!');
      }
      onRefresh();
      resetForm();
      setTimeout(() => setSuccessMessage(''), 4000);
    } catch (err: any) {
      setErrorMessage(err instanceof Error ? err.message : "Error saving database document.");
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePost = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this post permanently? This cannot be undone.")) return;
    setLoading(true);
    setErrorMessage('');
    setSuccessMessage('');
    try {
      await deleteExistingPost(id);
      setSuccessMessage('Post deleted successfully.');
      onRefresh();
      if (selectedPostId === id) resetForm();
      setTimeout(() => setSuccessMessage(''), 4000);
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err instanceof Error ? err.message : String(err));
      setSuccessMessage('Post deleted from local cache storage successfully.');
      onRefresh();
      if (selectedPostId === id) resetForm();
      setTimeout(() => setSuccessMessage(''), 4000);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAllPosts = async () => {
    if (!window.confirm("CRITICAL WARNING: Are you sure you want to delete ALL posts permanently from both cloud databases? This will show 'no posts' to ALL users and cannot be undone.")) return;
    setLoading(true);
    setErrorMessage('');
    setSuccessMessage('');
    try {
      await clearAllPostsDatabase();
      setSuccessMessage('All posts have been successfully wiped from all databases.');
      onRefresh();
      resetForm();
      setTimeout(() => setSuccessMessage(''), 4000);
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err instanceof Error ? err.message : "Error purging databases.");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveAdPlacements = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');
    setLoading(true);
    try {
      saveGlobalAdPlacements(globalAdPlacements);
      setSuccessMessage('Ad Placement Overrides applied successfully and synchronized!');
      setTimeout(() => setSuccessMessage(''), 4000);
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to apply Ad Placement overrides.');
    } finally {
      setLoading(false);
    }
  };

  const selectForEdit = (post: BlogPost) => {
    setTitle(post.title);
    setCategory(post.category);
    setSummary(post.summary);
    setContent(post.content);
    setYoutubeUrl(post.youtubeUrl || '');
    setBannerImage(post.bannerImage || '');
    setIsYoutubeTemplate(post.isYoutubeTemplate);
    setPrompts(post.prompts || [{ title: 'AI Prompt', content: '' }]);
    setAssets(post.downloadableAssets || []);
    setLinks(post.websiteLinks || []);
    setAdPositions(post.adPositions);
    setSelectedPostId(post.id);
  };

  // --- RENDERS ---
  return (
    <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden shadow-sm" id="admin-panel">
      {/* Title Header */}
      <div className="bg-neutral-900 px-6 py-4 flex items-center justify-between text-white border-b border-neutral-800">
        <div className="flex items-center gap-2">
          <Settings className="w-5 h-5 text-rose-500 animate-spin-slow" />
          <h2 className="font-display font-medium text-lg leading-none tracking-tight">
            Mallu Prompter — Channel Admin Portal
          </h2>
        </div>
        
        <div className="flex items-center gap-3">
          {isFallbackMode && (
            <span className="bg-amber-500/10 text-amber-300 border border-amber-500/30 font-mono text-[10px] px-2.5 py-0.5 rounded uppercase tracking-wider">
              Preview Mode (LocalStorage Backed)
            </span>
          )}
          <button 
            type="button"
            onClick={onClose}
            className="text-neutral-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* ERROR / SUCCESS ALERTS */}
      {errorMessage && (
        <div className="border-b divide-y divide-red-100">
          <div className="p-4 bg-red-50 flex items-start gap-2.5 text-xs text-red-750 font-medium">
            <AlertTriangle className="w-4 h-4 text-red-500 shrink-0 mt-0.5 animate-bounce" />
            <div className="flex-1">
              <span className="font-bold underline text-red-800">Database Action Safe-fail Activated:</span>
              <p className="mt-1 leading-relaxed text-red-800 break-normal">
                {errorMessage}
              </p>
              
              {errorMessage.includes("Database Write Blocked") && (
                <div className="mt-3.5 space-y-2">
                  <div className="bg-white/80 backdrop-blur-xs p-3 rounded-lg border border-red-200 text-red-900 shadow-xs">
                    <p className="font-bold text-[11px] uppercase tracking-wide text-rose-700 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" /> Post Has Been Saved Successfully (Offline Sync Alert!)
                    </p>
                    <p className="text-[11px] text-neutral-600 mt-1 leading-relaxed">
                      We've safely saved your post to the browser's <strong>Local Storage Fallback Cache</strong>. It will appear on your dashboard and live feed immediately so your flow is completely uninterrupted! You can continue testing standard features.
                    </p>
                  </div>
                  
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => setShowSqlCheatsheet(!showSqlCheatsheet)}
                      className="bg-red-150 hover:bg-red-200 text-red-800 font-mono text-[10px] font-bold px-2.5 py-1.5 rounded-md transition-colors cursor-pointer flex items-center gap-1 border border-red-200/50"
                    >
                      <span>{showSqlCheatsheet ? 'Hide' : 'Show'} Database Table SQL Script (To fix Supabase permanently)</span>
                    </button>
                    
                    {showSqlCheatsheet && (
                      <div className="mt-2.5 p-3.5 bg-neutral-900 text-neutral-200 font-mono text-[10px] rounded-lg border border-neutral-800 space-y-3 shadow-inner selection:bg-rose-500 selection:text-white">
                        <div className="flex items-center justify-between text-neutral-400 border-b border-neutral-800 pb-2">
                          <span>SQL CHEATSHEET FOR SUPABASE</span>
                          <span className="text-[9px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 px-1.5 py-0.5 rounded uppercase tracking-wider">Execute in SQL Editor</span>
                        </div>
                        <p className="text-neutral-400 leading-normal">
                          If your `posts` table is not yet created, or if RLS policies are preventing writes, copy this exact script and run it in your **Supabase Dashboard &gt; SQL Editor &gt; New Query**:
                        </p>
                        <pre className="overflow-x-auto whitespace-pre-wrap p-2.5 bg-neutral-950 rounded border border-neutral-900 text-rose-400 text-[10px] leading-relaxed max-h-56">
{`CREATE TABLE IF NOT EXISTS posts (
  id text PRIMARY KEY,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  title text NOT NULL,
  slug text UNIQUE NOT NULL,
  category text NOT NULL,
  summary text NOT NULL,
  content text NOT NULL,
  youtube_url text,
  banner_image text,
  views integer DEFAULT 0 NOT NULL,
  likes integer DEFAULT 0 NOT NULL,
  is_youtube_template boolean DEFAULT true NOT NULL,
  prompts jsonb DEFAULT '[]'::jsonb NOT NULL,
  downloadable_assets jsonb DEFAULT '[]'::jsonb NOT NULL,
  website_links jsonb DEFAULT '[]'::jsonb NOT NULL,
  ad_positions jsonb DEFAULT '{"header": true, "midContent": true, "sidebar": true, "footer": true}'::jsonb NOT NULL
);

-- Enable RLS and setup public permisssive access
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public Read Access" ON posts;
CREATE POLICY "Public Read Access" ON posts FOR SELECT TO public USING (true);

DROP POLICY IF EXISTS "All Access for Anonymous/Authenticated" ON posts;
CREATE POLICY "All Access for Anonymous/Authenticated" ON posts FOR ALL TO public USING (true) WITH CHECK (true);`}
                        </pre>
                        <div className="text-[9px] text-neutral-500 pt-1 leading-normal">
                          *Note: The id column is mapped as a string (Text) to allow custom client-side generated UUIDs/slugs for offline fallback support. Running this SQL will fully fix all write permission/table structure issues of the live postgres base immediately.*
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {successMessage && (
        <div className="p-4 bg-green-50 border-b border-green-100 flex items-start gap-2.5 text-xs text-green-700 font-medium animate-copy-flash">
          <CheckCircle className="w-4 h-4 text-green-500 shrink-0 mt-0.5" />
          <div>{successMessage}</div>
        </div>
      )}

      {/* LOGIN PROMPT GUARD */}
      {!currentAdmin ? (
        <div className="p-8 sm:p-12 text-center max-w-sm mx-auto flex flex-col items-center" id="creator-login">
          <div className="w-12 h-12 rounded-full bg-rose-50 flex items-center justify-center text-rose-500 mb-4 shadow-xs">
            <Lock className="w-5 h-5 animate-pulse" />
          </div>
          <h3 className="font-display font-medium text-neutral-800 text-lg mb-1 leading-snug">
            Creator Dashboard Sign In
          </h3>
          <p className="text-neutral-500 text-xs leading-relaxed mb-6 font-sans">
            Please enter your administrator coordinates below to unlock post composition and sponsor tools.
          </p>

          <form onSubmit={handleEmailPasswordLogin} className="space-y-4 w-full text-left" id="login-form">
            <div>
              <label className="block text-[10px] font-mono font-bold text-neutral-400 uppercase tracking-wide mb-1.5">
                Channel Admin Email
              </label>
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="admin@channel.com"
                className="w-full bg-neutral-50 border border-neutral-200 text-xs focus:border-neutral-800 focus:bg-white rounded-lg px-3 py-2.5 text-neutral-800 outline-none transition-all placeholder:text-neutral-350"
              />
            </div>

            <div>
              <label className="block text-[10px] font-mono font-bold text-neutral-400 uppercase tracking-wide mb-1.5">
                Secret Password
              </label>
              <input
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full bg-neutral-50 border border-neutral-200 text-xs focus:border-neutral-800 focus:bg-white rounded-lg px-3 py-2.5 text-neutral-800 outline-none transition-all placeholder:text-neutral-350"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 bg-neutral-900 hover:bg-neutral-800 text-white font-mono font-bold py-2.5 px-4 rounded-lg text-xs tracking-wide shadow-xs transition-colors cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <Lock className="w-3.5 h-3.5" />
              {loading ? 'Verifying Credentials...' : 'Authenticate Access'}
            </button>
          </form>
        </div>
      ) : (
        /* ADMIN LOGGED-IN WORKSPACE */
        <div className="flex flex-col bg-slate-950 text-neutral-100 min-h-[600px]">
          {/* Admin panel sub header with Tab switches */}
          <div className="border-b border-neutral-800 bg-neutral-900 px-6 py-3 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2 bg-neutral-950/80 p-1 rounded-xl border border-neutral-800">
              <button
                type="button"
                onClick={() => setActiveTab('posts')}
                className={`px-4 py-1.5 rounded-lg text-xs font-mono font-bold tracking-wide uppercase transition-all duration-200 cursor-pointer ${
                  activeTab === 'posts'
                    ? 'bg-rose-600 text-white shadow-md shadow-rose-900/30'
                    : 'text-neutral-400 hover:text-white bg-transparent'
                }`}
              >
                Post Composer
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('ads')}
                className={`px-4 py-1.5 rounded-lg text-xs font-mono font-bold tracking-wide uppercase transition-all duration-200 cursor-pointer ${
                  activeTab === 'ads'
                    ? 'bg-rose-600 text-white shadow-md shadow-rose-900/30'
                    : 'text-neutral-400 hover:text-white bg-transparent'
                }`}
              >
                Ad Placement Network
              </button>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xs text-neutral-400 font-mono">
                Operator: <strong className="text-rose-500 font-bold">{currentAdmin.email}</strong>
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-1 bg-neutral-800 hover:bg-red-950 hover:text-red-400 border border-neutral-700 hover:border-red-900 px-3 py-1.5 rounded-lg transition-all font-mono text-xs text-neutral-300 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            </div>
          </div>

          {activeTab === 'posts' ? (
            <div className="flex flex-col lg:flex-row divide-y lg:divide-y-0 lg:divide-x divide-neutral-200 bg-white text-neutral-800">
              
              {/* LEFT CONTAINER: NEW POST FORM */}
              <form onSubmit={handleSavePost} className="flex-1 p-6 space-y-6">
                <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
                  <span className="font-mono text-xs font-bold text-neutral-500 uppercase tracking-wider">
                    {selectedPostId ? `Editing Post (ID: ${selectedPostId})` : 'Draft a New Post / Video Kit'}
                  </span>
                </div>

            {/* Title & Category Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <label className="block text-xs font-mono font-bold text-neutral-500 uppercase tracking-wide mb-1.5">
                  Post Title *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Automate AI Trading Bots with Python and Gemini API"
                  className="w-full bg-neutral-50 border border-neutral-200 text-sm focus:border-neutral-800 focus:bg-white rounded-lg px-3.5 py-2 text-neutral-800 outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-mono font-bold text-neutral-500 uppercase tracking-wide mb-1.5">
                  Category *
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-neutral-50 border border-neutral-200 text-sm focus:border-neutral-800 focus:bg-white rounded-lg px-3 py-2 text-neutral-800 outline-none transition-all"
                >
                  {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                </select>
              </div>
            </div>

            {/* Image Banner and YouTube Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono font-bold text-neutral-500 uppercase tracking-wide mb-1.5">
                  YouTube Video Link (Optional)
                </label>
                <div className="relative">
                  <Youtube className="absolute left-3 top-2.5 w-4.5 h-4.5 text-neutral-400" />
                  <input
                    type="url"
                    value={youtubeUrl}
                    onChange={(e) => setYoutubeUrl(e.target.value)}
                    placeholder="https://www.youtube.com/watch?v=..."
                    className="w-full bg-neutral-50 border border-neutral-200 text-sm focus:border-neutral-800 focus:bg-white rounded-lg pl-10 pr-3.5 py-2 text-neutral-800 outline-none transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono font-bold text-neutral-500 uppercase tracking-wide mb-1.5">
                  Custom Banner Image URL (Optional)
                </label>
                <div className="relative">
                  <Link2 className="absolute left-3 top-2.5 w-4.5 h-4.5 text-neutral-400" />
                  <input
                    type="url"
                    value={bannerImage}
                    onChange={(e) => setBannerImage(e.target.value)}
                    placeholder="Unsplash image URL..."
                    className="w-full bg-neutral-50 border border-neutral-200 text-sm focus:border-neutral-800 focus:bg-white rounded-lg pl-10 pr-3.5 py-2 text-neutral-800 outline-none transition-all"
                  />
                </div>
              </div>
            </div>

            {/* Summary */}
            <div>
              <label className="block text-xs font-mono font-bold text-neutral-500 uppercase tracking-wide mb-1.5">
                Short Summary * (Max 300 words)
              </label>
              <textarea
                required
                rows={2}
                value={summary}
                maxLength={450}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="Brief intro for post search items and feed, keeping users hooked."
                className="w-full bg-neutral-50 border border-neutral-200 text-sm focus:border-neutral-800 focus:bg-white rounded-lg px-3.5 py-2 text-neutral-800 outline-none transition-all resize-none"
              />
            </div>

            {/* Markdown Content */}
            <div>
              <label className="block text-xs font-mono font-bold text-neutral-500 uppercase tracking-wide mb-1.5 flex items-center justify-between">
                <span>Main Article / Steps *</span>
                <span className="text-[10px] text-neutral-400 font-normal lowercase normal-case">Supports [ad] tag</span>
              </label>
              <textarea
                required
                rows={7}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Share your tutorial steps. Supporting paragraphs..."
                className="w-full bg-neutral-50 border border-neutral-200 text-sm focus:border-neutral-800 focus:bg-white rounded-lg px-3.5 py-2 text-neutral-800 font-mono outline-none transition-all"
              />
              <p className="text-[10px] text-neutral-500 mt-1 shadow-2xs leading-relaxed font-sans bg-amber-50/50 border border-amber-100 p-2 rounded-md">
                💡 <strong>Tip:</strong> If the <strong>Mid-Content Ad</strong> is enabled, you can write <code className="bg-neutral-100 border border-neutral-200 text-rose-600 font-mono font-bold px-1 py-0.5 rounded text-[11px]">[ad]</code> or <code className="bg-neutral-100 border border-neutral-200 text-rose-600 font-mono font-bold px-1 py-0.5 rounded text-[11px]">[ad-slot]</code> at any point in your text to position the advertisement exactly there. If no tag is found, it will automatically render centered between your paragraphs.
              </p>
            </div>

            {/* --- YOUTUBE ESSENTIAL TEMPLATE TOGGLE SECTION --- */}
            <div className="border border-neutral-200 rounded-xl p-5 bg-neutral-50/50 space-y-4">
              <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
                <div className="flex items-center gap-2">
                  <Youtube className="w-5 h-5 text-rose-600" />
                  <div>
                    <span className="font-display font-medium text-sm text-neutral-800 block leading-tight">
                      YouTube Resources Kit Template
                    </span>
                    <span className="text-[11px] text-neutral-400">
                      Enable copyable prompts, download links, and assets slots.
                    </span>
                  </div>
                </div>
                
                <input
                  type="checkbox"
                  checked={isYoutubeTemplate}
                  onChange={(e) => setIsYoutubeTemplate(e.target.checked)}
                  className="w-4 h-4 accent-rose-600 outline-none"
                />
              </div>

              {isYoutubeTemplate && (
                <div className="space-y-6">
                  
                  {/* DYNAMIC PROMPTS AREA */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-mono font-bold text-neutral-500 uppercase tracking-wide flex items-center gap-1">
                        <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                        AI Prompts Catalog ({prompts.length})
                      </span>
                      <button
                        type="button"
                        onClick={addPromptField}
                        className="flex items-center gap-1 bg-white hover:bg-neutral-100 border border-neutral-200 px-2 py-0.5 rounded text-[11px] font-mono text-neutral-600 cursor-pointer"
                      >
                        <Plus className="w-3 h-3 text-rose-500" />
                        Add Prompt
                      </button>
                    </div>

                    <div className="space-y-3">
                      {prompts.map((p, idx) => (
                        <div key={idx} className="bg-white border border-neutral-200 rounded-lg p-3 space-y-2 relative group shadow-xs">
                          {/* Title */}
                          <div className="flex items-center justify-between gap-2">
                            <input
                              type="text"
                              value={p.title}
                              onChange={(e) => updatePromptField(idx, 'title', e.target.value)}
                              placeholder={`AI Prompt #${idx + 1}`}
                              className="w-full text-xs font-display font-medium text-neutral-800 border-none outline-none focus:ring-0 p-0"
                            />
                            <button
                              type="button"
                              onClick={() => removePromptField(idx)}
                              className="text-neutral-400 hover:text-red-500 cursor-pointer select-none"
                              title="Delete prompt field"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          {/* Main copy content */}
                          <textarea
                            rows={3}
                            value={p.content}
                            onChange={(e) => updatePromptField(idx, 'content', e.target.value)}
                            placeholder="Insert prompt here. Let developers copy this easily in one click..."
                            className="w-full bg-neutral-950 text-neutral-300 font-mono text-xs focus:border-neutral-850 focus:bg-neutral-900 rounded-md p-2 outline-none transition-all"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* LOGICAL DOWNLOADABLE ASSETS AREA */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-mono font-bold text-neutral-500 uppercase tracking-wide flex items-center gap-1">
                        <FileDown className="w-3.5 h-3.5 text-blue-500" />
                        Downloadable Assets ({assets.length})
                      </span>
                      <button
                        type="button"
                        onClick={addAssetField}
                        className="flex items-center gap-1 bg-white hover:bg-neutral-100 border border-neutral-200 px-2 py-0.5 rounded text-[11px] font-mono text-neutral-600 cursor-pointer"
                      >
                        <Plus className="w-3 h-3 text-rose-500" />
                        Add Asset
                      </button>
                    </div>

                    {assets.length === 0 ? (
                      <div className="text-center p-3 border border-dashed border-neutral-200 bg-white rounded-lg text-xs font-mono text-neutral-400">
                        No downloadable assets attached. Add requirements.txt, project zip, or PDFs.
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {assets.map((asset, idx) => (
                          <div key={idx} className="bg-white border border-neutral-200 p-2.5 rounded-lg flex flex-col md:flex-row items-center gap-2 shadow-xs">
                            <input
                              type="text"
                              required
                              value={asset.name}
                              onChange={(e) => updateAssetField(idx, 'name', e.target.value)}
                              placeholder="Asset Label (e.g. video_automation.py)"
                              className="w-full md:flex-1 bg-neutral-50 text-xs px-2.5 py-1.5 rounded-md border border-neutral-200 outline-none"
                            />
                            <input
                              type="url"
                              required
                              value={asset.url}
                              onChange={(e) => updateAssetField(idx, 'url', e.target.value)}
                              placeholder="Download URL or Github link"
                              className="w-full md:flex-2 bg-neutral-50 text-xs px-2.5 py-1.5 rounded-md border border-neutral-200 outline-none"
                            />
                            <input
                              type="text"
                              value={asset.size || ''}
                              onChange={(e) => updateAssetField(idx, 'size', e.target.value)}
                              placeholder="Size (e.g. 1.2 MB)"
                              className="w-full md:w-28 bg-neutral-50 text-xs px-2.5 py-1.5 rounded-md border border-neutral-200 outline-none font-mono"
                            />
                            <button
                              type="button"
                              onClick={() => removeAssetField(idx)}
                              className="text-neutral-400 hover:text-red-500 cursor-pointer px-1.5"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* WEB REFERENCES AREA */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-mono font-bold text-neutral-500 uppercase tracking-wide flex items-center gap-1">
                        <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
                        Website Links & References ({links.length})
                      </span>
                      <button
                        type="button"
                        onClick={addLinkField}
                        className="flex items-center gap-1 bg-white hover:bg-neutral-100 border border-neutral-200 px-2 py-0.5 rounded text-[11px] font-mono text-neutral-600 cursor-pointer"
                      >
                        <Plus className="w-3 h-3 text-rose-500" />
                        Add Link
                      </button>
                    </div>

                    {links.length === 0 ? (
                      <div className="text-center p-3 border border-dashed border-neutral-200 bg-white rounded-lg text-xs font-mono text-neutral-400">
                        No external articles or documentation connected to this post.
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {links.map((lnk, idx) => (
                          <div key={idx} className="bg-white border border-neutral-200 p-2.5 rounded-lg flex flex-col md:flex-row items-center gap-2 shadow-xs">
                            <input
                              type="text"
                              required
                              value={lnk.label}
                              onChange={(e) => updateLinkField(idx, 'label', e.target.value)}
                              placeholder="Link Label (e.g. Gemini Console Portal)"
                              className="w-full md:flex-1 bg-neutral-50 text-xs px-2.5 py-1.5 rounded-md border border-neutral-200 outline-none"
                            />
                            <input
                              type="url"
                              required
                              value={lnk.url}
                              onChange={(e) => updateLinkField(idx, 'url', e.target.value)}
                              placeholder="Website URL link (e.g. https://...)"
                              className="w-full md:flex-2 bg-neutral-50 text-xs px-2.5 py-1.5 rounded-md border border-neutral-200 outline-none"
                            />
                            <button
                              type="button"
                              onClick={() => removeLinkField(idx)}
                              className="text-neutral-400 hover:text-red-500 cursor-pointer px-1.5"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                </div>
              )}
            </div>

            {/* AD SLOTS PLACEMENT SELECTORS */}
            <div className="border border-neutral-200 rounded-xl p-5 bg-neutral-50/50">
              <span className="block font-display font-medium text-sm text-neutral-800 leading-tight mb-2">
                Monetization & Adsense Placements
              </span>
              <p className="text-[11px] text-neutral-400 mb-4 font-sans leading-relaxed">
                Choose exactly where to render active, premium sponsor grids within this post. High density maximizes channel revenue.
              </p>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <label className="flex items-center gap-2.5 bg-white border border-neutral-200 px-3 py-2 rounded-lg text-xs font-mono text-neutral-600 cursor-pointer shadow-xs">
                  <input
                    type="checkbox"
                    checked={adPositions.header}
                    onChange={(e) => setAdPositions({ ...adPositions, header: e.target.checked })}
                    className="w-3.5 h-3.5 accent-rose-500"
                  />
                  Top Header (728px)
                </label>

                <label className="flex items-center gap-2.5 bg-white border border-neutral-200 px-3 py-2 rounded-lg text-xs font-mono text-neutral-600 cursor-pointer shadow-xs">
                  <input
                    type="checkbox"
                    checked={adPositions.midContent}
                    onChange={(e) => setAdPositions({ ...adPositions, midContent: e.target.checked })}
                    className="w-3.5 h-3.5 accent-rose-500"
                  />
                  Mid-Article (Responsive)
                </label>

                <label className="flex items-center gap-2.5 bg-white border border-neutral-200 px-3 py-2 rounded-lg text-xs font-mono text-neutral-600 cursor-pointer shadow-xs">
                  <input
                    type="checkbox"
                    checked={adPositions.sidebar}
                    onChange={(e) => setAdPositions({ ...adPositions, sidebar: e.target.checked })}
                    className="w-3.5 h-3.5 accent-rose-500"
                  />
                  Sidebar Block (300px)
                </label>

                <label className="flex items-center gap-2.5 bg-white border border-neutral-200 px-3 py-2 rounded-lg text-xs font-mono text-neutral-600 cursor-pointer shadow-xs">
                  <input
                    type="checkbox"
                    checked={adPositions.footer}
                    onChange={(e) => setAdPositions({ ...adPositions, footer: e.target.checked })}
                    className="w-3.5 h-3.5 accent-rose-500"
                  />
                  Footer Banner (970px)
                </label>
              </div>
            </div>

            {/* SAVE BUTTON ACTIONS */}
            <div className="flex items-center gap-3 pt-2">
              <button
                type="submit"
                disabled={loading}
                className="flex items-center gap-1.5 bg-neutral-900 border border-neutral-800 hover:bg-neutral-800 text-white font-mono font-medium text-xs px-5 py-2.5 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                {selectedPostId ? 'UPDATE POST' : 'PUBLISH RAW ARTICLE'}
              </button>

              {selectedPostId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="bg-neutral-150 hover:bg-neutral-200 text-neutral-600 font-mono text-xs px-4 py-2.5 rounded-lg cursor-pointer select-none border border-neutral-200"
                >
                  Cancel Edit
                </button>
              )}
            </div>
          </form>

          {/* RIGHT CONTAINER: POSTS MANAGER LIST */}
          <div className="w-full lg:w-80 bg-neutral-50 p-6 space-y-4 flex flex-col justify-between shrink-0">
            <div>
              <div className="flex items-center justify-between mb-3 border-b border-neutral-200/60 pb-2">
                <span className="block font-mono text-[10px] uppercase font-bold text-neutral-400 tracking-wider">
                  All Published Kit Logs ({posts.length})
                </span>
                {posts.length > 0 && (
                  <button
                    type="button"
                    onClick={handleDeleteAllPosts}
                    className="text-[10px] font-mono text-rose-500 hover:text-rose-600 bg-rose-50 hover:bg-rose-100/70 border border-rose-200/50 px-2 py-0.5 rounded cursor-pointer transition-colors font-semibold"
                  >
                    Delete All
                  </button>
                )}
              </div>

              {posts.length === 0 ? (
                <div className="text-center py-10 font-mono text-xs text-neutral-400">
                  No post records inside Database. Create one!
                </div>
              ) : (
                <div className="space-y-2.5 max-h-[500px] overflow-y-auto pr-1">
                  {posts.map((p) => (
                    <div 
                      key={p.id}
                      className={`bg-white border rounded-lg p-3 flex flex-col justify-between hover:shadow-xs transition-shadow ${
                        selectedPostId === p.id ? 'border-rose-450 ring-1 ring-rose-450' : 'border-neutral-200'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[10px] font-mono text-rose-600 uppercase tracking-wide bg-rose-50 px-1.5 py-0.5 rounded">
                          {p.category}
                        </span>
                        
                        <div className="flex items-center gap-1.5 text-[10px] text-neutral-400 font-mono">
                          <span>👀 {p.views || 0}</span>
                          <span>❤️ {p.likes || 0}</span>
                        </div>
                      </div>

                      <h4 className="font-display font-medium text-xs text-neutral-800 truncate leading-snug mb-2.5" title={p.title}>
                        {p.title}
                      </h4>

                      <div className="flex items-center gap-2 border-t border-neutral-100 pt-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => selectForEdit(p)}
                          className="flex-1 bg-neutral-100 hover:bg-neutral-200 text-neutral-700 font-mono text-[10px] py-1 rounded cursor-pointer select-none text-center"
                        >
                          Modify
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeletePost(p.id)}
                          className="bg-neutral-100 hover:bg-rose-50 hover:text-rose-600 text-neutral-500 font-mono text-[10px] p-1.5 rounded cursor-pointer"
                          title="Delete permanently"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-neutral-200 text-[10px] text-neutral-400 font-mono leading-relaxed">
              * Blog items created in developer mode will reset if localStorage is cleared. Real Firestore maintains persistent state across sessions.
            </div>
          </div>

        </div>
          ) : (
            <div className="p-6 sm:p-8 bg-slate-950 text-neutral-100 space-y-6">
              <div className="border-b border-neutral-800 pb-5">
                <h3 className="font-display font-bold text-xl text-white tracking-tight flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-rose-500 animate-pulse" />
                  Ad Placement Network
                </h3>
                <p className="text-xs text-neutral-400 mt-1 font-sans">
                  Enable, disable, or replace HTML/AdSense scripts across global pages.
                </p>
              </div>

              <form onSubmit={handleSaveAdPlacements} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {globalAdPlacements.map((placement, idx) => (
                    <div 
                      key={placement.id} 
                      className="bg-slate-900 border border-neutral-800 rounded-2xl p-5 shadow-lg relative group transition-all hover:border-neutral-700/80"
                    >
                      <div className="flex items-center justify-between mb-3.5">
                        <span className="font-display font-semibold text-xs sm:text-sm text-neutral-250">
                          {placement.name}
                        </span>
                        <label className="flex items-center gap-2 text-xs font-mono font-medium text-neutral-400 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={placement.enabled}
                            onChange={(e) => {
                              const updated = [...globalAdPlacements];
                              updated[idx] = { ...updated[idx], enabled: e.target.checked };
                              setGlobalAdPlacements(updated);
                            }}
                            className="w-4 h-4 rounded accent-rose-500 bg-slate-950 border-neutral-800"
                          />
                          <span className={placement.enabled ? "text-rose-500 font-bold" : "text-neutral-500"}>
                            {placement.enabled ? 'Enabled' : 'Disabled'}
                          </span>
                        </label>
                      </div>

                      <div className="relative">
                        <textarea
                          value={placement.code}
                          onChange={(e) => {
                            const updated = [...globalAdPlacements];
                            updated[idx] = { ...updated[idx], code: e.target.value };
                            setGlobalAdPlacements(updated);
                          }}
                          placeholder={`Paste your ad script or iframe HTML code here for ${placement.name}...`}
                          rows={6}
                          className="w-full bg-slate-950 border border-neutral-800 focus:border-rose-500 text-[11px] font-mono p-4 rounded-xl text-neutral-300 placeholder:text-neutral-750 focus:outline-none focus:ring-1 focus:ring-rose-500/50 resize-y transition-all leading-relaxed"
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex items-center gap-2 bg-rose-600 hover:bg-rose-500 hover:scale-[1.01] active:scale-[0.99] text-white font-mono font-bold text-xs uppercase tracking-wider py-3.5 px-6 rounded-xl transition-all shadow-lg shadow-rose-950/25 cursor-pointer disabled:opacity-50"
                  >
                    <Save className="w-4 h-4" />
                    {loading ? 'APPLYING OVERRIDES...' : 'Apply AdPlacements Overrides'}
                  </button>
                </div>
              </form>
            </div>
          )}

        </div>
      )}
    </div>
  );
}
