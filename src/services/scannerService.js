import { ipc } from './bridge.js';

export function startScan(directoryPath) {
  return ipc.invoke('scan_directory', { path: directoryPath });
}

export function getIndexedDirectories() {
  return ipc.invoke('get_indexed_directories');
}

// Returns Promise<UnlistenFn> — call the resolved fn to stop listening
export function onScanStart(handler) {
  return ipc.listen('scan:start', (e) => handler(e.payload));
}

export function onScanProgress(handler) {
  return ipc.listen('scan:progress', (e) => handler(e.payload));
}

export function onScanComplete(handler) {
  return ipc.listen('scan:complete', (e) => handler(e.payload));
}
