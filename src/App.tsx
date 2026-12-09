/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { toDateKey } from './core/learning/mastery';
import type { ChildProfile, FamilyState, LearningEvent } from './core/learning/types';
import {
  clearFamilyState,
  createNewChildProfile,
  loadFamilyState,
  saveFamilyState,
} from './services/storage';
import { GameViewport } from './ui/GameViewport';
import { ParentDashboard } from './ui/ParentDashboard';
import { ProfilePicker } from './ui/ProfilePicker';

export default function App() {
  const [family, setFamily] = useState<FamilyState>(() => loadFamilyState());
  const [view, setView] = useState<'profiles' | 'game' | 'parent'>(() =>
    loadFamilyState().activeProfileId ? 'game' : 'profiles'
  );
  const [returnView, setReturnView] = useState<'profiles' | 'game'>('profiles');
  const [sessionId] = useState<string>(
    () => `sess_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`
  );

  useEffect(() => {
    saveFamilyState(family);
  }, [family]);

  const activeProfile =
    family.children.find((c) => c.id === family.activeProfileId) || null;

  const handleSelectProfile = (profileId: string) => {
    const today = toDateKey(Date.now());
    setFamily((prev) => ({
      ...prev,
      activeProfileId: profileId,
      children: prev.children.map((c) =>
        c.id === profileId
          ? {
              ...c,
              lanternsLitDates: c.lanternsLitDates.includes(today)
                ? c.lanternsLitDates
                : [...c.lanternsLitDates, today],
              todayMinutesPlayed: c.lastPlayDate === today ? c.todayMinutesPlayed : 0,
              lastPlayDate: today,
            }
          : c
      ),
    }));
    setView('game');
  };

  const handleCreateProfile = (params: {
    nickname: string;
    avatarId: ChildProfile['avatarId'];
    birthYear: number;
    startLevel: 1 | 2 | 3 | 4 | 5 | 6;
    speakingEnabled: boolean;
    dyslexiaSupport: boolean;
  }) => {
    const profile = createNewChildProfile(params);
    setFamily((prev) => ({
      ...prev,
      activeProfileId: profile.id,
      children: [...prev.children, profile],
    }));
    setView('game');
  };

  const handleUpdateActiveProfile = (updater: (prev: ChildProfile) => ChildProfile) => {
    if (!family.activeProfileId) return;
    setFamily((prev) => ({
      ...prev,
      children: prev.children.map((c) =>
        c.id === prev.activeProfileId ? updater(c) : c
      ),
    }));
  };

  const handleRecordEvent = (
    partial: Omit<LearningEvent, 'eventId' | 'profileId' | 'timestamp'>
  ) => {
    if (!family.activeProfileId) return;
    const ev: LearningEvent = {
      ...partial,
      eventId: `ev_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      profileId: family.activeProfileId,
      timestamp: Date.now(),
    };
    setFamily((prev) => ({
      ...prev,
      events: [...prev.events, ev],
    }));
  };

  const openParentFrom = (source: 'profiles' | 'game') => {
    setReturnView(source);
    setView('parent');
  };

  if (view === 'parent') {
    return (
      <ParentDashboard
        family={family}
        onUpdateFamily={(updater) => setFamily(updater)}
        onResetAll={() => {
          const fresh = clearFamilyState();
          setFamily(fresh);
          setView('profiles');
        }}
        onBack={() => setView(returnView === 'game' && activeProfile ? 'game' : 'profiles')}
      />
    );
  }

  if (view === 'game' && activeProfile) {
    return (
      <GameViewport
        profile={activeProfile}
        allEvents={family.events}
        goal={family.goal}
        sessionId={sessionId}
        onUpdateProfile={handleUpdateActiveProfile}
        onRecordEvent={handleRecordEvent}
        onSwitchProfile={() => setView('profiles')}
        onOpenParentArea={() => openParentFrom('game')}
      />
    );
  }

  return (
    <ProfilePicker
      profiles={family.children}
      onSelectProfile={handleSelectProfile}
      onCreateProfile={handleCreateProfile}
      onOpenParentArea={() => openParentFrom('profiles')}
    />
  );
}
