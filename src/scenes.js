// Scene actions, keyed like the manifest `scene_actions`. Scene TRIGGERS are
// fired by the monitor (src/monitor.js) when the cloud reports a transition.

import { createLogger } from '@gladysassistant/integration-sdk';

const logger = createLogger({ name: 'scenes' });

export const SCENE_ACTIONS = {
  async give_treat(gladys, { fields, monitor }) {
    logger.info(`Scene action give_treat <- ${fields.device}`);
    return { dispensed: await monitor.giveTreat(fields.device) };
  },

  async refresh_cameras(gladys, { monitor }) {
    logger.info('Scene action refresh_cameras');
    return { cameras: await monitor.refresh() };
  },
};
