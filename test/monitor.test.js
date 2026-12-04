import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { createMonitor } from '../src/monitor.js';
import { normalizeConfig } from '../src/config.js';
import { CAMERA, setup } from './helpers.js';

test('nothing is discovered while the account is not configured', async () => {
  const monitor = createMonitor(createFakeGladys());
  monitor.configure(normalizeConfig());
  assert.deepEqual(await monitor.discover(), []);
  await assert.rejects(() => monitor.refresh());
});

test('Gladys accepts the discovery payload, every feature has its columns', async () => {
  const { gladys, monitor } = setup();
  const devices = await monitor.discover();
  await gladys.publishDiscoveredDevices(devices);
  assert.equal(gladys.fake.discoveredDevices.length, 1);
  const [device] = devices;
  assert.equal(device.external_id, gladys.externalIds('camera', 'f1').device);
  assert.equal(device.features.length, 3);
  for (const f of device.features) {
    for (const key of ['name', 'min', 'max', 'read_only', 'has_feedback']) {
      assert.notEqual(f[key], undefined, `${f.external_id} lacks ${key}`);
    }
    assert.ok(f.min <= f.max);
  }
});

test('a camera without dispenser has no treat feature', async () => {
  const { monitor } = setup([{ ...CAMERA, can_treat: false }]);
  const [device] = await monitor.discover();
  assert.equal(device.features.length, 2);
});

test('refresh publishes the motion state and a snapshot', async () => {
  const { gladys, monitor } = setup();
  assert.equal(await monitor.refresh(), 1);
  const state = gladys.fake.states.at(-1);
  assert.equal(state.state, 0);
  assert.ok(gladys.fake.cameraImages.length >= 1);
});

test('triggers fire on transitions only', async () => {
  const { gladys, cloud, monitor } = setup();
  await monitor.refresh(); // first sight: nothing fires
  cloud.state.cameras = [{ ...CAMERA, motion: true, barking: true }];
  await monitor.refresh();
  cloud.state.cameras = [{ ...CAMERA, motion: true, barking: true }];
  await monitor.refresh(); // unchanged: nothing more
  cloud.state.cameras = [{ ...CAMERA, online: false }];
  await monitor.refresh();
  const keys = gladys.fake.sceneEvents.map((e) => e.key);
  assert.deepEqual(keys, ['motion_detected', 'bark_detected', 'camera_offline']);
  assert.equal(gladys.fake.sceneEvents[0].data.camera, 'Living room');
  assert.equal(gladys.fake.sceneEvents[0].data.device, gladys.externalIds('camera', 'f1').device);
});

test('an expired token triggers one new login', async () => {
  const { cloud, monitor } = setup();
  await monitor.refresh();
  cloud.state.expireToken = true;
  await monitor.refresh();
  assert.equal(cloud.state.calls.filter((c) => c === 'POST /login').length, 2);
});

test('getImage and giveTreat reach the cloud', async () => {
  const { gladys, cloud, monitor } = setup();
  await monitor.discover();
  const id = gladys.externalIds('camera', 'f1').device;
  assert.match(await monitor.getImage({ external_id: id }), /^image\/jpg;base64,/);
  assert.equal(await monitor.giveTreat(id), true);
  assert.ok(cloud.state.calls.includes('POST /cameras/f1/treat'));
  assert.equal(await monitor.giveTreat('unknown'), false);
  await assert.rejects(() => monitor.getImage({ external_id: 'unknown' }));
});

test('start polls at the configured interval and stop clears it', async (t) => {
  t.mock.timers.enable({ apis: ['setInterval'] });
  const { cloud, monitor } = setup();
  const stop = monitor.start();
  t.mock.timers.tick(300_000);
  await new Promise((resolve) => setImmediate(resolve));
  assert.ok(cloud.state.calls.includes('GET /cameras'));
  stop();
});
