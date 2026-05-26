import { invoke } from '@tauri-apps/api/core';
import { listen } from '@tauri-apps/api/event';

/**
 * Central Tauri IPC bridge.
 * All invoke() / listen() calls go through here — never called directly in components.
 * Swapping targets (web, Electron) means changing only this file.
 */
export const ipc = {
  invoke: (cmd, args) => invoke(cmd, args),
  listen: (event, handler) => listen(event, handler),
};
