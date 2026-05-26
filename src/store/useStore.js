import { create } from 'zustand';
import * as photoService from '../services/photoService.js';
import * as tagService from '../services/tagService.js';
import * as scannerService from '../services/scannerService.js';

// ── Photo store ───────────────────────────────────────────────────────────────
export const usePhotoStore = create((set, get) => ({
  photos:          [],
  totalCount:      0,
  selectedId:      null,
  activeDirectory: null,
  activeTagId:     null,
  isLoading:       false,

  setFilter: async ({ directory, tagId } = {}) => {
    set({ activeDirectory: directory ?? null, activeTagId: tagId ?? null,
          isLoading: true, photos: [] });
    const [photos, totalCount] = await Promise.all([
      photoService.listPhotos({ directory, tagId, limit: 200, offset: 0 }),
      photoService.getPhotoCount({ directory, tagId }),
    ]);
    set({ photos, totalCount, isLoading: false });
  },

  loadMore: async () => {
    const { photos, activeDirectory, activeTagId, totalCount, isLoading } = get();
    if (isLoading || photos.length >= totalCount) return;
    set({ isLoading: true });
    const more = await photoService.listPhotos({
      directory: activeDirectory,
      tagId:     activeTagId,
      offset:    photos.length,
      limit:     200,
    });
    set({ photos: [...photos, ...more], isLoading: false });
  },

  selectPhoto:    (id)  => set({ selectedId: id }),
  clearSelection: ()    => set({ selectedId: null }),
}));

// ── Tag store ─────────────────────────────────────────────────────────────────
export const useTagStore = create((set, get) => ({
  tags:      [],
  photoTags: {},  // { [photoId]: Tag[] }

  fetchTags: async () => {
    const tags = await tagService.listTags();
    set({ tags });
  },

  createTag: async (payload) => {
    const tag = await tagService.createTag(payload);
    set((s) => ({ tags: [...s.tags, tag] }));
    return tag;
  },

  deleteTag: async (tagId) => {
    await tagService.deleteTag(tagId);
    set((s) => ({ tags: s.tags.filter((t) => t.id !== tagId) }));
  },

  applyTagToPhoto: async (photoId, tagId) => {
    await tagService.applyTag(photoId, tagId);
    const updated = await tagService.getTagsForPhoto(photoId);
    set((s) => ({ photoTags: { ...s.photoTags, [photoId]: updated } }));
  },

  removeTagFromPhoto: async (photoId, tagId) => {
    await tagService.removeTag(photoId, tagId);
    set((s) => ({
      photoTags: {
        ...s.photoTags,
        [photoId]: (s.photoTags[photoId] ?? []).filter((t) => t.id !== tagId),
      },
    }));
  },

  fetchPhotoTags: async (photoId) => {
    const tags = await tagService.getTagsForPhoto(photoId);
    set((s) => ({ photoTags: { ...s.photoTags, [photoId]: tags } }));
  },

  // Returns { 1: Tag, 2: Tag, ... } for keyboard-shortcut lookup
  getShortcutMap: () =>
    get().tags.reduce((acc, tag) => {
      if (tag.shortcut != null) acc[tag.shortcut] = tag;
      return acc;
    }, {}),
}));

// ── Scanner store ─────────────────────────────────────────────────────────────
export const useScannerStore = create((set) => ({
  isScanning:  false,
  total:       0,
  current:     0,
  indexed:     0,
  errors:      0,
  lastSummary: null,
  directories: [],

  startScan:    ()         => set({ isScanning: true, current: 0, indexed: 0, errors: 0 }),
  setStart:     ({ total }) => set({ total }),
  setProgress:  (p)        => set({ current: p.current, indexed: p.indexed, errors: p.errors, total: p.total }),
  completeScan: (summary)  => set({ isScanning: false, lastSummary: summary }),

  fetchDirectories: async () => {
    const directories = await scannerService.getIndexedDirectories();
    set({ directories });
  },
}));

// ── UI store ──────────────────────────────────────────────────────────────────
export const useUiStore = create((set) => ({
  sidebarOpen:     true,
  detailOpen:      false,
  addFolderOpen:   false,
  columnCount:     5,

  toggleSidebar:  () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  openDetail:     () => set({ detailOpen: true }),
  closeDetail:    () => set({ detailOpen: false }),
  openAddFolder:  () => set({ addFolderOpen: true }),
  closeAddFolder: () => set({ addFolderOpen: false }),
  setColumns:     (n) => set({ columnCount: n }),
}));
