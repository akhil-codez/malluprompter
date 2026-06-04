/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { 
  Calendar, 
  Eye, 
  Heart, 
  Sparkles, 
  FileCode, 
  PlayCircle,
  Share2,
  Check
} from 'lucide-react';
import { BlogPost } from '../types';
import { prefetchPostRoute } from '../lib/prefetch';

interface PostCardProps {
  post: BlogPost;
  onClick: () => void;
}

export default function PostCard({ post, onClick }: PostCardProps) {
  const [copied, setCopied] = useState(false);
  const hoverTimerRef = useRef<NodeJS.Timeout | null>(null);

  const handleMouseEnter = () => {
    // Wait for 100ms of sustained hover before predictive prefetching
    hoverTimerRef.current = setTimeout(() => {
      prefetchPostRoute(post);
    }, 100);
  };

  const handleMouseLeave = () => {
    if (hoverTimerRef.current) {
      clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
  };

  const handleShare = (e: React.MouseEvent) => {
    e.stopPropagation();
    const url = `${window.location.origin}/#/post/${post.slug}`;
    navigator.clipboard.writeText(url)
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      })
      .catch((err) => {
        console.error("Failed to copy link: ", err);
      });
  };

  const formattedDate = new Date(post.createdAt).toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });

  return (
    <div 
      onClick={onClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="group bg-white border border-neutral-200 hover:border-neutral-300 rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all duration-305 flex flex-col justify-between h-full cursor-pointer relative"
      id={`post-card-${post.slug}`}
    >
      
      {/* 2. Banner/Thumbnail area */}
      <div className="aspect-video w-full overflow-hidden border-b border-neutral-100 bg-neutral-100 relative shrink-0">
        <img 
          src={post.bannerImage || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80"}
          alt={post.title}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300"
          loading="lazy"
        />

        {/* Dynamic Youtube play button overlay on hover */}
        {post.youtubeUrl && (
          <div className="absolute inset-0 bg-neutral-900/10 group-hover:bg-neutral-900/30 flex items-center justify-center transition-all">
            <PlayCircle className="w-12 h-12 text-white/80 group-hover:text-rose-500 opacity-0 group-hover:opacity-100 transform scale-75 group-hover:scale-100 transition-all duration-300 pointer-events-none" />
          </div>
        )}

        {/* Category Pill Tag */}
        <span className="absolute top-3 left-3 bg-white/95 text-neutral-800 text-[10px] font-mono font-bold uppercase py-1 px-2.5 rounded shadow-xs border border-neutral-100">
          {post.category}
        </span>
      </div>

      {/* 3. Core Text Block */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div className="space-y-2.5">
          {/* Date & Icons Row */}
          <div className="flex items-center justify-between text-[11px] font-mono text-neutral-400">
            <span className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              {formattedDate}
            </span>
          </div>

          <h3 className="font-display font-medium text-base text-neutral-900 leading-snug group-hover:text-rose-600 transition-colors duration-200 line-clamp-2">
            {post.title}
          </h3>

          <p className="text-neutral-500 text-xs leading-relaxed line-clamp-3">
            {post.summary}
          </p>
        </div>

        {/* 4. YouTube Template badges & metrics row */}
        <div className="mt-5 pt-3.5 border-t border-neutral-100 flex items-center justify-between gap-3 flex-wrap">
          
          {/* Template Feature Badges */}
          <div className="flex items-center gap-1.5 flex-wrap">
            {post.isYoutubeTemplate && (
              <>
                {post.prompts && post.prompts.length > 0 && (
                  <span className="flex items-center gap-0.5 bg-amber-50 border border-amber-100 text-amber-700 rounded px-1.5 py-0.5 text-[9px] font-mono font-bold">
                    <Sparkles className="w-2.5 h-2.5 text-amber-500 shrink-0" />
                    PROMPT
                  </span>
                )}
                {post.downloadableAssets && post.downloadableAssets.length > 0 && (
                  <span className="flex items-center gap-0.5 bg-blue-50 border border-blue-100 text-blue-700 rounded px-1.5 py-0.5 text-[9px] font-mono font-bold">
                    <FileCode className="w-2.5 h-2.5 text-blue-500 shrink-0" />
                    CODE KIT
                  </span>
                )}
              </>
            )}
          </div>

          {/* Social Stats indicators */}
          <div className="flex items-center gap-3 text-[11px] text-neutral-400 font-mono">
            <span className="flex items-center gap-1" title="Views">
              <Eye className="w-3.5 h-3.5" />
              {post.views || 0}
            </span>
            <span className="flex items-center gap-1" title="Likes">
              <Heart className="w-3.5 h-3.5 text-rose-450" />
              {post.likes || 0}
            </span>
            <button
              type="button"
              onClick={handleShare}
              className="p-1 hover:text-rose-600 rounded-md hover:bg-neutral-100 transition-colors cursor-pointer flex items-center justify-center border-none bg-transparent"
              title="Copy shareable link to clipboard"
            >
              {copied ? (
                <Check className="w-3.5 h-3.5 text-green-600 animate-bounce" />
              ) : (
                <Share2 className="w-3.5 h-3.5" />
              )}
            </button>
          </div>

        </div>
      </div>

    </div>
  );
}
