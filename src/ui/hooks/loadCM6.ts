import { Platform } from 'obsidian';

// Import a local bridge so esbuild resolves external modules through the
// plugin's CommonJS host, not the renderer's native ESM URL resolver.
export function loadCM6() {
  if (Platform.isMobile || typeof process === 'undefined' || process.env?.VITEST ||
      !('type' in process) || process.type !== 'renderer') return null;
  return import('./hostCM6');
}
