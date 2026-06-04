/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { HelpCircle, Sparkles } from 'lucide-react';
import { getGlobalAdPlacements } from '../supabase';
import { AdPlacement } from '../types';

interface AdSlotProps {
  position: 'header' | 'mid-content' | 'sidebar' | 'footer';
  className?: string;
}

export default function AdSlot({ position, className = "" }: AdSlotProps) {
  const [showExplanation, setShowExplanation] = useState(false);
  const [placement, setPlacement] = useState<AdPlacement | null>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const hasActiveScript = !!(placement && placement.enabled && placement.code && placement.code.trim().length > 0);

  // Sync with dynamic updates
  useEffect(() => {
    const loadPlacements = () => {
      const allPlacements = getGlobalAdPlacements();
      const match = allPlacements.find(p => p.id === position);
      if (match) {
        setPlacement(prev => {
          if (prev && prev.id === match.id && prev.enabled === match.enabled && prev.code === match.code) {
            return prev; // Retain reference to prevent sub-effect re-execution
          }
          return match;
        });
      }
    };

    loadPlacements();

    // Set up rapid polling or localstorage event listener so it updates live when overrides are applied
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === "mallu_prompter_ad_placements" || e.key === "akhil_codez_ad_placements") {
        loadPlacements();
      }
    };
    window.addEventListener('storage', handleStorageChange);

    // Also poll occasionally to capture same-tab updates immediately
    const pollInterval = setInterval(loadPlacements, 3500);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(pollInterval);
    };
  }, [position]);

  // Styling and mock metadata depending on position
  const getPositionDetails = () => {
    switch (position) {
      case 'header':
        return {
          width: 728,
          height: 90,
          dimension: '728 x 90px (Leaderboard Banner)',
          styling: 'h-[90px] w-full max-w-[728px] mx-auto',
          label: 'Header Banner Sponsor',
          desc: 'Perfect for responsive Google AdSense or premium auto-bids.'
        };
      case 'mid-content':
        return {
          width: 728,
          height: 90,
          dimension: '728 x 90px (Leaderboard Inline)',
          styling: 'h-[90px] w-full max-w-[728px] mx-auto',
          label: 'In-Article Native Ad',
          desc: 'Highest CTR. Injected naturally inside reading paragraphs.'
        };
      case 'sidebar':
        return {
          width: 300,
          height: hasActiveScript ? 600 : 250,
          dimension: hasActiveScript ? '300 x 600px / Native Dynamic' : '300 x 250px (Medium Rectangle)',
          styling: hasActiveScript ? 'h-[600px] w-full max-w-[300px] mx-auto' : 'h-[250px] w-full max-w-[300px] mx-auto',
          label: 'Sidebar Companion',
          desc: 'Flexible sidebar ads supporting skyscraper units (300x600) and Native grids.'
        };
      case 'footer':
        return {
          width: 728,
          height: 90,
          dimension: '728 x 90px (Leaderboard Footer)',
          styling: 'h-[90px] w-full max-w-[728px] mx-auto',
          label: 'Bottom Sponsor Belt',
          desc: 'Lower CTR but high impressions. Great for affiliate networks.'
        };
    }
  };

  const details = getPositionDetails();

  // Dynamic DOM direct iframe writing for safe script execution + document.write support
  useEffect(() => {
    if (!iframeRef.current || !placement || !placement.enabled || !placement.code) return;

    try {
      const iframe = iframeRef.current;
      const doc = iframe.contentDocument || iframe.contentWindow?.document;
      if (!doc) return;

      doc.open();
      doc.write(`
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1">
            <style>
              html, body {
                margin: 0;
                padding: 0;
                width: 100%;
                height: 100%;
                background: transparent;
                overflow: hidden;
              }
              #ad-wrapper {
                width: 100%;
                height: 100%;
                display: flex;
                flex-direction: column;
                justify-content: center;
                align-items: center;
              }
              /* Center inner elements */
              div, iframe, ins {
                margin: 0 auto !important;
              }
            </style>
          </head>
          <body>
            <div id="ad-wrapper">
              ${placement.code}
            </div>
          </body>
        </html>
      `);
      doc.close();
    } catch (err) {
      console.error("Failed to load custom ad placeholder inside iframe container: ", err);
    }
  }, [placement?.code, placement?.enabled, details?.height, details?.width]);

  return (
    <div 
      className={`relative group ${
        hasActiveScript 
          ? 'bg-transparent border-none' 
          : 'bg-neutral-100/70 border border-dashed border-neutral-300 hover:border-neutral-400 hover:bg-neutral-100 p-3'
      } rounded-lg flex flex-col items-center justify-center overflow-hidden transition-all duration-200 select-none ${details.styling} ${className}`}
      id={`ad-slot-${position}`}
    >
      {hasActiveScript ? (
        <div className="absolute inset-0 w-full h-full flex items-center justify-center z-5">
          <iframe 
            ref={iframeRef}
            title={`Ad Placement: ${position}`}
            width={details.width}
            height={details.height}
            className="w-full h-full border-none bg-transparent overflow-hidden"
            scrolling="no"
            sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-forms"
          />
        </div>
      ) : (
        <>
          {/* Background visual texture to look like an ad */}
          <div className="absolute inset-0 bg-[radial-gradient(#e5e5e5_1px,transparent_1px)] [background-size:16px_16px] opacity-40 pointer-events-none" />

          <div className="relative z-10 flex flex-col items-center justify-center text-center">
            <div className="flex items-center gap-1 bg-neutral-200/80 px-2 py-0.5 rounded text-[10px] uppercase tracking-widest font-mono text-neutral-500 font-medium">
              <Sparkles className="w-3 h-3 text-rose-500 animate-pulse" />
              Advertisement
            </div>
            
            <span className="text-[11px] font-mono font-medium text-neutral-500 mt-1">
              {details.label}
            </span>
            <span className="text-[10px] text-neutral-400 font-mono mt-0.5">
              {details.dimension}
            </span>
          </div>
        </>
      )}

      {/* Info indicator */}
      <button 
        type="button"
        onClick={() => setShowExplanation(!showExplanation)}
        className="absolute top-2 right-2 text-neutral-400 hover:text-neutral-600 transition-colors pointer-events-auto z-20"
        title="Revenue & Integration info"
      >
        <HelpCircle className="w-3.5 h-3.5" />
      </button>

      {/* Hover info panel explaining how to monetize easily */}
      {showExplanation && (
        <div className="absolute inset-0 z-30 bg-neutral-900/95 text-white p-3 flex flex-col justify-between text-left text-xs transition-opacity duration-200">
          <div>
            <p className="font-mono font-bold text-rose-400 text-[10px] uppercase tracking-wider mb-1">
              Monetization Info
            </p>
            <p className="text-neutral-300 text-[10px] sm:text-[11px] leading-tight font-sans">
              {details.desc} {hasActiveScript ? "Currently running customized live script override." : "Rendered with default mock frames."} Use the creator dashboard to configure script overrides across global slots.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowExplanation(false)}
            className="self-end bg-rose-500 hover:bg-rose-600 text-white font-mono text-[9px] uppercase px-1.5 py-0.5 rounded mt-1 font-medium transition-colors"
          >
            Got it
          </button>
        </div>
      )}
    </div>
  );
}
