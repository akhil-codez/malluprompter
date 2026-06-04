/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { 
  Youtube, 
  Search, 
  SlidersHorizontal,
  Settings, 
  Sparkles, 
  Github, 
  Twitter, 
  ExternalLink,
  Lock,
  Heart,
  ChevronRight,
  Grid
} from 'lucide-react';
import { BlogPost, AdminUser } from './types';
import { getAllPosts, checkAuthState, isFallbackMode } from './supabase';
import PostCard from './components/PostCard';
import PostDetail from './components/PostDetail';
import AdminPanel from './components/AdminPanel';
import AdSlot from './components/AdSlot';
import Skeleton from './components/Skeleton';
import { getPrefetchedPost } from './lib/prefetch';

export default function App() {
  // --- DATABASE STATE ---
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorLogs, setErrorLogs] = useState('');

  // --- NAVIGATION ROUTING STATE ---
  const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null);
  const [showAdminPanel, setShowAdminPanel] = useState(false);
  const [editPost, setEditPost] = useState<BlogPost | null>(null);
  const [isRoutingReady, setIsRoutingReady] = useState(false);

  // --- FILTERS STATE ---
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');

  // --- AUTH STATE ---
  const [currentAdmin, setCurrentAdmin] = useState<AdminUser | null>(null);

  // --- LOAD POSTS ---
  const fetchPostsList = async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      const data = await getAllPosts();
      setPosts(data);
    } catch (err) {
      console.error(err);
      setErrorLogs('Database Sync Error. Make sure Firebase details are active.');
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    fetchPostsList();
  }, []);

  // --- AUTOMATIC BACKGROUND DESKTOP/MOBILE SYNC ---
  useEffect(() => {
    const interval = setInterval(() => {
      // Sync silently with master database state so other open browser tabs clear deleted data
      fetchPostsList(true);
    }, 12000);
    return () => clearInterval(interval);
  }, []);

  // --- ROUTING PATH/QUERY/HASH SLUG RETRIEVER ---
  const getSlugFromUrl = () => {
    // 1. Check hash-based routing as primary (fail-safe for SPAs): /#/post/some-slug
    const hash = window.location.hash;
    if (hash) {
      if (hash.startsWith('#/post/')) {
        return hash.substring(7);
      }
      if (hash.startsWith('#/')) {
        return hash.substring(2);
      }
      return hash.substring(1);
    }

    // 2. Fallback: Check path-based routing: /post/some-slug
    const pathParts = window.location.pathname.split('/');
    if (pathParts[1] === 'post' && pathParts[2]) {
      return pathParts[2];
    }

    // 3. Fallback: Check query-based routing: ?post=some-slug
    const params = new URLSearchParams(window.location.search);
    return params.get('post') || '';
  };

  // --- SYNC URL ROUTING ON BOOT & WHEN POSTS LOAD ---
  useEffect(() => {
    if (loading) return;
    
    // Hidden shortcut routing to easily open settings/admin panel
    const hash = window.location.hash;
    if (hash === '#/admin' || hash === '#admin') {
      setShowAdminPanel(true);
      setSelectedPost(null);
      window.history.replaceState({}, '', '/');
      setIsRoutingReady(true);
      return;
    }

    const slug = getSlugFromUrl();
    if (slug) {
      const match = getPrefetchedPost(slug) || posts.find(p => p.slug === slug);
      if (match) {
        setSelectedPost(match);
      } else {
        // Clear invalid deep links to keep UI safe
        setSelectedPost(null);
        window.history.replaceState({}, '', '/');
      }
    }
    setIsRoutingReady(true);
  }, [posts, loading]);

  // --- KEEP BROWSER URL IN SYNC WITH ACTIVE SELECTION ---
  useEffect(() => {
    if (!isRoutingReady) return;
    const currentSlugInUrl = getSlugFromUrl();
    const selectedSlug = selectedPost ? selectedPost.slug : '';

    if (currentSlugInUrl !== selectedSlug) {
      if (selectedPost) {
        // Safe, shareable client-side hash routing
        window.history.pushState({}, '', `/#/post/${selectedPost.slug}`);
      } else {
        window.history.pushState({}, '', '/');
      }
    }
  }, [selectedPost, isRoutingReady]);

  // --- LISTEN TO POPSTATE & HASHCHANGE (BROWSER BACK/FORWARD) ---
  useEffect(() => {
    const handleNavigation = () => {
      const slug = getSlugFromUrl();
      if (slug && posts.length > 0) {
        const match = getPrefetchedPost(slug) || posts.find(p => p.slug === slug);
        if (match) {
          setSelectedPost(match);
          return;
        }
      }
      setSelectedPost(null);
    };

    window.addEventListener('popstate', handleNavigation);
    window.addEventListener('hashchange', handleNavigation);
    return () => {
      window.removeEventListener('popstate', handleNavigation);
      window.removeEventListener('hashchange', handleNavigation);
    };
  }, [posts]);

  // --- MONITOR AUTH STATE ---
  useEffect(() => {
    const unsubscribe = checkAuthState((user) => {
      setCurrentAdmin(user);
    });
    return () => unsubscribe();
  }, []);

  // --- DYNAMIC SEARCH & FILTER LOGIC ---
  const filteredPosts = posts.filter((post) => {
    const matchesCategory = activeCategory === 'All' || post.category === activeCategory;
    const matchesQuery = 
      post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.content.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesQuery;
  });

  const categories = ['All', 'Tutorial', 'Prompts', 'Resources', 'Development', 'Design'];

  return (
    <div className="min-h-screen bg-neutral-50 flex flex-col justify-between" id="root-layout">
      
      {/* --- SITE HEADER BAR --- */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          
          {/* Logo Name */}
          <div 
            onClick={() => {
              setSelectedPost(null);
              setShowAdminPanel(false);
            }}
            className="flex items-center gap-2.5 cursor-pointer selection:bg-transparent"
          >
            <div className="w-8.5 h-8.5 rounded-lg bg-neutral-900 flex items-center justify-center text-white relative overflow-hidden shadow-xs hover:rotate-2 transition-transform">
              <span className="font-display font-bold text-base tracking-tighter shrink-0 text-rose-500">&gt;_</span>
            </div>
            <div>
              <h1 className="font-display font-bold text-base leading-none tracking-tight text-neutral-900">
                Mallu Prompter
              </h1>
              <span className="text-[9px] font-mono text-neutral-400 font-bold uppercase tracking-widest mt-0.5 block">
                Resource Library
              </span>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="flex items-center gap-2 sm:gap-4 font-mono text-[11px] font-bold">
            
            {/* Quick YouTube link channel */}
            <a 
              href="https://www.youtube.com/channel/UCGd5RRR93cf5ohRuMd70T1A" 
              target="_blank" 
              rel="noreferrer"
              className="flex items-center gap-1.5 text-neutral-600 hover:text-rose-600 bg-neutral-100 hover:bg-neutral-150 px-3 py-2 rounded-lg transition-all"
            >
              <Youtube className="w-4 h-4 text-rose-600 animate-pulse" />
              <span className="hidden sm:inline">SUBSCRIBE</span>
            </a>

          </div>
        </div>
      </header>

      {/* --- MAIN PAGE CONTENT CONTAINER --- */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 w-full">
        
        {/* FALLBACK MODE BANNER INDICATOR */}
        {isFallbackMode && (
          <div className="mb-6 bg-rose-500/5 border border-dashed border-rose-500/20 text-rose-800 py-2 px-4 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs font-mono font-medium leading-normal animate-copy-flash">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping shrink-0" />
              <span><strong>Supabase Connection Unconfigured:</strong> The platform is currently operating in <strong>Secure Fallback Mode</strong> using browser localStorage. Define variables (<code>VITE_SUPABASE_URL</code>, <code>VITE_SUPABASE_ANON_KEY</code>) to hook up a live cloud database.</span>
            </div>
            <span className="bg-rose-500/10 text-rose-500 border border-rose-500/20 text-[9px] px-2 py-0.5 rounded tracking-wider whitespace-nowrap align-middle">
              Fully Functional Preview
            </span>
          </div>
        )}

        {/* --- ROUTE 1: ACTIVE ADMIN PORTAL PANEL --- */}
        {showAdminPanel && (
          <div className="mb-10">
            <AdminPanel 
              posts={posts}
              onRefresh={fetchPostsList}
              onClose={() => setShowAdminPanel(false)}
              currentAdmin={currentAdmin}
              setCurrentAdmin={setCurrentAdmin}
              onEditPost={editPost}
              clearEditPost={() => setEditPost(null)}
            />
          </div>
        )}

        {/* --- ROUTE 2: POST DETAIL VIEW SCREEN --- */}
        {selectedPost ? (
          <PostDetail 
            post={selectedPost} 
            onBack={() => {
              setSelectedPost(null);
              window.scrollTo(0, 0);
            }} 
          />
        ) : getSlugFromUrl() ? (
          /* Landing page loader / detail finder if deep link is active but not matched/loaded yet */
          <div className="min-h-[60vh] space-y-6 py-10 animate-fade-in" id="landing-skeleton-loader">
            <h3 className="font-mono text-xs text-neutral-500 font-bold tracking-wider animate-pulse uppercase text-center mb-8">
              PREDICTIVE ROUTER PREFETCHING: LOADING TARGET...
            </h3>
            <Skeleton variant="detail" count={1} />
          </div>
        ) : (
          
          /* --- ROUTE 3: MULTI-COLUMN FEED RENDER (HOME FEED) --- */
          <div className="space-y-8 animate-fade-in">

            {/* Static Home Sponsor Placement banner */}
            <div className="my-1">
              <AdSlot position="header" />
            </div>

            {/* Search inputs & Category filtering tabs row */}
            <div className="flex flex-col md:flex-row items-center justify-between gap-4 border-b border-neutral-200 pb-5">
              
              {/* Category tabs */}
              <div className="w-full md:w-auto flex items-center gap-1.5 overflow-x-auto pb-2 md:pb-0 scrollbar-none shrink-0" id="feed-category-tabs">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory(cat)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold uppercase border transition-all cursor-pointer whitespace-nowrap outline-none ${
                      activeCategory === cat
                        ? 'bg-neutral-900 border-neutral-900 text-white'
                        : 'bg-white border-neutral-200 text-neutral-500 hover:text-neutral-900 hover:border-neutral-300 shadow-3xs'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Filtering text input search */}
              <div className="relative w-full md:w-80 shrink-0">
                <Search className="absolute left-3 top-2.5 w-4.5 h-4.5 text-neutral-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search prompts or guides..."
                  className="w-full bg-white border border-neutral-200 text-xs focus:border-neutral-800 rounded-lg pl-9 pr-4 py-2.5 text-neutral-800 outline-none transition-all shadow-3xs"
                />
                
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-2.5 font-mono text-[10px] text-neutral-400 hover:text-neutral-700 uppercase"
                  >
                    Clear
                  </button>
                )}
              </div>

            </div>

            {/* Search count / state info header */}
            {(searchQuery || activeCategory !== 'All') && (
              <div className="text-xs font-mono text-neutral-400">
                Found {filteredPosts.length} matches for category &ldquo;<strong className="text-neutral-700 uppercase">{activeCategory}</strong>&rdquo; 
                {searchQuery && <> matching &ldquo;<strong className="text-neutral-700">{searchQuery}</strong>&rdquo;</>}
              </div>
            )}

            {/* Core Feed Grid layout */}
            {loading ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start" id="home-skeletons-wrapper">
                {/* Playlists cards grid skeletons */}
                <div className="lg:col-span-9">
                  <div className="mb-4 text-xs font-mono text-neutral-400 animate-pulse">
                    🚀 Synchronizing predictive content bundles...
                  </div>
                  <Skeleton variant="card" count={4} />
                </div>
                
                {/* Side Feed loading skeleton */}
                <div className="lg:col-span-3 space-y-6">
                  <div className="bg-white border border-neutral-200 rounded-2xl p-5 shadow-3xs space-y-3 animate-pulse text-center">
                    <div className="w-16 h-16 rounded-full bg-neutral-200 mx-auto" />
                    <div>
                      <div className="h-4 bg-neutral-200 rounded w-1/2 mx-auto mb-1.5" />
                      <div className="h-3 bg-neutral-250 rounded w-2/3 mx-auto" />
                    </div>
                    <div className="space-y-1.5 pt-2">
                      <div className="h-3 bg-neutral-200/60 rounded w-full" />
                      <div className="h-3 bg-neutral-200/60 rounded w-5/6 mx-auto" />
                    </div>
                  </div>
                  
                  <div className="space-y-2 animate-pulse">
                    <div className="h-3 bg-neutral-200 rounded w-1/3 mx-auto" />
                    <div className="h-[250px] bg-neutral-200 w-full rounded-2xl" />
                  </div>
                </div>
              </div>
            ) : filteredPosts.length === 0 ? (
              <div className="text-center py-20 bg-white border border-neutral-200 rounded-2xl max-w-lg mx-auto p-8">
                <Youtube className="w-10 h-10 text-neutral-300 mx-auto mb-3" />
                <h4 className="font-display font-medium text-neutral-800 text-sm mb-1">
                  No Tutorials Found
                </h4>
                <p className="text-neutral-500 text-xs leading-relaxed max-w-xs mx-auto mb-4">
                  There are no articles fitting your search metrics. Check back later or clear active filters.
                </p>
                
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setActiveCategory('All');
                  }}
                  className="bg-neutral-900 text-white font-mono text-[10px] uppercase font-bold py-1.5 px-4 rounded-lg hover:bg-neutral-800 cursor-pointer select-none"
                >
                  Reset Filtering Filters
                </button>
              </div>
            ) : (
              
              /* TWO COLUMN SPLIT GENERAL VIEWPORT - Blog feeds & side sponsorship companion layout */
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                
                {/* 1. Playlists cards grid items */}
                <div className="lg:col-span-9 grid grid-cols-1 md:grid-cols-2 gap-6" id="posts-tiles-grid">
                  {filteredPosts.map((post) => (
                    <PostCard 
                      key={post.id}
                      post={post}
                      onClick={() => {
                        const prefetchMatch = getPrefetchedPost(post.slug) || post;
                        setSelectedPost(prefetchMatch);
                        window.scrollTo(0, 0);
                        // If admin opened editing window of a different post, clear it
                        if (editPost && editPost.id !== post.id) setEditPost(null);
                      }}
                    />
                  ))}
                </div>

                {/* 2. Side Feed static sponsor grids */}
                <div className="lg:col-span-3 space-y-6">
                  
                  {/* Creator Card */}
                  <div className="bg-white border border-neutral-200 rounded-2xl p-5 shadow-3xs text-center space-y-3">
                    <div className="w-16 h-16 rounded-full bg-neutral-900 flex items-center justify-center text-white font-display font-bold text-2xl mx-auto shadow-sm tracking-tight select-none">
                      MP
                    </div>
                    <div>
                      <h4 className="font-display font-medium text-xs text-neutral-800 mb-0.5">
                        Mallu Prompter
                      </h4>
                      <p className="text-[10px] text-neutral-400 font-mono">
                        YOUTUBER & AI Prompt Engineer
                      </p>
                    </div>
                    <p className="text-neutral-500 text-[11px] leading-relaxed font-sans">
                      Building cool scripts, automation tools, and web panels. Hit subscribe to stay updated with future videos!
                    </p>
                    
                    <div className="pt-2 border-t border-neutral-100 flex items-center justify-center gap-3">
                      <a 
                        href="https://github.com/akhil-codez" 
                        target="_blank" 
                        rel="noreferrer" 
                        className="text-neutral-400 hover:text-neutral-900 transition-colors cursor-pointer"
                        title="GitHub Profile"
                      >
                        <Github className="w-4 h-4" />
                      </a>
                      <a 
                        href="https://twitter.com" 
                        target="_blank" 
                        rel="noreferrer" 
                        className="text-neutral-400 hover:text-neutral-900 transition-colors cursor-pointer"
                        title="Twitter Feed"
                      >
                        <Twitter className="w-4 h-4" />
                      </a>
                    </div>
                  </div>

                  {/* Sidebar sponsor layout block */}
                  <div className="space-y-2">
                    <span className="font-mono text-[9px] font-bold text-neutral-400 uppercase tracking-wider block text-center">
                      Featured Sponsor Area
                    </span>
                    <AdSlot position="sidebar" />
                  </div>

                </div>

              </div>
            )}

            {/* Static Bottom Main Home Feed Sponsor banner */}
            <div className="pt-4 border-t border-neutral-200">
              <AdSlot position="footer" />
            </div>

          </div>
        )}

      </main>

      {/* --- SITE FOOTER FRAME --- */}
      <footer className="bg-neutral-900 text-neutral-400 border-t border-neutral-800 py-12 font-sans text-xs mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 border-b border-neutral-800 pb-8">
            <div className="text-center md:text-left space-y-1">
              <span className="font-display font-bold text-sm text-white block">
                Mallu Prompter
              </span>
            </div>

            {/* Quick social links */}
            <div className="flex items-center gap-4 font-mono text-[10px]">
              <a 
                href="https://www.youtube.com/channel/UCGd5RRR93cf5ohRuMd70T1A" 
                target="_blank" 
                rel="noreferrer" 
                className="hover:text-white transition-colors"
              >
                YOUTUBE CHANNEL
              </a>
              <span className="text-neutral-700">|</span>
              <a 
                href="https://github.com/akhil-codez" 
                target="_blank" 
                rel="noreferrer" 
                className="hover:text-white transition-colors"
              >
                GITHUB REPOS
              </a>
              <span className="text-neutral-700">|</span>
              <span 
                onClick={() => {
                  setShowAdminPanel(true);
                  window.scrollTo(0, 0);
                }} 
                className="hover:text-rose-500 transition-colors cursor-pointer"
              >
                CREATOR ENTRY
              </span>
            </div>
          </div>

          <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-[11px] text-neutral-500">
            <p>
              &copy; {new Date().getFullYear()} Mallu Prompter. All rights reserved.
            </p>
          </div>

        </div>
      </footer>

    </div>
  );
}
