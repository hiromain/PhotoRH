import { useEffect } from 'react';
import AppShell from './components/Layout/AppShell.jsx';
import { useTagStore, usePhotoStore, useScannerStore } from './store/useStore.js';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts.js';

export default function App() {
  const fetchTags        = useTagStore((s) => s.fetchTags);
  const setFilter        = usePhotoStore((s) => s.setFilter);
  const fetchDirectories = useScannerStore((s) => s.fetchDirectories);

  useKeyboardShortcuts();

  useEffect(() => {
    Promise.all([fetchTags(), fetchDirectories(), setFilter({})]);
  }, []);

  return <AppShell />;
}
