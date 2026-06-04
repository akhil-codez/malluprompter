/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface AssetLink {
  name: string;
  url: string;
  size?: string;
}

export interface WebsiteLink {
  label: string;
  url: string;
}

export interface AdConfig {
  header: boolean;
  midContent: boolean;
  sidebar: boolean;
  footer: boolean;
}

export interface BlogPrompt {
  title: string;
  content: string;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  category: string;
  summary: string;
  content: string;
  youtubeUrl?: string;
  bannerImage?: string;
  createdAt: number; // timestamp
  updatedAt: number; // timestamp
  views: number;
  likes: number;
  
  // YouTube specific resources template metrics
  isYoutubeTemplate: boolean;
  prompts?: BlogPrompt[]; // multiple structured prompts
  downloadableAssets?: AssetLink[];
  websiteLinks?: WebsiteLink[];
  adPositions: AdConfig;
}

export interface AdminUser {
  uid: string;
  email: string;
  displayName?: string;
}

export interface AdPlacement {
  id: 'header' | 'mid-content' | 'sidebar' | 'footer';
  name: string;
  code: string;
  enabled: boolean;
}
