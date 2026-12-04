# Furbo / Petcube

Pet cameras (Furbo and Petcube): snapshots, motion, barks and treats, from the cloud.

_Intégration Furbo / Petcube pour Gladys Assistant._

An external integration for [Gladys Assistant](https://gladysassistant.com), built with the official SDK [`@gladysassistant/integration-sdk`](https://github.com/GladysAssistant/integration-sdk-js) (`^0.16.1`), from the [official JavaScript template](https://github.com/GladysAssistant/integration-template-js).

> Status: in development. Follow the progress in the [issues](https://github.com/gboulvin/gladys-furbo-petcube/issues).

## Install

From Gladys: **Integrations** → external integrations store → **Furbo / Petcube** → **Install**.

User documentation: [English](docs/en.md) · [Français](docs/fr.md) · [Deutsch](docs/de.md) · [Español](docs/es.md).

## Develop

```bash
npm install
npm test
npm run lint
npm run format:check
```

Edit in the browser: https://github.dev/gboulvin/gladys-furbo-petcube · Open in a codespace: https://codespaces.new/gboulvin/gladys-furbo-petcube

The Docker image is published by the **Release** workflow as `ghcr.io/gboulvin/gladys-furbo-petcube:1.0.0`. SDK reference: [SDK README](https://github.com/GladysAssistant/integration-sdk-js#readme). Manifest and release process: [template README](https://github.com/GladysAssistant/integration-template-js#readme).

## License

[Apache-2.0](https://www.apache.org/licenses/LICENSE-2.0)
