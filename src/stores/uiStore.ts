import { create } from 'zustand'

interface UIState {
  sidebarOpen: boolean
  mentionPickerOpen: boolean
  toggleSidebar: () => void
  setSidebarOpen: (open: boolean) => void
  setMentionPickerOpen: (open: boolean) => void
}

export const useUIStore = create<UIState>((set) => ({
  sidebarOpen: false,
  mentionPickerOpen: false,
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  setMentionPickerOpen: (open) => set({ mentionPickerOpen: open }),
}))