import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { CustomAspect, fetchAspects as apiFetchAspects } from '@/api/aspects';

/**
 * Calculate relative luminance to determine if text should be light or dark.
 * Returns value between 0 (darkest) and 1 (lightest).
 */
const calculateLuminance = (hexColor: string): number => {
  const hex = hexColor.replace('#', '');
  const r = parseInt(hex.substring(0, 2), 16) / 255;
  const g = parseInt(hex.substring(2, 4), 16) / 255;
  const b = parseInt(hex.substring(4, 6), 16) / 255;
  return 0.299 * r + 0.587 * g + 0.114 * b;
};

/**
 * Built-in aspects that are always available.
 * These match the original AspectType enum values.
 */
export const BUILTIN_ASPECTS: AspectWithColors[] = [
  {
    id: 'function',
    name: 'Function',
    colorLight: '#ffff00',
    colorDark: '#ffff00',
    foregroundLight: '#000000',
    foregroundDark: '#000000',
    isBuiltIn: true,
  },
  {
    id: 'product',
    name: 'Product',
    colorLight: '#00ffff',
    colorDark: '#00ffff',
    foregroundLight: '#000000',
    foregroundDark: '#000000',
    isBuiltIn: true,
  },
  {
    id: 'location',
    name: 'Location',
    colorLight: '#ff00ff',
    colorDark: '#ff00ff',
    foregroundLight: '#000000',
    foregroundDark: '#000000',
    isBuiltIn: true,
  },
  {
    id: 'installed',
    name: 'Installed',
    colorLight: '#424bb2',
    colorDark: '#424bb2',
    foregroundLight: '#ffffff',
    foregroundDark: '#ffffff',
    isBuiltIn: true,
  },
  {
    id: 'noaspect',
    name: 'No Aspect',
    colorLight: '#ffffff',
    colorDark: '#ffffff',
    foregroundLight: '#000000',
    foregroundDark: '#000000',
    isBuiltIn: true,
  },
  {
    id: 'unspecifiedaspect',
    name: 'Unspecified Aspect',
    colorLight: '#cccccc',
    colorDark: '#cccccc',
    foregroundLight: '#000000',
    foregroundDark: '#000000',
    isBuiltIn: true,
  },
];

export interface AspectColors {
  colorLight: string;
  colorDark: string;
  foregroundLight: string;
  foregroundDark: string;
}

export interface AspectWithColors extends AspectColors {
  id: string;
  name: string;
  isBuiltIn: boolean;
}

interface AspectsState {
  customAspects: CustomAspect[];
  isLoading: boolean;
  lastFetched: number | null;
  
  // Actions
  fetchAspects: () => Promise<void>;
  setCustomAspects: (aspects: CustomAspect[]) => void;
  addAspect: (aspect: CustomAspect) => void;
  updateAspect: (id: string, updates: Partial<CustomAspect>) => void;
  removeAspect: (id: string) => void;
  clearAspects: () => void; // Clear all custom aspects when loading new model
  createLocalAspect: (name: string, colorLight: string, colorDark: string, foregroundLight?: string, foregroundDark?: string) => CustomAspect; // Create aspect locally without server
  
  // Selectors
  getAspectColors: (aspectId: string) => AspectColors;
  getAllAspects: () => AspectWithColors[];
  getAspectById: (id: string) => AspectWithColors | undefined;
}


export const useAspects = create<AspectsState>()(
  persist(
    (set, get) => ({
      customAspects: [],
      isLoading: false,
      lastFetched: null,

      fetchAspects: async () => {
        set({ isLoading: true });
        try {
          const aspects = await apiFetchAspects();
          set({ 
            customAspects: aspects, 
            lastFetched: Date.now(),
            isLoading: false 
          });
        } catch (error) {
          console.error('Failed to fetch aspects:', error);
          set({ isLoading: false });
        }
      },

      setCustomAspects: (aspects) => {
        set({ customAspects: aspects });
      },

      addAspect: (aspect) => {
        set((state) => ({
          customAspects: [...state.customAspects, aspect],
        }));
      },

      updateAspect: (id, updates) => {
        set((state) => ({
          customAspects: state.customAspects.map((a) =>
            a.id === id ? { ...a, ...updates } : a
          ),
        }));
      },

      removeAspect: (id) => {
        set((state) => ({
          customAspects: state.customAspects.filter((a) => a.id !== id),
        }));
      },

      clearAspects: () => {
        set({ customAspects: [], lastFetched: null });
      },

      createLocalAspect: (name, colorLight, colorDark, foregroundLight, foregroundDark) => {
        const newAspect: CustomAspect = {
          id: name.toLowerCase().replace(/\s+/g, '-') + '-' + Date.now(),
          name,
          colorLight,
          colorDark,
          foregroundLight: foregroundLight || (calculateLuminance(colorLight) > 0.5 ? '#000000' : '#ffffff'),
          foregroundDark: foregroundDark || (calculateLuminance(colorDark) > 0.5 ? '#000000' : '#ffffff'),
        };
        set((state) => ({
          customAspects: [...state.customAspects, newAspect],
        }));
        return newAspect;
      },

      getAspectColors: (aspectId) => {
        // Check built-in aspects first
        const builtIn = BUILTIN_ASPECTS.find(
          (a) => a.id.toLowerCase() === aspectId.toLowerCase()
        );
        if (builtIn) {
          return {
            colorLight: builtIn.colorLight,
            colorDark: builtIn.colorDark,
            foregroundLight: builtIn.foregroundLight,
            foregroundDark: builtIn.foregroundDark,
          };
        }

        // Check custom aspects
        const custom = get().customAspects.find(
          (a) => a.id.toLowerCase() === aspectId.toLowerCase()
        );
        if (custom) {
          return {
            colorLight: custom.colorLight,
            colorDark: custom.colorDark,
            foregroundLight: custom.foregroundLight,
            foregroundDark: custom.foregroundDark,
          };
        }

        // Fallback to noaspect colors
        return {
          colorLight: '#ffffff',
          colorDark: '#ffffff',
          foregroundLight: '#000000',
          foregroundDark: '#000000',
        };
      },

      getAllAspects: () => {
        const customWithFlag: AspectWithColors[] = get().customAspects.map((a) => ({
          ...a,
          isBuiltIn: false,
        }));
        return [...BUILTIN_ASPECTS, ...customWithFlag];
      },

      getAspectById: (id) => {
        return get().getAllAspects().find(
          (a) => a.id.toLowerCase() === id.toLowerCase()
        );
      },
    }),
    {
      name: 'aspects-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        customAspects: state.customAspects,
        lastFetched: state.lastFetched,
      }),
    }
  )
);
