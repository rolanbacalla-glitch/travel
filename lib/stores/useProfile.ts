import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export interface ProfileState {
  name: string;
  username: string;
  bio: string;
  avatar: string;
  styles: string[];
  vibes: string[];
  destinations: string[];
  isVerified: boolean;
  isLocalGuide: boolean;

  // Actions
  updateProfile: (profile: Partial<Omit<ProfileState, 'updateProfile' | 'resetProfile'>>) => void;
  resetProfile: () => void;
}

const DEFAULT_PROFILE = {
  name: "",
  username: "",
  bio: "",
  avatar: "",
  styles: [] as string[],
  vibes: [] as string[],
  destinations: [] as string[],
  isVerified: false,
  isLocalGuide: false,
};

export const useProfileStore = create<ProfileState>()(
  persist(
    (set) => ({
      ...DEFAULT_PROFILE,

      updateProfile: (profile) => set((state) => ({ ...state, ...profile })),
      resetProfile: () => set(DEFAULT_PROFILE),
    }),
    {
      name: 'kin-profile-store',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
