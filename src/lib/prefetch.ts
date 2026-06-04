/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BlogPost } from '../types';

// Client-side local memory cache for predictive prefetching
const prefetchCache: Record<string, BlogPost> = {};

/**
 * Pre-warms the browser's native image cache by instantiating an Image object.
 */
export function prefetchImage(src: string): Promise<void> {
  return new Promise((resolve) => {
    if (!src) {
      resolve();
      return;
    }
    const img = new Image();
    img.referrerPolicy = 'no-referrer';
    img.onload = () => resolve();
    img.onerror = () => resolve();
    img.src = src;
  });
}

/**
 * Prefetches and bundles all resources required for a given post's route in the background.
 * This includes querying the live Firestore database for any real-time edits (views, content updates)
 * and pre-loading image banners.
 */
export async function prefetchPostRoute(post: BlogPost): Promise<BlogPost> {
  const { slug } = post;
  
  // If already prefetched, return the cache
  if (prefetchCache[slug]) {
    return prefetchCache[slug];
  }

  console.log(`[PREFETCH] Hover predictive trigger activated for route: /#/post/${slug}`);

  // 1. Instantly trigger background image cache pre-warming
  if (post.bannerImage) {
    prefetchImage(post.bannerImage).catch(() => {});
  }

  // 2. Network prefetch: fetch the latest live document state from Firestore (data bundle)
  try {
    const { db } = await import('../firebase');
    const { doc, getDoc } = await import('firebase/firestore');
    
    const docRef = doc(db, 'posts', post.id);
    const snapshot = await getDoc(docRef);
    
    if (snapshot.exists()) {
      const liveData = snapshot.data();
      const latestPost: BlogPost = {
        id: liveData.id,
        title: liveData.title || '',
        slug: liveData.slug || '',
        category: liveData.category || 'General',
        summary: liveData.summary || '',
        content: liveData.content || '',
        youtubeUrl: liveData.youtubeUrl || null,
        bannerImage: liveData.bannerImage || null,
        createdAt: typeof liveData.createdAt === 'object' && liveData.createdAt?.seconds ? liveData.createdAt.seconds * 1000 : (liveData.createdAt || Date.now()),
        updatedAt: typeof liveData.updatedAt === 'object' && liveData.updatedAt?.seconds ? liveData.updatedAt.seconds * 1000 : (liveData.updatedAt || Date.now()),
        views: liveData.views || 0,
        likes: liveData.likes || 0,
        isYoutubeTemplate: liveData.isYoutubeTemplate ?? true,
        prompts: liveData.prompts || [],
        downloadableAssets: liveData.downloadableAssets || [],
        websiteLinks: liveData.websiteLinks || [],
        adPositions: liveData.adPositions || { header: true, midContent: true, sidebar: true, footer: true }
      };
      
      prefetchCache[slug] = latestPost;
      console.log(`[PREFETCH] Successfully prefetched and cached route: /#/post/${slug}`, latestPost);
      return latestPost;
    }
  } catch (err) {
    console.warn(`[PREFETCH] Cloud fetch fell back to local memory for /#/post/${slug}:`, err);
  }

  // Fallback: cache current item reference
  prefetchCache[slug] = post;
  return post;
}

/**
 * Retrieves a prefetched route data bundle instantly from cache.
 */
export function getPrefetchedPost(slug: string): BlogPost | null {
  return prefetchCache[slug] || null;
}
