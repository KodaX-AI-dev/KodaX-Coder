import { create } from 'zustand';
import { DESKTOP_SURFACE, type Surface } from '@kodax-space/space-ipc-schema';

export type { Surface };
export const DEFAULT_SURFACE = DESKTOP_SURFACE;

// Keep the Host tag for persisted sessions and extension manifests. There is no
// product switch and legacy localStorage preferences cannot change the tag.
export const useSurfaceStore = create<{ readonly currentSurface: Surface }>(() => ({
  currentSurface: DEFAULT_SURFACE,
}));
