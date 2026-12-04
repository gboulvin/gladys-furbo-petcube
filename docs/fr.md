# Furbo / Petcube

Caméras pour animaux (Furbo et Petcube) dans Gladys : images, mouvements, aboiements et friandises.

## Installation

Dans Gladys, ouvrez **Intégrations**, puis le store des intégrations externes. Cherchez **Furbo / Petcube** et cliquez sur **Installer**. Attendez le démarrage du conteneur.

## Configuration

Ouvrez l'onglet **Configuration** et renseignez la marque, l'e-mail et le mot de passe de votre compte Furbo ou Petcube, ainsi que l'adresse HTTPS de la passerelle cloud. Furbo et Petcube ne publient **aucune API publique officielle** : l'intégration parle un petit contrat REST (`/login`, `/cameras`, `/cameras/{id}/snapshot`, `/cameras/{id}/treat`) à l'adresse indiquée. L'intégration est cloud uniquement ; elle fonctionne dans tous les pays. **Tester la connexion** vérifie le compte.

## Appareils

Chaque caméra apparaît dans l'onglet Découverte avec une image, un détecteur de mouvement et, si elle a un distributeur, un bouton friandise. Le cloud est lu à chaque intervalle de rafraîchissement (5 minutes par défaut, 1 minute minimum).

## Scènes et tableaux de bord

**Déclencheurs** : mouvement détecté, aboiement détecté, caméra hors ligne (filtrables par caméra). **Actions** : donner une friandise, rafraîchir les caméras. **Widget** : _Caméras pour animaux_ montre l'état en ligne et le mouvement de chaque caméra, avec un bouton de rafraîchissement.

## Aide

Une question ou un problème ? Demandez sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez un ticket sur le [dépôt GitHub](https://github.com/gboulvin/gladys-furbo-petcube/issues).
