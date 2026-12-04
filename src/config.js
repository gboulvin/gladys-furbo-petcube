// Defaults mirror the `default` values of the manifest `config_schema`
// (checked by test/manifest.test.js).
export const DEFAULT_CONFIG = {
  provider: 'furbo', // 'furbo' | 'petcube'
  email: '',
  password: '',
  api_base_url: '',
  // Seconds between two cloud reads. One minute minimum: the cloud rate-limits
  // aggressive clients.
  poll_frequency: 300,
};

/**
 * Merge the user config with the defaults and force the types (a form may
 * send strings).
 * @param {Record<string, unknown>} raw config returned by the SDK
 */
export function normalizeConfig(raw = {}) {
  const poll = Number(raw.poll_frequency ?? DEFAULT_CONFIG.poll_frequency);
  return {
    provider: raw.provider === 'petcube' ? 'petcube' : 'furbo',
    email: String(raw.email ?? '').trim(),
    password: String(raw.password ?? ''),
    api_base_url: String(raw.api_base_url ?? '')
      .trim()
      .replace(/\/+$/, ''),
    poll_frequency: Number.isFinite(poll) ? Math.min(3600, Math.max(60, poll)) : 300,
  };
}

/** True when the cloud account is filled in. */
export function isConfigured(config) {
  return Boolean(config.email && config.password && /^https:\/\//.test(config.api_base_url));
}
