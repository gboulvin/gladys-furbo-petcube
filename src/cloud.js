// -----------------------------------------------------------------------------
// Cloud client.
//
// Neither Furbo (Tomofun) nor Petcube publishes an official public API. This
// client speaks a small REST contract against the base URL the user configures
// (`api_base_url`, HTTPS only), so the endpoints are NOT hard-coded guesses:
//
//   POST {base}/login                 {email, password, provider} -> {token}
//   GET  {base}/cameras               -> {cameras: [{id, name, online, motion,
//                                          barking, can_treat}]}
//   GET  {base}/cameras/{id}/snapshot -> a JPEG image
//   POST {base}/cameras/{id}/treat    -> 2xx once the treat is thrown
//
// Adapt the paths in ENDPOINTS if your cloud gateway differs. Credentials are
// never logged.
// -----------------------------------------------------------------------------

const ENDPOINTS = {
  login: () => '/login',
  cameras: () => '/cameras',
  snapshot: (id) => `/cameras/${encodeURIComponent(id)}/snapshot`,
  treat: (id) => `/cameras/${encodeURIComponent(id)}/treat`,
};

const REQUEST_TIMEOUT_MS = 10_000;

export class CloudError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'CloudError';
    this.status = status;
  }
}

/**
 * @param {{ provider: string, email: string, password: string, api_base_url: string }} config
 * @param {typeof fetch} [fetchImpl] injectable, tests never touch the network
 */
export function createCloudClient(config, fetchImpl = fetch) {
  let token = null;

  async function send(path, { method = 'GET', body, auth = true } = {}) {
    const headers = { Accept: 'application/json' };
    if (body) headers['Content-Type'] = 'application/json';
    if (auth && token) headers.Authorization = `Bearer ${token}`;
    const response = await fetchImpl(`${config.api_base_url}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    if (!response.ok) {
      throw new CloudError(
        `Cloud answered HTTP ${response.status} on ${method} ${path}`,
        response.status,
      );
    }
    return response;
  }

  async function login() {
    const response = await send(ENDPOINTS.login(), {
      method: 'POST',
      auth: false,
      body: { email: config.email, password: config.password, provider: config.provider },
    });
    const data = await response.json();
    if (!data?.token) throw new CloudError('Login answer carries no token');
    token = data.token;
  }

  // Log in lazily, and once more when the token expired (401).
  async function authed(path, options) {
    if (!token) await login();
    try {
      return await send(path, options);
    } catch (err) {
      if (!(err instanceof CloudError) || err.status !== 401) throw err;
      token = null;
      await login();
      return send(path, options);
    }
  }

  return {
    login,
    async listCameras() {
      const data = await (await authed(ENDPOINTS.cameras())).json();
      return (data?.cameras ?? [])
        .filter((cam) => cam && cam.id !== undefined && cam.id !== null)
        .map((cam) => ({
          id: String(cam.id),
          name: String(cam.name ?? `Camera ${cam.id}`),
          online: cam.online !== false,
          motion: cam.motion === true,
          barking: cam.barking === true,
          can_treat: cam.can_treat === true,
        }));
    },
    async getSnapshot(id) {
      const response = await authed(ENDPOINTS.snapshot(id));
      return Buffer.from(await response.arrayBuffer());
    },
    async giveTreat(id) {
      await authed(ENDPOINTS.treat(id), { method: 'POST' });
    },
  };
}
