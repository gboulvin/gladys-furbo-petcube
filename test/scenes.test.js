import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { PETS_STATUS_WIDGET, WIDGETS, refreshWidgets } from '../src/widgets.js';
import { setup } from './helpers.js';

const manifest = JSON.parse(
  await readFile(new URL('../gladys-assistant-integration.json', import.meta.url), 'utf8'),
);
const outputsOf = (key) =>
  manifest.scene_actions.find((a) => a.key === key).outputs.map((o) => o.key);

test('give_treat returns its declared output', async () => {
  const { gladys, monitor } = setup();
  await monitor.discover();
  const fields = { device: gladys.externalIds('camera', 'f1').device };
  const out = await SCENE_ACTIONS.give_treat(gladys, { fields, monitor });
  assert.deepEqual(out, { dispensed: true });
  assert.deepEqual(Object.keys(out), outputsOf('give_treat'));
  const none = await SCENE_ACTIONS.give_treat(gladys, { fields: { device: 'x' }, monitor });
  assert.deepEqual(none, { dispensed: false });
});

test('refresh_cameras returns the camera count', async () => {
  const { gladys, monitor } = setup();
  const out = await SCENE_ACTIONS.refresh_cameras(gladys, { fields: {}, monitor });
  assert.deepEqual(out, { cameras: 1 });
  assert.deepEqual(Object.keys(out), outputsOf('refresh_cameras'));
});

test('the widget content is valid, with cameras and without', async () => {
  const { gladys, monitor } = setup();
  const widget = WIDGETS[PETS_STATUS_WIDGET];
  assert.deepEqual(validateWidgetContent(await widget.get(gladys, { monitor })), []);
  await monitor.refresh();
  const content = await widget.get(gladys, { monitor });
  assert.deepEqual(validateWidgetContent(content), []);
  assert.equal(content.components[0].items[0].label, 'Living room');
});

test('the widget refresh button refreshes the cameras', async () => {
  const { gladys, cloud, monitor } = setup();
  const toast = await WIDGETS[PETS_STATUS_WIDGET].action(gladys, { actionKey: 'refresh', monitor });
  assert.ok(toast.en.length <= 200);
  assert.ok(cloud.state.calls.includes('GET /cameras'));
  await assert.rejects(() =>
    WIDGETS[PETS_STATUS_WIDGET].action(gladys, { actionKey: 'x', monitor }),
  );
  refreshWidgets(gladys);
});
