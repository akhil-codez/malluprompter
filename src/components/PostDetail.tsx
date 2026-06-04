/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { 
  ArrowLeft, 
  Calendar, 
  Heart, 
  Eye, 
  Sparkles, 
  FileDown, 
  ExternalLink,
  Play,
  PlayCircle,
  Share2,
  Check
} from 'lucide-react';
import { BlogPost } from '../types';
import { incrementPostMetric } from '../supabase';
import PromptBox from './PromptBox';
import AdSlot from './AdSlot';

interface PostDetailProps {
  post: BlogPost;
  onBack: () => void;
}

export default function PostDetail({ post, onBack }: PostDetailProps) {
  const [likesCount, setLikesCount] = useState(post.likes || 0);
  const [viewsCount, setViewsCount] = useState(post.views || 0);
  const [userLiked, setUserLiked] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleShare = () => {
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

  // Parse Youtube Video Id to create an elegant responsive container embed
  const getEmbedUrl = (url?: string) => {
    if (!url) return null;
    let videoId = '';
    
    try {
      if (url.includes('youtube.com/watch')) {
        const urlParams = new URLSearchParams(new URL(url).search);
        videoId = urlParams.get('v') || '';
      } else if (url.includes('youtu.be/')) {
        videoId = url.split('youtu.be/')[1]?.split('?')[0] || '';
      } else if (url.includes('youtube.com/embed/')) {
        videoId = url.split('youtube.com/embed/')[1]?.split('?')[0] || '';
      }
    } catch (e) {
      console.warn("Could not parse YouTube URL: ", url);
    }
    
    return videoId ? `https://www.youtube.com/embed/${videoId}` : null;
  };

  const embedUrl = getEmbedUrl(post.youtubeUrl);

  // Increment views on entering details
  useEffect(() => {
    const triggerView = async () => {
      try {
        const updatedViews = await incrementPostMetric(post.id, 'views');
        if (updatedViews) {
          setViewsCount(updatedViews);
        }
      } catch (err) {
        console.error("Failed to increment views: ", err);
      }
    };
    triggerView();
  }, [post.id]);

  // Manage Upvotes
  const handleLike = async () => {
    if (userLiked) return;
    try {
      const updatedLikes = await incrementPostMetric(post.id, 'likes');
      if (updatedLikes) {
        setLikesCount(updatedLikes);
        setUserLiked(true);
      }
    } catch (err) {
      console.error("Failed to post upvote: ", err);
    }
  };

  const formattedDate = new Date(post.createdAt).toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });

  const renderContentWithAds = () => {
    const content = post.content || '';
    const hasMidContentAd = post.adPositions?.midContent;

    if (!hasMidContentAd) {
      return (
        <div className="prose prose-neutral max-w-none text-neutral-700 text-[14px] leading-relaxed whitespace-pre-wrap font-sans">
          {content}
        </div>
      );
    }

    // Check for explicit [ad] or [ad-slot] marker
    const markerRegex = /\[ad\]|\[ad-slot\]/i;
    if (markerRegex.test(content)) {
      const parts = content.split(markerRegex);
      return (
        <div className="prose prose-neutral max-w-none text-neutral-700 text-[14px] leading-relaxed font-sans space-y-4">
          {parts.map((part, index) => (
            <React.Fragment key={index}>
              {part.trim() && <div className="whitespace-pre-wrap">{part}</div>}
              {index < parts.length - 1 && (
                <div className="my-6 py-2 border-t border-b border-neutral-100 bg-neutral-50/50 rounded-lg max-w-full overflow-hidden">
                  <AdSlot position="mid-content" />
                </div>
              )}
            </React.Fragment>
          ))}
        </div>
      );
    }

    // Fallback: Split by double newline to detect sections/paragraphs
    const paragraphs = content.split(/\n\s*\n/);
    if (paragraphs.length >= 2) {
      const midPoint = Math.max(1, Math.floor(paragraphs.length / 2));
      const firstHalf = paragraphs.slice(0, midPoint).join('\n\n');
      const secondHalf = paragraphs.slice(midPoint).join('\n\n');
      
      return (
        <div className="prose prose-neutral max-w-none text-neutral-700 text-[14px] leading-relaxed font-sans space-y-4">
          <div className="whitespace-pre-wrap">{firstHalf}</div>
          <div className="my-6 py-2 border-t border-b border-neutral-100 bg-neutral-50/50 rounded-lg max-w-full overflow-hidden">
            <AdSlot position="mid-content" />
          </div>
          <div className="whitespace-pre-wrap">{secondHalf}</div>
        </div>
      );
    }

    // Default: just render everything and then the ad at the bottom
    return (
      <div className="prose prose-neutral max-w-none text-neutral-700 text-[14px] leading-relaxed font-sans space-y-4">
        <div className="whitespace-pre-wrap">{content}</div>
        <div className="mt-6 pt-4 border-t border-neutral-150">
          <AdSlot position="mid-content" />
        </div>
      </div>
    );
  };

  return (
    <article className="space-y-8 pb-16" id={`post-detail-${post.slug}`}>
      
      {/* 1. Header Sponsor Placement (728px Leaderboard) */}
      {post.adPositions?.header && (
        <div className="w-full mb-2">
          <AdSlot position="header" />
        </div>
      )}

      {/* 2. Top Navigation & Metadata */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex gap-2.5 items-center flex-wrap">
          <button
            type="button"
            onClick={onBack}
            className="flex items-center gap-2 text-neutral-500 hover:text-neutral-900 font-mono text-xs font-semibold uppercase tracking-wider group transition-colors self-start border border-neutral-200 hover:border-neutral-300 rounded-lg px-3 py-1.5 bg-white shadow-xs cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform text-rose-500" />
            Back to Feed
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="flex items-center gap-2 text-neutral-600 hover:text-neutral-900 font-mono text-xs font-semibold uppercase tracking-wider group transition-colors self-start border border-neutral-200 hover:border-neutral-300 rounded-lg px-3 py-1.5 bg-white shadow-xs cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-green-600 animate-bounce" />
                <span className="text-green-600 font-bold">COPIED LINK!</span>
              </>
            ) : (
              <>
                <Share2 className="w-4 h-4 text-neutral-400 group-hover:text-rose-500 transition-colors" />
                <span>SHARE POST</span>
              </>
            )}
          </button>
        </div>

        <div className="flex items-center gap-4 text-xs font-mono text-neutral-400">
          <div className="flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 text-neutral-500" />
            <span>{formattedDate}</span>
          </div>
          <div className="flex items-center gap-1 bg-rose-50 text-rose-700 px-2.5 py-0.5 rounded font-bold uppercase text-[10px]">
            {post.category}
          </div>
          <div className="flex items-center gap-1.5 border-l border-neutral-200 pl-4">
            <Eye className="w-4 h-4 text-neutral-500" />
            <span>{viewsCount} views</span>
          </div>
        </div>
      </div>

      {/* 3. Hero Layout Header & Brief Intro */}
      <div className="space-y-4">
        <h1 className="font-display font-medium text-3xl md:text-4xl text-neutral-900 tracking-tight leading-tight">
          {post.title}
        </h1>
        <p className="text-neutral-500 text-sm md:text-base leading-relaxed max-w-3xl">
          {post.summary}
        </p>
      </div>



      {/* 5. Main Double Column Grid: Content, Videos & YouTube Resources Template */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left 8-Grid Column: Content, Video Embed, and Prompts */}
        <div className="lg:col-span-8 space-y-8">
          
          {/* Main Embed Video (High Visual Integration) */}
          {embedUrl && (
            <div className="space-y-3">
              <span className="font-mono text-[10px] font-bold text-neutral-400 uppercase tracking-wider flex items-center gap-1.5">
                <PlayCircle className="w-4 h-4 text-rose-500" />
                Featured YouTube Tutorial video
              </span>
              <div className="relative aspect-video w-full rounded-xl overflow-hidden shadow-md border border-neutral-200 bg-black">
                <iframe
                  src={embedUrl}
                  title="YouTube video player"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  className="absolute inset-0 w-full h-full"
                />
              </div>
            </div>
          )}

          {/* Core Tutorial Steps Written description */}
          <div className="bg-white border border-neutral-200 rounded-2xl p-6 md:p-8 shadow-xs">
            <h3 className="font-display font-semibold text-lg text-neutral-900 mb-4 border-b border-rose-50 pb-2 flex items-center gap-2">
              <span className="w-1.5 h-4 bg-rose-500 rounded-xs" />
              Write-up & Setup Guidelines
            </h3>
            
            {renderContentWithAds()}
          </div>

          {/* --- YOUTUBE TEMPLATE RENDER: ACTIVE SYSTEM PROMPTS COPY COMPONENT --- */}
          {post.isYoutubeTemplate && post.prompts && post.prompts.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-500 animate-pulse shrink-0" />
                <h3 className="font-display font-medium text-lg text-neutral-800">
                  Ready-to-Use AI Prompts ({post.prompts.length})
                </h3>
              </div>
              <p className="text-neutral-450 text-xs text-neutral-500 leading-relaxed max-w-2xl">
                Ready-to-copy prompts used directly in the video. Click "COPY PROMPT" to export immediately into ChatGPT, Gemini or Claude.
              </p>

              <div className="space-y-4">
                {post.prompts.map((p, idx) => (
                  <PromptBox 
                    key={idx}
                    title={p.title}
                    content={p.content}
                    index={idx + 1}
                  />
                ))}
              </div>
            </div>
          )}

        </div>

        {/* Right 4-Grid Column: Assets downloads, Links refer, and Companion Sidebar Sponsor */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* UPVOTE HEART BUTTON COMPONENT */}
          <button
            type="button"
            onClick={handleLike}
            disabled={userLiked}
            className={`w-full py-4 px-6 rounded-xl border flex items-center justify-center gap-3 font-mono font-bold text-xs uppercase tracking-wider transition-all duration-300 shadow-xs cursor-pointer ${
              userLiked 
                ? 'bg-rose-500 border-rose-500 text-white shadow-rose-200' 
                : 'bg-white border-neutral-200 text-neutral-700 hover:border-neutral-300 hover:bg-neutral-50'
            }`}
          >
            <Heart className={`w-5 h-5 ${userLiked ? 'fill-current animate-pulse' : 'text-neutral-400 group-hover:scale-110'}`} />
            <span>
              {userLiked ? 'THANK YOU FOR LIKING!' : `Support Mallu's Video (${likesCount})`}
            </span>
          </button>

          {/* YOUTUBE RESOURCE TEMPLATE: DOWNLOADS PANEL */}
          {post.isYoutubeTemplate && ((post.downloadableAssets && post.downloadableAssets.length > 0) || (post.websiteLinks && post.websiteLinks.length > 0)) && (
            <div className="bg-neutral-900 border border-neutral-800 text-neutral-300 rounded-2xl p-5 shadow-md space-y-6">
              
              {/* DOWNLOADS SECTION */}
              {post.downloadableAssets && post.downloadableAssets.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 border-b border-neutral-800 pb-2 text-white">
                    <FileDown className="w-4.5 h-4.5 text-rose-500 shrink-0" />
                    <h4 className="font-display font-medium text-sm">
                      Downloadable Assets
                    </h4>
                  </div>
                  
                  <div className="divide-y divide-neutral-800/80">
                    {post.downloadableAssets.map((asset, idx) => (
                      <div key={idx} className="py-2.5 flex items-center justify-between gap-3 text-xs font-mono">
                        <div className="truncate">
                          <span className="block font-medium text-neutral-200 truncate" title={asset.name}>
                            {asset.name}
                          </span>
                          {asset.size && (
                            <span className="text-[10px] text-neutral-500">Size: {asset.size}</span>
                          )}
                        </div>
                        
                        <a
                          href={asset.url}
                          target="_blank"
                          rel="noreferrer"
                          className="bg-neutral-800 hover:bg-rose-600 hover:text-white text-neutral-300 text-[10px] uppercase font-bold py-1 px-3 rounded-md border border-neutral-700 tracking-wider transition-colors shrink-0"
                          title={`Download ${asset.name}`}
                        >
                          DOWNLOAD
                        </a>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* EXTERNAL REFERENCE LINKS */}
              {post.websiteLinks && post.websiteLinks.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 border-b border-neutral-800 pb-2 text-white">
                    <ExternalLink className="w-4.5 h-4.5 text-rose-500" />
                    <h4 className="font-display font-medium text-sm">
                      Essential Website Links
                    </h4>
                  </div>
                  
                  <div className="space-y-2">
                    {post.websiteLinks.map((lnk, idx) => (
                      <a
                        key={idx}
                        href={lnk.url}
                        target="_blank"
                        rel="noreferrer"
                        className="group w-full flex items-center justify-between bg-neutral-800/50 hover:bg-neutral-800 border border-neutral-800 hover:border-neutral-700 p-2.5 rounded-lg text-xs leading-none text-neutral-300 transition-all"
                        title={`Visit ${lnk.label}`}
                      >
                        <span className="truncate pr-2 font-mono">{lnk.label}</span>
                        <ExternalLink className="w-3.5 h-3.5 text-neutral-500 group-hover:text-rose-500 transition-colors shrink-0" />
                      </a>
                    ))}
                  </div>
                </div>
              )}

            </div>
          )}

          {/* 3. Sidebar Companion Sponsor Placement */}
          {post.adPositions?.sidebar && (
            <div className="w-full">
              <AdSlot position="sidebar" />
            </div>
          )}

        </div>

      </div>

      {/* 4. Bottom Sponsor Belt (970px Leaderboard) */}
      {post.adPositions?.footer && (
        <div className="pt-8 border-t border-neutral-200 mt-2">
          <AdSlot position="footer" />
        </div>
      )}

    </article>
  );
}
