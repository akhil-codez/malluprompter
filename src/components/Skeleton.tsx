/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

interface SkeletonProps {
  variant?: 'card' | 'detail' | 'list';
  count?: number;
  className?: string;
  id?: string;
}

export default function Skeleton({ variant = 'card', count = 1, className = '', id }: SkeletonProps) {
  const items = Array.from({ length: count });

  const renderCardSkeleton = (key: number) => (
    <div 
      key={key} 
      id={id ? `${id}-card-${key}` : `skeleton-card-${key}`}
      className="bg-white border border-neutral-200 rounded-2xl overflow-hidden shadow-xs p-5 space-y-4 flex flex-col justify-between h-full animate-pulse"
    >
      {/* Aspect-video Banner Box Placeholder */}
      <div className="aspect-video w-full bg-neutral-200/80 rounded-xl relative overflow-hidden">
        {/* Shimmer gradient effect overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full animate-[shimmer_1.5s_infinite]" />
      </div>

      <div className="flex-1 space-y-4">
        {/* Header/Date skeleton */}
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-neutral-200" />
          <div className="w-16 h-3 bg-neutral-200 rounded" />
        </div>

        {/* Title skeleton */}
        <div className="space-y-2">
          <div className="h-4.5 bg-neutral-200/90 rounded-md w-11/12" />
          <div className="h-4.5 bg-neutral-200/90 rounded-md w-2/3" />
        </div>

        {/* Short Summary skeleton */}
        <div className="space-y-1.5 pt-1">
          <div className="h-3 bg-neutral-200/60 rounded w-full" />
          <div className="h-3 bg-neutral-200/60 rounded w-11/12" />
        </div>
      </div>

      {/* Footer Meta Row with Avatar circle and two text lines */}
      <div className="pt-4 border-t border-neutral-100 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          {/* Avatar Circle */}
          <div className="w-8 h-8 rounded-full bg-neutral-200 shrink-0" />
          {/* Two text lines */}
          <div className="space-y-1">
            <div className="h-2.5 bg-neutral-200 rounded w-16" />
            <div className="h-2 bg-neutral-200/60 rounded w-10" />
          </div>
        </div>
        {/* Action icons placeholders */}
        <div className="flex items-center gap-2">
          <div className="w-10 h-6 bg-neutral-200 rounded" />
          <div className="w-6 h-6 bg-neutral-200 rounded-full" />
        </div>
      </div>
    </div>
  );

  const renderDetailSkeleton = () => (
    <div 
      id={id || "skeleton-detail"}
      className="space-y-8 pb-16 animate-pulse"
    >
      {/* Hero Header Area */}
      <div className="space-y-4">
        <div className="h-3 bg-neutral-200 rounded w-24" />
        <div className="h-8 bg-neutral-200 rounded w-3/4 sm:w-1/2" />
        <div className="flex items-center gap-3">
          <div className="w-6 h-6 rounded-full bg-neutral-200" />
          <div className="h-3 bg-neutral-200 rounded w-32" />
        </div>
      </div>

      {/* Main Video/Banner aspect ratio */}
      <div className="aspect-video w-full rounded-2xl bg-neutral-200" />

      {/* Two column detail content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-6">
          <div className="space-y-2">
            <div className="h-4 bg-neutral-200 rounded w-full" />
            <div className="h-4 bg-neutral-200 rounded w-11/12" />
            <div className="h-4 bg-neutral-200 rounded w-11/12" />
            <div className="h-4 bg-neutral-200 rounded w-10/12" />
          </div>
          <div className="space-y-2">
            <div className="h-4 bg-neutral-200 rounded w-full" />
            <div className="h-4 bg-neutral-200 rounded w-9/12" />
          </div>
        </div>
        <div className="lg:col-span-4 space-y-4">
          <div className="h-10 bg-neutral-200 rounded w-full" />
          <div className="h-20 bg-neutral-200 rounded w-full" />
        </div>
      </div>
    </div>
  );

  const renderListSkeleton = (key: number) => (
    <div 
      key={key} 
      className="flex gap-4 p-4 bg-white border border-neutral-100 rounded-xl items-center animate-pulse"
    >
      <div className="w-10 h-10 rounded-full bg-neutral-200 shrink-0" />
      <div className="flex-1 space-y-1.5">
        <div className="h-3 bg-neutral-200 rounded w-1/3" />
        <div className="h-2 bg-neutral-200/60 rounded w-1/2" />
      </div>
    </div>
  );

  if (variant === 'detail') {
    return (
      <div className={`w-full ${className}`} id={id || "skeleton-wrapper"}>
        {renderDetailSkeleton()}
      </div>
    );
  }

  return (
    <div className={`w-full ${className}`} id={id || "skeletons-container"}>
      {variant === 'card' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {items.map((_, i) => renderCardSkeleton(i))}
        </div>
      )}
      {variant === 'list' && (
        <div className="space-y-3">
          {items.map((_, i) => renderListSkeleton(i))}
        </div>
      )}
    </div>
  );
}
