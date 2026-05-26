import { useEffect, useCallback } from 'react';
import { useScannerStore, usePhotoStore } from '../store/useStore.js';
import * as scannerService from '../services/scannerService.js';

export function useScanner() {
  const { startScan, setStart, setProgress, completeScan, fetchDirectories } = useScannerStore();
  const setFilter = usePhotoStore((s) => s.setFilter);

  // Subscribe to Tauri events once on mount
  useEffect(() => {
    const subs = [
      scannerService.onScanStart(setStart),
      scannerService.onScanProgress(setProgress),
      scannerService.onScanComplete(async (summary) => {
        completeScan(summary);
        await fetchDirectories();
        // Refresh photo grid
        const { activeDirectory, activeTagId } = usePhotoStore.getState();
        setFilter({ directory: activeDirectory, tagId: activeTagId });
      }),
    ];

    return () => {
      subs.forEach(async (p) => {
        const unlisten = await p;
        unlisten();
      });
    };
  }, []);

  const scan = useCallback(async (path) => {
    startScan();
    try {
      await scannerService.startScan(path);
    } catch (err) {
      completeScan({ error: String(err) });
    }
  }, [startScan, completeScan]);

  return { scan };
}
