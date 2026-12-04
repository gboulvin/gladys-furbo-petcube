// Dashboard widget: one status row per camera, plus a refresh button.

import { createLogger, WIDGET_COLORS } from '@gladysassistant/integration-sdk';

const logger = createLogger({ name: 'widgets' });

export const PETS_STATUS_WIDGET = 'pets_status';
const ACTIONS = { REFRESH: 'refresh' };

const T = {
  online: { en: 'Online', fr: 'En ligne', de: 'Online', es: 'En línea' },
  offline: { en: 'Offline', fr: 'Hors ligne', de: 'Offline', es: 'Sin conexión' },
  motion: { en: 'Motion', fr: 'Mouvement', de: 'Bewegung', es: 'Movimiento' },
  noCamera: {
    en: 'No camera found',
    fr: 'Aucune caméra trouvée',
    de: 'Keine Kamera gefunden',
    es: 'Ninguna cámara encontrada',
  },
  notConfigured: {
    en: 'Account not configured',
    fr: 'Compte non configuré',
    de: 'Konto nicht konfiguriert',
    es: 'Cuenta sin configurar',
  },
  refresh: { en: 'Refresh', fr: 'Rafraîchir', de: 'Aktualisieren', es: 'Actualizar' },
  refreshed: {
    en: 'Cameras refreshed.',
    fr: 'Caméras rafraîchies.',
    de: 'Kameras aktualisiert.',
    es: 'Cámaras actualizadas.',
  },
};

function cameraRow(camera) {
  if (!camera.online) return { value: T.offline, color: WIDGET_COLORS.DANGER, icon: 'video-off' };
  if (camera.motion) return { value: T.motion, color: WIDGET_COLORS.WARNING, icon: 'video' };
  return { value: T.online, color: WIDGET_COLORS.SUCCESS, icon: 'video' };
}

export const WIDGETS = {
  [PETS_STATUS_WIDGET]: {
    async get(gladys, { monitor }) {
      logger.debug(`onWidgetGet <- ${PETS_STATUS_WIDGET}`);
      const items = monitor.cameras.map((camera) => ({ label: camera.name, ...cameraRow(camera) }));
      if (items.length === 0) {
        items.push({
          label: monitor.isConfigured() ? T.noCamera : T.notConfigured,
          value: '-',
          color: WIDGET_COLORS.NEUTRAL,
          icon: 'video-off',
        });
      }
      return {
        ttl_seconds: 300,
        components: [
          { type: 'status', items },
          {
            type: 'button',
            label: T.refresh,
            icon: 'refresh-cw',
            style: 'secondary',
            action: { key: ACTIONS.REFRESH, params: {} },
          },
        ],
      };
    },

    async action(gladys, { actionKey, monitor }) {
      if (actionKey !== ACTIONS.REFRESH) throw new Error(`Unknown widget action: ${actionKey}`);
      await monitor.refresh();
      return T.refreshed;
    },
  },
};

/** Ask the core to re-pull every widget now instead of waiting for the TTL. */
export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) gladys.requestWidgetRefresh(key);
}
