import { create } from 'zustand';

interface UserProfile {
  id: string;
  phone_hash?: string;
  region_code?: string;
  language_preference: string;
  sensitivity_level: string;
  cti_opt_in: boolean;
  family_guardian_opt_in: boolean;
  plan_tier: string;
}

interface UserStore {
  user: UserProfile | null;
  isAuthenticated: boolean;
  setUser: (user: UserProfile | null) => void;
  updatePreferences: (prefs: Partial<UserProfile>) => void;
}

export const useUserStore = create<UserStore>((set) => ({
  user: null,
  isAuthenticated: false,

  setUser: (user) => set({ user, isAuthenticated: !!user }),
  
  updatePreferences: (prefs) => set((state) => {
    if (!state.user) return state;
    return {
      user: { ...state.user, ...prefs }
    };
  })
}));
