// -----------------------------------------------------------------------------
// Camera monitor: the one place that talks to the cloud and to Gladys.
//
// It keeps the last known cameras, publishes states and snapshots at every
// refresh, and fires the scene triggers on the TRANSITIONS only (a camera that
// keeps seeing motion fires once, not at every poll).
// -----------------------------------------------------------------------------

import {
  createLogger,
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
} from '@gladysassistant/integration-sdk';
import { createCloudClient } from './cloud.js';
import { isConfigured } from './config.js';

const logger = createLogger({ name: 'monitor' });

export const DEVICE_TYPE = 'camera';
export const FEATURE = { IMAGE: 'image', MOTION: 'motion', TREAT: 'treat' };
export const TRIGGERS = {
  MOTION: 'motion_detected',
  BARK: 'bark_detected',
  OFFLINE: 'camera_offline',
};
const MAX_IMAGE_BYTES = 150 * 1024;

export function createMonitor(gladys, { fetchImpl } = {}) {
  let config = null;
  let client = null;
  let cameras = [];
  let previous = new Map();
  let timer = null;
  let lastError = null;

  const ids = (camera) => gladys.externalIds(DEVICE_TYPE, camera.id);

  function buildDevice(camera) {
    const { device, feature } = ids(camera);
    const features = [
      {
        name: 'Image',
        external_id: feature(FEATURE.IMAGE),
        category: DEVICE_FEATURE_CATEGORIES.CAMERA,
        type: DEVICE_FEATURE_TYPES.CAMERA.IMAGE,
        min: 0,
        max: 0,
        read_only: true,
        has_feedback: false,
        keep_history: false,
      },
      {
        name: 'Motion',
        external_id: feature(FEATURE.MOTION),
        category: DEVICE_FEATURE_CATEGORIES.MOTION_SENSOR,
        type: DEVICE_FEATURE_TYPES.SENSOR.BINARY,
        min: 0,
        max: 1,
        read_only: true,
        has_feedback: false,
      },
    ];
    if (camera.can_treat) {
      features.push({
        name: 'Treat',
        external_id: feature(FEATURE.TREAT),
        category: DEVICE_FEATURE_CATEGORIES.BUTTON,
        type: DEVICE_FEATURE_TYPES.BUTTON.CLICK,
        min: 0,
        max: 1,
        read_only: false,
        has_feedback: false,
      });
    }
    return { name: camera.name, external_id: device, features };
  }

  const findCamera = (externalId) => cameras.find((cam) => ids(cam).device === externalId);

  async function publishImage(camera) {
    const jpeg = await client.getSnapshot(camera.id);
    if (jpeg.length > MAX_IMAGE_BYTES) {
      logger.warn(`Snapshot of ${camera.id} is over 150 KB, skipped`);
      return;
    }
    await gladys.publishCameraImage(
      ids(camera).device,
      `image/jpg;base64,${jpeg.toString('base64')}`,
    );
  }

  async function fireTransitions(camera) {
    const before = previous.get(camera.id);
    if (!before) return; // first sight: no transition to report
    const data = { device: ids(camera).device, camera: camera.name };
    if (camera.motion && !before.motion) await gladys.publishSceneEvent(TRIGGERS.MOTION, data);
    if (camera.barking && !before.barking) await gladys.publishSceneEvent(TRIGGERS.BARK, data);
    if (!camera.online && before.online) await gladys.publishSceneEvent(TRIGGERS.OFFLINE, data);
  }

  const monitor = {
    configure(newConfig) {
      config = newConfig;
      client = isConfigured(config) ? createCloudClient(config, fetchImpl) : null;
      cameras = [];
      previous = new Map();
    },

    get cameras() {
      return cameras;
    },
    get lastError() {
      return lastError;
    },
    isConfigured: () => client !== null,

    /** Devices to publish (empty while the account is not configured). */
    async discover() {
      if (!client) return [];
      cameras = await client.listCameras();
      return cameras.map(buildDevice);
    },

    /** Read the cloud once: states, snapshots, scene triggers. Resolves the camera count. */
    async refresh() {
      if (!client) throw new Error('not configured');
      try {
        const fresh = await client.listCameras();
        for (const camera of fresh) {
          const { feature } = ids(camera);
          await fireTransitions(camera);
          await gladys.publishState(feature(FEATURE.MOTION), camera.motion ? 1 : 0);
          if (camera.online) {
            await publishImage(camera).catch((err) =>
              logger.warn(`Snapshot of ${camera.id} failed: ${err.message}`),
            );
          }
        }
        previous = new Map(fresh.map((cam) => [cam.id, cam]));
        cameras = fresh;
        lastError = null;
        return fresh.length;
      } catch (err) {
        lastError = err;
        throw err;
      }
    },

    /** Fresh image for `onGetImage`. */
    async getImage(device) {
      const camera = findCamera(device.external_id);
      if (!client || !camera) throw new Error(`Unknown camera ${device.external_id}`);
      const jpeg = await client.getSnapshot(camera.id);
      if (jpeg.length > MAX_IMAGE_BYTES) throw new Error('Snapshot is over 150 KB');
      return `image/jpg;base64,${jpeg.toString('base64')}`;
    },

    /** Throw a treat. Resolves false when the camera is unknown or has no dispenser. */
    async giveTreat(externalId) {
      const camera = findCamera(externalId);
      if (!client || !camera?.can_treat) return false;
      await client.giveTreat(camera.id);
      return true;
    },

    /** Start the periodic refresh; returns the cleanup function. */
    start() {
      monitor.stop();
      if (!client) return () => {};
      timer = setInterval(() => {
        monitor.refresh().catch((err) => logger.error(`Refresh failed: ${err.message}`));
      }, config.poll_frequency * 1000);
      return monitor.stop;
    },

    stop() {
      if (timer) clearInterval(timer);
      timer = null;
    },
  };
  return monitor;
}
