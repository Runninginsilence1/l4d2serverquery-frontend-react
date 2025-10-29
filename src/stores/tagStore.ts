import { create } from 'zustand';

interface TagStore {
  selectedTags: number[];
  updateSelectedTags: (tags: number[]) => void;
}

export const useTagStore = create<TagStore>((set) => ({
  selectedTags: [],
  updateSelectedTags: (tags) => set({ selectedTags: tags }),
}));

