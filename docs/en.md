# Furbo / Petcube

Pet cameras (Furbo and Petcube) in Gladys: snapshots, motion, barks and treats.

## Installation

In Gladys, open **Integrations**, then the external integrations store. Search for **Furbo / Petcube** and click **Install**. Wait for the container to start.

## Configuration

Open the **Configuration** tab and fill in the brand, the e-mail and password of your Furbo or Petcube app account, and the HTTPS address of the cloud gateway. Furbo and Petcube publish **no official public API**: the integration speaks a small REST contract (`/login`, `/cameras`, `/cameras/{id}/snapshot`, `/cameras/{id}/treat`) against the address you give. The integration is cloud-only; it works in every country. Use **Test the connection** to check the account.

## Devices

Each camera shows up in the Discovery tab with an image, a motion sensor and, when it has a dispenser, a treat button. Cloud data is read every refresh interval (5 minutes by default, 1 minute minimum).

## Scenes and dashboards

**Triggers**: motion detected, bark detected, camera offline (filter by camera). **Actions**: give a treat, refresh the cameras. **Widget**: _Pet cameras_ shows the online state and motion of each camera, with a refresh button.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-furbo-petcube/issues).
