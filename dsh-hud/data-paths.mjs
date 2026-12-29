import {homedir} from 'node:os';
import {join, isAbsolute} from 'node:path';

// Never resolve a relative override against the launcher's working directory.
function directory(key, fallback) {
  const value = process.env[key]?.trim();
  return value && isAbsolute(value) ? value : join(homedir(), fallback);
}
export const dshHome = directory('HUD_DSH_HOME', '.dsh');
export const codexHome = directory('CODEX_HOME', '.codex');
export const buddyHome = directory('HUD_WORKBUDDY_HOME', '.workbuddy');
export const claudeHome = directory('CLAUDE_CONFIG_DIR', '.claude');
