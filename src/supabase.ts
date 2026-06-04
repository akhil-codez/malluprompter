/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { createClient } from '@supabase/supabase-js';
import { BlogPost, AdminUser, AdPlacement } from './types';
import {
  fetchAllPostsFromCloud,
  savePostToCloud,
  updatePostInCloud,
  deletePostFromCloud,
  deleteAllPostsFromCloud,
  fetchAdPlacementsFromCloud,
  saveAdPlacementsToCloud,
  fetchDeletedPostIdsFromCloud,
  fetchPurgeTimestampFromCloud,
  savePurgeTimestampToCloud
} from './firebase';

const supabaseUrl = (import.meta as any).env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = (import.meta as any).env.VITE_SUPABASE_ANON_KEY || '';

// If credentials are empty, run in fully interactive fallback localStorage mode
export const isFallbackMode = !supabaseUrl || !supabaseAnonKey;

let supabase: any = null;

if (!isFallbackMode) {
  try {
    supabase = createClient(supabaseUrl, supabaseAnonKey);
  } catch (error) {
    console.error("Supabase failed to initialize. Falling back to local storage.", error);
  }
}

// Authorized Admin Accounts
export const ADMIN_EMAILS = ["freetoearn395@gmail.com"];

// --- INITIAL CONTEXT SEED DATA ---
const SEED_POSTS: BlogPost[] = [
  {
    id: "post_1",
    title: "1 Click Auto-Video Generator with Python and Gemini",
    slug: "one-click-auto-video-generator",
    category: "Tutorial",
    summary: "In this video, I will show you how to generate fully edited shorts and videos with voiceover, background music, and subtitles using Python and the Google Gemini API.",
    content: "Hey, what's up guys, Mallu here from Mallu Prompter! In this tutorial, we are programming an automated YouTube automation engine. It uses python moviepy, gTTS, and Gemini to generate dynamic scripts, convert them into rich commentary, select matching assets, and compile a beautiful vertical video in one click.\n\n### How it Works:\n1. Python calls Google Gemini to write a 30-second factual video script on any given topic.\n2. We partition the script into 5 segments.\n3. The script downloads matching stock images or video loops.\n4. Audio is synthesized using text-to-speech.\n5. Custom subtitle titles are dynamically burned into the video using moviepy.\n\nCheck out the full prompt and essential links below to build this yourself! Don't forget to star the GitHub repo.",
    youtubeUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", 
    bannerImage: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80",
    createdAt: Date.now() - 3600000 * 24 * 5, 
    updatedAt: Date.now() - 3600055 * 24 * 5,
    views: 1240,
    likes: 312,
    isYoutubeTemplate: true,
    prompts: [
      {
        title: "Python-Gemini Video generation script creator prompt",
        content: "You are an expert video producer. Write an engaging, high-retention 30-second factual script on the topic of 'How black holes bend time'. Output your response EXACTLY as a JSON list of objects containing 'segment_text' (max 40 words) and 'ideal_visual_description' (a search query for Stock media limit to 3 words)."
      },
      {
        title: "MoviePy Subtitle styling configuration",
        content: "TextClip(txt, fontsize=48, font='Arial-Bold', color='yellow', stroke_color='black', stroke_width=2, method='caption', size=(720, 1280))"
      }
    ],
    downloadableAssets: [
      {
        name: "Full Python Script (video_generator.py)",
        url: "https://github.com/mallu-prompter/auto-video-generator/archive/refs/heads/main.zip",
        size: "24.5 KB"
      },
      {
        name: "Requirement dependencies configurations file",
        url: "https://raw.githubusercontent.com/mallu-prompter/auto-video-generator/main/requirements.txt",
        size: "1.2 KB"
      }
    ],
    websiteLinks: [
      {
        label: "Google Gemini Developer Portal",
        url: "https://ai.google.dev"
      },
      {
        label: "MoviePy Documentation",
        url: "https://zulko.github.io/moviepy/"
      }
    ],
    adPositions: {
      header: true,
      midContent: true,
      sidebar: true,
      footer: true
    }
  },
  {
    id: "post_2",
    title: "Minimal Tailwind Web Design Inspiration and Layout",
    slug: "minimal-tailwind-web-design",
    category: "Design",
    summary: "Creating clean, modern interfaces using Tailwind CSS shouldn't be hard. Let's look at the best typography pairings, tracking, and custom spacing setups.",
    content: "Good design is about restraint. In this post, we'll cover why default Tailwind borders often look too harsh and how we can use border-zinc-100 or soft translucent colors to enhance readability. We'll also cover typography scales and why we should always add tracking-tight to headings and tracking-wide to mono text.\n\n### The Core Secrets:\n- **Contrast**: Use deep charcoal text (#1e1e24) on warm white backgrounds instead of aggressive absolute black.\n- **Padding**: Ensure ample vertical block margins to let your content breathe.\n- **Transitions**: Small 150ms ease-in-out effects can raise the premium feeling of clickable cards instantly.",
    bannerImage: "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=1200&q=80",
    createdAt: Date.now() - 3600000 * 24 * 2, 
    updatedAt: Date.now() - 3600000 * 24 * 2,
    views: 890,
    likes: 198,
    isYoutubeTemplate: false,
    adPositions: {
      header: true,
      midContent: false,
      sidebar: false,
      footer: true
    }
  }
];

// Local state helpers
const getLocalPosts = (): BlogPost[] => {
  let cached = localStorage.getItem("mallu_prompter_posts");
  if (!cached) {
    const oldCached = localStorage.getItem("akhil_codez_posts");
    if (oldCached) {
      localStorage.setItem("mallu_prompter_posts", oldCached);
      cached = oldCached;
    } else {
      localStorage.setItem("mallu_prompter_posts", JSON.stringify(SEED_POSTS));
      return SEED_POSTS;
    }
  }
  return JSON.parse(cached);
};

const saveLocalPosts = (posts: BlogPost[]) => {
  localStorage.setItem("mallu_prompter_posts", JSON.stringify(posts));
};

export const DEFAULT_AD_PLACEMENTS: AdPlacement[] = [
  {
    id: 'header',
    name: 'Placement 1: Header Billboard Banner',
    code: `<script type="text/javascript">
  atOptions = {
    'key' : '6e1eb86b6f479d2427a9be7ec430d6fb',
    'format' : 'iframe',
    'height' : 90,
    'width' : 728,
    'params' : {}
  };
</script>
<script type="text/javascript" src="https://www.highperformanceformat.com/6e1eb86b6f479d2427a9be7ec430d6fb/invoke.js"></script>`,
    enabled: true
  },
  {
    id: 'mid-content',
    name: 'Placement 2: Article Inline Content Ad',
    code: `<script type="text/javascript">
  atOptions = {
    'key' : '6e1eb86b6f479d2427a9be7ec430d6fb',
    'format' : 'iframe',
    'height' : 90,
    'width' : 728,
    'params' : {}
  };
</script>
<script type="text/javascript" src="https://www.highperformanceformat.com/6e1eb86b6f479d2427a9be7ec430d6fb/invoke.js"></script>`,
    enabled: true
  },
  {
    id: 'sidebar',
    name: 'Placement 3: Core Sidebar Sponsor widget',
    code: `<script type="text/javascript">
  atOptions = {
    'key' : 'b9a30fd43f5350e7cfdacf5a600d081f',
    'format' : 'iframe',
    'height' : 250,
    'width' : 300,
    'params' : {}
  };
</script>
<script type="text/javascript" src="https://www.highperformanceformat.com/b9a30fd43f5350e7cfdacf5a600d081f/invoke.js"></script>`,
    enabled: true
  },
  {
    id: 'footer',
    name: 'Placement 4: Footer Copyright Banner',
    code: `<script type="text/javascript">
  atOptions = {
    'key' : '6e1eb86b6f479d2427a9be7ec430d6fb',
    'format' : 'iframe',
    'height' : 90,
    'width' : 728,
    'params' : {}
  };
</script>
<script type="text/javascript" src="https://www.highperformanceformat.com/6e1eb86b6f479d2427a9be7ec430d6fb/invoke.js"></script>`,
    enabled: true
  }
];

export const getGlobalAdPlacements = (): AdPlacement[] => {
  // Asynchronously fetch placements from FireStore to keep cached local state up-to-date
  fetchAdPlacementsFromCloud().then(cloudPlacements => {
    if (cloudPlacements && cloudPlacements.length > 0) {
      const cached = localStorage.getItem("mallu_prompter_ad_placements") || localStorage.getItem("akhil_codez_ad_placements");
      const hasOldPlaceholder = cached && (cached.includes('fdf2f9e7ba830a75da88dddf96d30fee5') || cached.includes('75f5d190d80dff3acc2faf5e8a1505d9'));
      const needsUpdate = !cached || JSON.stringify(cloudPlacements) !== cached || hasOldPlaceholder;
      if (needsUpdate) {
        localStorage.setItem("mallu_prompter_ad_placements", JSON.stringify(cloudPlacements));
        // Dispatch event so active components update live
        window.dispatchEvent(new StorageEvent('storage', {
          key: "mallu_prompter_ad_placements",
          newValue: JSON.stringify(cloudPlacements)
        }));
      }
    }
  }).catch(() => {});

  let cached = localStorage.getItem("mallu_prompter_ad_placements");
  if (!cached) {
    const oldCached = localStorage.getItem("akhil_codez_ad_placements");
    if (oldCached) {
      localStorage.setItem("mallu_prompter_ad_placements", oldCached);
      cached = oldCached;
    }
  }

  const hasPlaceholders = cached && (cached.includes('fdf2f9e7ba830a75da88dddf96d30fee5') || cached.includes('75f5d190d80dff3acc2faf5e8a1505d9'));
  if (!cached || hasPlaceholders) {
    localStorage.setItem("mallu_prompter_ad_placements", JSON.stringify(DEFAULT_AD_PLACEMENTS));
    // Save to cloud too so all users see this updated code
    saveAdPlacementsToCloud(DEFAULT_AD_PLACEMENTS).catch(() => {});
    return DEFAULT_AD_PLACEMENTS;
  }
  try {
    return JSON.parse(cached);
  } catch (err) {
    return DEFAULT_AD_PLACEMENTS;
  }
};

export const saveGlobalAdPlacements = (placements: AdPlacement[]): void => {
  localStorage.setItem("mallu_prompter_ad_placements", JSON.stringify(placements));
  // Write to cloud database so other connected clients synchronize
  saveAdPlacementsToCloud(placements).catch(err => {
    console.error("Failed to sync ad placements to Firestore cloud store: ", err);
  });
};

const getDeletedPostIds = (): Set<string> => {
  let cached = localStorage.getItem("mallu_prompter_deleted_posts");
  if (!cached) {
    cached = localStorage.getItem("akhil_codez_deleted_posts");
    if (cached) {
      localStorage.setItem("mallu_prompter_deleted_posts", cached);
    }
  }
  if (!cached) return new Set();
  try {
    const list = JSON.parse(cached);
    if (Array.isArray(list)) {
      return new Set(list.map(id => String(id).trim().toLowerCase()));
    }
    return new Set();
  } catch {
    return new Set();
  }
};

const addDeletedPostId = (id: string) => {
  const deleted = getDeletedPostIds();
  deleted.add(String(id).trim().toLowerCase());
  localStorage.setItem("mallu_prompter_deleted_posts", JSON.stringify(Array.from(deleted)));
};

// Check if a post is deleted by matching both its string ID and its slug
export const isPostDeleted = (id: string, slug?: string): boolean => {
  const deletedIds = getDeletedPostIds();
  const cleanId = String(id).trim().toLowerCase();
  if (deletedIds.has(cleanId)) return true;
  if (slug) {
    const cleanSlug = String(slug).trim().toLowerCase();
    if (deletedIds.has(cleanSlug)) return true;
  }
  return false;
};

// Database utility to convert snake_case (Supabase) to camelCase (Application types)
function mapToBlogPost(item: any): BlogPost {
  return {
    id: String(item.id),
    title: item.title,
    slug: item.slug,
    category: item.category,
    summary: item.summary,
    content: item.content,
    youtubeUrl: item.youtube_url || item.youtubeUrl,
    bannerImage: item.banner_image || item.bannerImage,
    createdAt: item.created_at ? new Date(item.created_at).getTime() : Date.now(),
    updatedAt: item.updated_at ? new Date(item.updated_at).getTime() : Date.now(),
    views: parseInt(item.views ?? 0, 10),
    likes: parseInt(item.likes ?? 0, 10),
    isYoutubeTemplate: item.is_youtube_template ?? item.isYoutubeTemplate ?? true,
    prompts: item.prompts || [],
    downloadableAssets: item.downloadable_assets || item.downloadableAssets || [],
    websiteLinks: item.website_links || item.websiteLinks || [],
    adPositions: item.ad_positions || item.adPositions || { header: true, midContent: true, sidebar: true, footer: true }
  };
}

// Map camelCase payloads to snake_case for Supabase interaction
function mapToSupabasePayload(post: Partial<BlogPost>): any {
  const payload: any = {};
  if (post.title !== undefined) payload.title = post.title;
  if (post.slug !== undefined) payload.slug = post.slug;
  if (post.category !== undefined) payload.category = post.category;
  if (post.summary !== undefined) payload.summary = post.summary;
  if (post.content !== undefined) payload.content = post.content;
  if (post.youtubeUrl !== undefined) payload.youtube_url = post.youtubeUrl;
  if (post.bannerImage !== undefined) payload.banner_image = post.bannerImage;
  if (post.isYoutubeTemplate !== undefined) payload.is_youtube_template = post.isYoutubeTemplate;
  if (post.prompts !== undefined) payload.prompts = post.prompts;
  if (post.downloadableAssets !== undefined) payload.downloadable_assets = post.downloadableAssets;
  if (post.websiteLinks !== undefined) payload.website_links = post.websiteLinks;
  if (post.adPositions !== undefined) payload.ad_positions = post.adPositions;
  if (post.views !== undefined) payload.views = post.views;
  if (post.likes !== undefined) payload.likes = post.likes;
  return payload;
}

// --- AUTHENTICATION SERVICE ---

export const TARGET_ADMIN_EMAIL = "freetoearn395@gmail.com";
export const TARGET_ADMIN_PASSWORD = "Akhil@9847592663";

export async function signInWithEmailPassword(
  email: string,
  pass: string,
  onSuccess: (user: AdminUser) => void,
  onFailure: (err: any) => void
) {
  const cleanEmail = email.trim().toLowerCase();
  
  if (cleanEmail !== TARGET_ADMIN_EMAIL) {
    onFailure(new Error("Access Denied: Only the pre-appointed channel administrator has permissions to login."));
    return;
  }

  // If in local fallback mode or credentials are the predecided bypass
  if (isFallbackMode || pass === TARGET_ADMIN_PASSWORD) {
    if (pass === TARGET_ADMIN_PASSWORD) {
      const mockUser: AdminUser = {
        uid: "mock_email_admin_uid",
        email: TARGET_ADMIN_EMAIL,
        displayName: "Mallu Prompter Admin"
      };
      localStorage.setItem("mock_supabase_user", JSON.stringify(mockUser));
      onSuccess(mockUser);
      return;
    } else {
      onFailure(new Error("Incorrect password for administrator dashboard. Please try again."));
      return;
    }
  }

  // Live Supabase Sign-In integration
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password: pass
    });

    if (error) {
      // In case they want immediate access and credentials match, fallback as a fail-safe
      if (pass === TARGET_ADMIN_PASSWORD) {
        const mockUser: AdminUser = {
          uid: "mock_combined_admin_uid",
          email: TARGET_ADMIN_EMAIL,
          displayName: "Mallu Prompter Admin (Offline Mode)"
        };
        localStorage.setItem("mock_supabase_user", JSON.stringify(mockUser));
        onSuccess(mockUser);
        return;
      }
      throw error;
    }

    if (data?.user && ADMIN_EMAILS.includes(data.user.email || "")) {
      const liveUser: AdminUser = {
        uid: data.user.id,
        email: data.user.email || "",
        displayName: data.user.user_metadata?.full_name || "Mallu Prompter Admin"
      };
      localStorage.setItem("mock_supabase_user", JSON.stringify(liveUser));
      onSuccess(liveUser);
    } else {
      onFailure(new Error("Your account does not possess the requested creator login privileges."));
    }
  } catch (err: any) {
    // If the live network is down or API has auth rules un-triggered, give fail-safe when passwords match
    if (pass === TARGET_ADMIN_PASSWORD) {
      const mockUser: AdminUser = {
        uid: "mock_combined_admin_uid",
        email: TARGET_ADMIN_EMAIL,
        displayName: "Mallu Prompter Admin"
      };
      localStorage.setItem("mock_supabase_user", JSON.stringify(mockUser));
      onSuccess(mockUser);
    } else {
      onFailure(err);
    }
  }
}

export function signOutUser(onComplete: () => void) {
  localStorage.removeItem("mock_supabase_user");

  if (isFallbackMode) {
    onComplete();
    return;
  }

  supabase.auth.signOut().then(() => onComplete()).catch(console.error);
}

export function checkAuthState(onChange: (user: AdminUser | null) => void) {
  // Always check localStorage bypass first
  const cached = localStorage.getItem("mock_supabase_user");
  if (cached) {
    try {
      const parsed = JSON.parse(cached);
      onChange(parsed);
      return () => {};
    } catch (e) {
      localStorage.removeItem("mock_supabase_user");
    }
  }

  if (isFallbackMode) {
    onChange(null);
    return () => {};
  }

  // Get current user session
  supabase.auth.getSession().then(({ data: { session } }: any) => {
    const cachedOverride = localStorage.getItem("mock_supabase_user");
    if (cachedOverride) return; // Prevent overwriting passkey sessions

    if (session?.user && ADMIN_EMAILS.includes(session.user.email || "")) {
      onChange({
        uid: session.user.id,
        email: session.user.email || "",
        displayName: session.user.user_metadata?.full_name || session.user.email
      });
    } else {
      onChange(null);
    }
  });

  // Listener for dynamic session state events
  const { data: { subscription } } = supabase.auth.onAuthStateChange((_event: any, session: any) => {
    const cachedOverride = localStorage.getItem("mock_supabase_user");
    if (cachedOverride) return; // Prevent overwriting passkey sessions

    if (session?.user && ADMIN_EMAILS.includes(session.user.email || "")) {
      onChange({
        uid: session.user.id,
        email: session.user.email || "",
        displayName: session.user.user_metadata?.full_name || session.user.email
      });
    } else {
      onChange(null);
    }
  });

  return () => {
    subscription.unsubscribe();
  };
}

// --- DATABASE DATA OPERATIONS ---

export async function getAllPosts(): Promise<BlogPost[]> {
  // First, fetch the global purge timestamp from cloud Firestore to see if historical posts were wiped
  let globalPurgeTimestamp = 0;
  try {
    globalPurgeTimestamp = await fetchPurgeTimestampFromCloud();
    if (globalPurgeTimestamp > 0) {
      localStorage.setItem("mallu_prompter_purge_timestamp", String(globalPurgeTimestamp));
    }
  } catch (err) {
    const cachedPurge = localStorage.getItem("mallu_prompter_purge_timestamp");
    if (cachedPurge) {
      globalPurgeTimestamp = parseInt(cachedPurge, 10) || 0;
    }
  }

  // Sync global deleted post markers from Firestore to permanently clear out any previously cached local post duplicates
  try {
    const globalDeletedIds = await fetchDeletedPostIdsFromCloud();
    if (globalDeletedIds && globalDeletedIds.length > 0) {
      for (const dId of globalDeletedIds) {
        addDeletedPostId(dId);
      }
    }
  } catch (err) {
    console.warn("Could not sync global deleted post markers:", err);
  }

  const isPostAllowed = (p: BlogPost): boolean => {
    if (!p || !p.id) return false;
    // Safe timestamp check
    const pCreatedAt = typeof p.createdAt === 'number' ? p.createdAt : new Date(p.createdAt).getTime();
    if (isNaN(pCreatedAt) || pCreatedAt <= globalPurgeTimestamp) return false;
    return !isPostDeleted(p.id, p.slug);
  };

  // Dual-Database Sync/Fallback: Fetch from multi-user global cloud (Firestore)
  try {
    const cloudPosts = await fetchAllPostsFromCloud();
    if (cloudPosts !== undefined && cloudPosts !== null) {
      // Cloud is the master source of truth! Overwrite the local storage with cloud's current state.
      // This immediately removes deleted posts from every local cache on sync.
      const filteredCloud = cloudPosts.filter(isPostAllowed);
      saveLocalPosts(filteredCloud);
      return filteredCloud.sort((a, b) => b.createdAt - a.createdAt);
    }
  } catch (err) {
    console.warn("Firestore fetch error, fallback to other database options: ", err);
  }

  if (isFallbackMode) {
    const list = getLocalPosts().filter(isPostAllowed);
    return list.sort((a, b) => b.createdAt - a.createdAt);
  }

  try {
    const { data, error } = await supabase
      .from('posts')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    
    const dbPosts = (data || []).map(mapToBlogPost).filter(isPostAllowed);
    
    // Online databases are active. Overwrite local cache with the newest state from the DB
    saveLocalPosts(dbPosts);
    return dbPosts;
  } catch (err) {
    console.error("Supabase SELECT failed, using local caching data: ", err);
    return getLocalPosts().filter(isPostAllowed).sort((a, b) => b.createdAt - a.createdAt);
  }
}

export async function createNewPost(postData: Omit<BlogPost, 'id' | 'createdAt' | 'updatedAt' | 'views' | 'likes'>): Promise<BlogPost> {
  const newPostId = "post_" + Math.random().toString(36).substring(2, 11);
  const newPost: BlogPost = {
    ...postData,
    id: newPostId,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    views: 0,
    likes: 0
  };

  // Always write to localStorage as a reliable, redundant fail-safe
  const posts = getLocalPosts();
  posts.unshift(newPost);
  saveLocalPosts(posts);

  // Synchronously write to Firestore! This solves "cannot see uploaded post for other users" instantly!
  try {
    await savePostToCloud(newPost);
  } catch (err) {
    console.error("Failed to sync new post to cloud Firestore database: ", err);
  }

  if (isFallbackMode) {
    return newPost;
  }

  try {
    const payload = mapToSupabasePayload(newPost);
    // Let database auto generate timestamps/IDs if compatible, else pass UUID/random string
    delete payload.created_at;
    delete payload.updated_at;

    const { data, error } = await supabase
      .from('posts')
      .insert([payload])
      .select();

    if (error) throw error;
    if (data && data[0]) {
      const mapped = mapToBlogPost(data[0]);
      // Update the local instance ID to match the DB generated ID
      const updatedLocalPosts = getLocalPosts().map(p => p.id === newPostId ? mapped : p);
      saveLocalPosts(updatedLocalPosts);
      // Keep in cloud sync too
      await savePostToCloud(mapped);
      return mapped;
    }
    return newPost;
  } catch (err) {
    console.error("Supabase INSERT failed, post saved to Local/Cloud Fallback: ", err);
    return newPost;
  }
}

export async function updateExistingPost(id: string, postData: Partial<BlogPost>): Promise<void> {
  // Always update locally as fallback/redundancy
  const posts = getLocalPosts();
  const idx = posts.findIndex(p => p.id === id);
  if (idx !== -1) {
    posts[idx] = {
      ...posts[idx],
      ...postData,
      updatedAt: Date.now()
    };
    saveLocalPosts(posts);
  } else {
    posts.unshift({
      id,
      title: postData.title || '',
      slug: postData.slug || '',
      category: postData.category || '',
      summary: postData.summary || '',
      content: postData.content || '',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      ...postData
    } as BlogPost);
    saveLocalPosts(posts);
  }

  // Sync to shared multi-user Firestore cloud!
  try {
    await updatePostInCloud(id, postData);
  } catch (err) {
    console.error("Failed to sync post update to cloud Firestore database: ", err);
  }

  if (isFallbackMode) {
    return;
  }

  try {
    const payload = mapToSupabasePayload(postData);
    payload.updated_at = new Date().toISOString();

    const { error } = await supabase
      .from('posts')
      .update(payload)
      .eq('id', id);

    if (error) throw error;
  } catch (err) {
    console.warn("Supabase UPDATE fails, but post is active and saved in Cloud/Local fallback stores.");
  }
}

export async function deleteExistingPost(id: string): Promise<void> {
  const cleanId = String(id).trim();
  const lowerId = cleanId.toLowerCase();
  
  // Save to list of deleted post IDs to ensure it is always filtered out from live fetches
  addDeletedPostId(cleanId);
  addDeletedPostId(lowerId);

  // Always delete locally from cached posts
  const posts = getLocalPosts();
  // Find the post being deleted to get its slug as well
  const postToDelete = posts.find(p => String(p.id).trim() === cleanId || String(p.id).trim().toLowerCase() === lowerId);
  if (postToDelete && postToDelete.slug) {
    addDeletedPostId(postToDelete.slug);
  }

  // Filter the lists
  const filtered = posts.filter(p => {
    const pId = String(p.id).trim().toLowerCase();
    const pSlug = p.slug ? String(p.slug).trim().toLowerCase() : '';
    return pId !== lowerId && pId !== cleanId.toLowerCase() && (!pSlug || (postToDelete && pSlug !== postToDelete.slug.toLowerCase()));
  });
  saveLocalPosts(filtered);

  // Purge from cloud Firestore instantly
  try {
    await deletePostFromCloud(cleanId);
  } catch (err) {
    console.error("Failed to delete post from cloud Firestore database: ", err);
  }

  if (isFallbackMode) {
    return;
  }

  try {
    // If it's a numeric ID, cast it to number to execute direct matching in case ID column is integer
    const isNumeric = /^\d+$/.test(cleanId);
    
    if (isNumeric) {
      const numId = parseInt(cleanId, 10);
      const { error } = await supabase
        .from('posts')
        .delete()
        .eq('id', numId);
      
      if (error) {
        // Try fallback as text
        const { error: error2 } = await supabase
          .from('posts')
          .delete()
          .eq('id', cleanId);
        if (error2 && postToDelete && postToDelete.slug) {
          // If id matches fail, delete by slug
          await supabase.from('posts').delete().eq('slug', postToDelete.slug);
        }
      }
    } else {
      const { error } = await supabase
        .from('posts')
        .delete()
        .eq('id', cleanId);
      
      if (error && postToDelete && postToDelete.slug) {
        // Attempt slug deletion if id fails
        await supabase.from('posts').delete().eq('slug', postToDelete.slug);
      }
    }
  } catch (err) {
    console.error("Supabase DELETE failed, local fallback deletion is active: ", err);
  }
}

export async function clearAllPostsDatabase(): Promise<void> {
  const now = Date.now();
  // 1. Permanently publish the purge timestamp to cloud Firestore so all other browsers immediately wipe
  try {
    await savePurgeTimestampToCloud(now);
    localStorage.setItem("mallu_prompter_purge_timestamp", String(now));
  } catch (err) {
    console.error("Failed to publish global purge event to cloud: ", err);
  }

  // 2. Permanently delete all posts from Firestore
  try {
    await deleteAllPostsFromCloud();
  } catch (err) {
    console.error("Failed to clear Firestore posts collection: ", err);
  }

  // 3. Permanently delete all posts from Supabase table
  try {
    if (!isFallbackMode) {
      const { error } = await supabase
        .from('posts')
        .delete()
        .neq('id', '0');
      if (error) {
        await supabase.from('posts').delete().neq('slug', 'does_not_exist_xyz_99');
      }
    }
  } catch (err) {
    console.warn("Supabase clean table failed: ", err);
  }

  // 4. Clear local storage cache
  saveLocalPosts([]);
}

export async function incrementPostMetric(id: string, field: 'views' | 'likes'): Promise<number> {
  // Always increment in localStorage first
  const posts = getLocalPosts();
  const idx = posts.findIndex(p => p.id === id);
  let newVal = 0;
  if (idx !== -1) {
     newVal = (posts[idx][field] || 0) + 1;
     posts[idx][field] = newVal;
     saveLocalPosts(posts);
  }

  // Sync state update to Firestore
  try {
    await updatePostInCloud(id, { [field]: newVal });
  } catch (err) {
    console.error("Firestore metric increment update sync failed: ", err);
  }

  if (isFallbackMode) {
    return newVal;
  }

  try {
    // Read the current record metric count
    const { data, error: selectError } = await supabase
      .from('posts')
      .select(field)
      .eq('id', id)
      .single();

    if (selectError) throw selectError;

    const currentCount = data?.[field] || 0;
    const nextCount = currentCount + 1;

    const { error: updateError } = await supabase
      .from('posts')
      .update({ [field]: nextCount })
      .eq('id', id);

    if (updateError) throw updateError;
    return nextCount;
  } catch (err) {
    console.error(`Supabase Increment metric '${field}' failed: `, err);
    return newVal;
  }
}
