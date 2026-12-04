// Entry point: wires the SDK to the camera monitor (src/monitor.js). Handlers
// are registered BEFORE connect(). The SDK reads GLADYS_HOST_API_URL,
// GLADYS_INTEGRATION_TOKEN and GLADYS_INTEGRATION_SELECTOR by itself.

import { GladysIntegration, logger } from '@gladysassistant/integration-sdk';
import { normalizeConfig } from './src/config.js';
import { createMonitor } from './src/monitor.js';
import { SCENE_ACTIONS } from './src/scenes.js';
import { WIDGETS, refreshWidgets } from './src/widgets.js';

const gladys = new GladysIntegration();
const monitor = createMonitor(gladys);

monitor.configure(normalizeConfig());

const NOT_CONFIGURED = {
  en: 'Fill in the account and the API address first.',
  fr: "Renseignez d'abord le compte et l'adresse de l'API.",
  de: 'Tragen Sie zuerst das Konto und die API-Adresse ein.',
  es: 'Rellene primero la cuenta y la dirección de la API.',
};

async function publishDevices() {
  await gladys.publishDiscoveredDevices(await monitor.discover());
}

gladys.onScanRequest(async () => {
  logger.info('onScanRequest -> publishing discovered cameras');
  await publishDevices();
});

// The only controllable feature is the treat button.
gladys.onSetValue(async (device, feature) => {
  logger.info(`onSetValue <- ${feature.external_id}`);
  if (!(await monitor.giveTreat(device.external_id))) {
    throw new Error(`No treat dispenser on ${device.external_id}`);
  }
});

gladys.onGetImage((device) => monitor.getImage(device));

gladys.onAction('test_connection', async () => {
  if (!monitor.isConfigured()) return NOT_CONFIGURED;
  try {
    const count = await monitor.refresh();
    return {
      en: `Connected: ${count} camera(s) found.`,
      fr: `Connecté : ${count} caméra(s) trouvée(s).`,
      de: `Verbunden: ${count} Kamera(s) gefunden.`,
      es: `Conectado: ${count} cámara(s) encontrada(s).`,
    };
  } catch (err) {
    return {
      en: `Connection failed: ${err.message}`,
      fr: `Échec de la connexion : ${err.message}`,
      de: `Verbindung fehlgeschlagen: ${err.message}`,
      es: `Error de conexión: ${err.message}`,
    };
  }
});

for (const [actionKey, handler] of Object.entries(SCENE_ACTIONS)) {
  gladys.onSceneAction(actionKey, (fields) => handler(gladys, { fields, monitor }));
}

for (const [widgetKey, widget] of Object.entries(WIDGETS)) {
  gladys.onWidgetGet(widgetKey, (request) => widget.get(gladys, { ...request, monitor }));
  gladys.onWidgetAction(widgetKey, (actionKey, params, { settings }) =>
    widget.action(gladys, { actionKey, params, settings, monitor }),
  );
}

// (Re)start everything from a configuration.
async function applyConfig(raw) {
  monitor.configure(normalizeConfig(raw));
  if (!monitor.isConfigured()) {
    await gladys.setConnectionStatus(false, NOT_CONFIGURED);
    return;
  }
  try {
    await publishDevices();
    await monitor.refresh();
    monitor.start();
    await gladys.setConnectionStatus(true);
  } catch (err) {
    logger.error(`Cloud initialization failed: ${err.message}`);
    // The loop still retries at the poll interval.
    monitor.start();
    await gladys
      .setConnectionStatus(false, {
        en: 'Cloud unreachable or login refused, check the account and the logs.',
        fr: 'Cloud injoignable ou connexion refusée, vérifiez le compte et les logs.',
        de: 'Cloud nicht erreichbar oder Anmeldung abgelehnt, Konto und Logs prüfen.',
        es: 'Nube inaccesible o inicio de sesión rechazado, revise la cuenta y los logs.',
      })
      .catch(() => {});
  }
  refreshWidgets(gladys);
}

gladys.onConfigUpdated((newConfig) => applyConfig(newConfig));

gladys.on('connected', async () => {
  try {
    await applyConfig(await gladys.getConfig());
  } catch (err) {
    logger.error('Post-connection initialization failed', err);
  }
});

gladys.on('disconnected', () => monitor.stop());

gladys.handleShutdown((signal) => {
  logger.info(`Received ${signal} -> graceful shutdown`);
  monitor.stop();
});

logger.info('Starting the Furbo / Petcube integration...');
gladys.connect().catch((err) => {
  logger.error('Initial connection failed', err);
  process.exit(1);
});
