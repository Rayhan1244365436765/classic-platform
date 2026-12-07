import type { ComponentType } from 'react';

import { GiftIcon, HomeIcon, LiveIcon, SlotIcon, SportsIcon } from '../components/Icons';

export type Category = 'live' | 'slot';
export type NavKey = 'home' | 'slots' | 'live' | 'sports' | 'promotions';
export type Badge = 'NEW' | 'HOT';

export type Game = {
  id: string;
  /** Bengali name shown under the thumbnail. */
  name: string;
  category: Category;
  /** Gradient behind the thumbnail: the placeholder while a photo loads, the artwork when there is none. */
  color: string;
  /** Glow colour behind the emoji of a tile that has no photo. */
  glow?: string;
  /** Square thumbnail served from /images/games/. */
  image?: string;
  /** Emoji stand-in for games without artwork yet. */
  icon: string;
  /** Playable now; otherwise the card shows "coming soon". */
  active?: boolean;
  badge: Badge;
  /** Route opened when the card is playable. */
  path?: string;
};

/** Sidebar categories. Labels are the exact Bengali names from the BA99 layout. */
export const NAV_ITEMS: Array<{
  key: NavKey;
  label: string;
  Icon: ComponentType<{ className?: string }>;
}> = [
  { key: 'home', label: 'হোম', Icon: HomeIcon },
  { key: 'slots', label: 'স্লট', Icon: SlotIcon },
  { key: 'live', label: 'লাইভ', Icon: LiveIcon },
  { key: 'sports', label: 'স্পোর্টস', Icon: SportsIcon },
  { key: 'promotions', label: 'প্রমোশন', Icon: GiftIcon },
];

/** Heading above the game grid for each category. */
export const SECTION_TITLES: Record<NavKey, string> = {
  home: 'সব গেম',
  slots: 'স্লট গেম',
  live: 'লাইভ ক্যাসিনো',
  sports: 'স্পোর্টস',
  promotions: 'প্রমোশন',
};

const IMG = '/images/games/';

export const GAMES: Game[] = [
  { id: 'roulette', name: 'স্পিন টু উইন', category: 'live', color: 'linear-gradient(160deg,#ffe08a 0%,#d4af37 34%,#c2410c 76%,#7c1d12 100%)', icon: '🎡', active: true, badge: 'HOT', path: '/roulette', image: `${IMG}spin-to-win.jpg` },
  { id: 'lucky-slots', name: 'লাকি স্লট', category: 'slot', color: 'linear-gradient(135deg,#7c3aed,#2b1055)', icon: '🍒', active: true, badge: 'NEW', path: '/slots', image: `${IMG}lucky-slots.jpg` },
  { id: 'dice', name: 'ডাইস', category: 'live', color: 'linear-gradient(155deg,#2dd4bf 0%,#0e7490 36%,#0b3a5c 70%,#06182c 100%)', icon: '🎲', active: true, badge: 'NEW', path: '/dice', image: `${IMG}dice.jpg` },
  { id: 'dice3d', name: 'থ্রিডি ডাইস', category: 'live', color: 'linear-gradient(135deg,#0f766e,#062a26)', icon: '🎲', active: true, badge: 'NEW', path: '/dice3d', image: `${IMG}dice3d.jpg` },
  { id: 'aviator', name: 'এভিয়েটর', category: 'live', color: 'linear-gradient(135deg,#b45309,#7c2d12)', icon: '✈️', active: true, badge: 'HOT', path: '/aviator', image: `${IMG}aviator.jpg` },
  { id: 'mines', name: 'মাইনস', category: 'live', color: 'linear-gradient(155deg,#c2301f 0%,#7f1d1d 30%,#2a0707 66%,#050506 100%)', glow: '#ff6a3d', icon: '💣', active: true, badge: 'NEW', path: '/mines' },
  { id: 'plinko', name: 'প্লিংকো', category: 'slot', color: 'linear-gradient(155deg,#a78bfa 0%,#6d28d9 30%,#3730a3 62%,#0f1240 100%)', glow: '#a5b4fc', icon: '🔴', active: true, badge: 'NEW', path: '/plinko' },
  { id: 'keno', name: 'কেনো', category: 'slot', color: 'linear-gradient(135deg,#0e7490,#164e63)', icon: '🎱', active: true, badge: 'NEW', path: '/keno', image: `${IMG}keno.jpg` },
  { id: 'baccarat', name: 'ব্যাকারেট', category: 'live', color: 'linear-gradient(135deg,#15803d,#14532d)', icon: '♠️', active: true, badge: 'NEW', path: '/baccarat', image: `${IMG}baccarat.jpg` },
  { id: 'boxing-king', name: 'বক্সিং কিং', category: 'slot', color: 'linear-gradient(135deg,#b91c1c,#450a0a)', icon: '🥊', active: true, badge: 'NEW', path: '/boxing-king', image: `${IMG}boxing-king.jpg` },
  { id: 'cascade', name: 'শোডাউন', category: 'slot', color: 'linear-gradient(135deg,#a16207,#422006)', icon: '🤠', active: true, badge: 'NEW', path: '/cascade', image: `${IMG}shodown.jpg` },
  { id: 'blackjack', name: 'ব্ল্যাকজ্যাক', category: 'live', color: 'linear-gradient(135deg,#166534,#052e16)', icon: '♠️', active: true, badge: 'NEW', path: '/blackjack', image: `${IMG}blackjack.jpg` },
  { id: 'teenpatti', name: 'তিন পাত্তি', category: 'live', color: 'linear-gradient(155deg,#34d399 0%,#047857 32%,#064e3b 66%,#022c22 100%)', icon: '🃏', active: true, badge: 'NEW', path: '/teenpatti', image: `${IMG}teen-patty.jpg` },
  { id: 'dragontiger', name: 'ড্রাগন টাইগার', category: 'live', color: 'linear-gradient(155deg,#fcd34d 0%,#d97706 26%,#b91c1c 60%,#4c0519 100%)', icon: '🐉', active: true, badge: 'NEW', path: '/dragontiger', image: `${IMG}dragon.jpg` },
  { id: 'fruit-bonanza', name: 'ফ্রুট বোনাঞ্জা', category: 'slot', color: 'linear-gradient(155deg,#a3e635 0%,#16a34a 34%,#dc2626 76%,#7f1d1d 100%)', icon: '🍉', active: true, badge: 'NEW', path: '/fruit-bonanza', image: `${IMG}fruit-banana.jpg` },
  { id: 'fortune-gems', name: 'ফরচুন জেমস', category: 'slot', color: 'linear-gradient(155deg,#f0c24a 0%,#b45309 24%,#7f1d1d 58%,#3f0d14 100%)', glow: '#ffd76a', icon: '💎', active: true, badge: 'NEW', path: '/fortune-gems' },
  { id: 'classic-roulette', name: 'ক্লাসিক রুলেট', category: 'live', color: 'linear-gradient(135deg,#0f7a4a,#06251a)', glow: '#6ee7b7', icon: '🎡', active: true, badge: 'NEW', path: '/classic-roulette' },
  { id: 'pinata-wins', name: 'পিনাটা জয়', category: 'slot', color: 'linear-gradient(155deg,#fde047 0%,#fb923c 30%,#ec4899 64%,#9d174d 100%)', glow: '#ffd166', icon: '🎉', badge: 'NEW' },
  { id: 'super-teddy', name: 'সুপার টেডি', category: 'slot', color: 'linear-gradient(155deg,#fbcfe8 0%,#e9a98b 34%,#b4745a 68%,#5c3a2e 100%)', glow: '#ffd9bf', icon: '🧸', badge: 'NEW' },
  { id: 'dragon-tiger', name: 'ড্রাগন টাইগার ২', category: 'live', color: 'linear-gradient(155deg,#fb7185 0%,#be123c 32%,#4c0519 66%,#0a0305 100%)', glow: '#fda4af', icon: '🐉', badge: 'HOT' },
  { id: 'lucky-bingo', name: 'লাকি বিঙ্গো', category: 'slot', color: 'linear-gradient(155deg,#818cf8 0%,#6d28d9 34%,#312e81 68%,#0b0c3a 100%)', glow: '#a5b4fc', icon: '🎱', badge: 'NEW' },
  { id: 'ganesha-gold', name: 'গণেশ গোল্ড', category: 'slot', color: 'linear-gradient(155deg,#fde68a 0%,#f59e0b 28%,#c2410c 62%,#5a1d06 100%)', glow: '#ffc857', icon: '🐘', badge: 'NEW' },
  { id: 'caishen-wins', name: 'কাইশেন উইনস', category: 'slot', color: 'linear-gradient(155deg,#fbbf24 0%,#ef4444 30%,#991b1b 64%,#3f0a0a 100%)', glow: '#ffd34d', icon: '🧧', badge: 'NEW' },
];
