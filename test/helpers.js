import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { createMonitor } from '../src/monitor.js';
import { normalizeConfig } from '../src/config.js';

export const config = normalizeConfig({
  email: 'a@b.c',
  password: 'secret',
  api_base_url: 'https://cloud.test/api',
});

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

/** A fake cloud: `state.cameras` is what /cameras answers; calls are recorded. */
export function createFakeCloud(cameras) {
  const state = { cameras, calls: [], expireToken: false };
  const fetchImpl = async (url, { method = 'GET', headers = {} } = {}) => {
    const path = new URL(url).pathname.replace('/api', '');
    state.calls.push(`${method} ${path}`);
    if (path === '/login') return json({ token: 't1' });
    if (state.expireToken && headers.Authorization === 'Bearer t1') {
      state.expireToken = false;
      return json({}, 401);
    }
    if (path === '/cameras') return json({ cameras: state.cameras });
    if (path.endsWith('/snapshot')) return new Response(Buffer.from([0xff, 0xd8, 0xff]));
    if (path.endsWith('/treat')) return json({});
    return json({}, 404);
  };
  return { state, fetchImpl };
}

export const CAMERA = {
  id: 'f1',
  name: 'Living room',
  online: true,
  motion: false,
  barking: false,
  can_treat: true,
};

export function setup(cameras = [CAMERA]) {
  const gladys = createFakeGladys();
  const cloud = createFakeCloud(cameras);
  const monitor = createMonitor(gladys, { fetchImpl: cloud.fetchImpl });
  monitor.configure(config);
  return { gladys, cloud, monitor };
}
