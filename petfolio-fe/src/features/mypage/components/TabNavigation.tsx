import React from 'react';
import type { Tab } from '../types';

export const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'account', label: '계정 관리', icon: '○' },
  { id: 'pet',     label: '반려동물 관리', icon: '♡' },
  { id: 'group',   label: '그룹 관리',    icon: '♂' },
];

interface TabNavigationProps {
  activeTab: Tab;
  setActiveTab: (tab: Tab) => void;
}

export function TabNavigation({ activeTab, setActiveTab }: TabNavigationProps) {
  return (
    <div
      className="mx-4 mt-4 flex items-center rounded-full p-1"
      style={{
        background: 'var(--color-pet-surface, #fff)',
        border: '1px solid var(--color-pet-border, #ede9e3)',
        boxShadow: '0 1px 6px rgba(0,0,0,0.04)',
      }}
    >
      {TABS.map((tab) => {
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-full text-[0.78em] font-semibold transition-all duration-200 border-none cursor-pointer font-[inherit]"
            style={{
              background: isActive ? 'var(--color-pet-surface, #fff)' : 'transparent',
              color: isActive
                ? 'var(--color-pet-text-dark, #1c1a16)'
                : 'var(--color-pet-text-secondary, #8c7d6e)',
              boxShadow: isActive ? '0 2px 8px rgba(0,0,0,0.10)' : 'none',
            }}
          >
            <span style={{ fontSize: '0.95em', opacity: isActive ? 1 : 0.6 }}>
              {tab.icon === '○' && (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="9" /></svg>
              )}
              {tab.icon === '♡' && (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
              )}
              {tab.icon === '♂' && (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
              )}
            </span>
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
