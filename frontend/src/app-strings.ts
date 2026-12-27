import type { UiLanguage } from "./i18n";

/**
 * Texts shown before the panel is loaded. They are apart from `i18n.ts` so that
 * the sign-in page does not download the whole catalogue.
 */
const EN = {
  loading: "Loading LockLearn…",
  signInTitle: "Welcome to LockLearn",
  signInBody:
    "LockLearn uses your Home Assistant account. You will enter your password on the Home Assistant page, never here.",
  stay: "Stay signed in on this device",
  stayHelp: "Only on a personal device. Otherwise you sign in again each time you open the app.",
  signIn: "Sign in with Home Assistant",
  refused: "The sign-in did not succeed. Please try again.",
  blocked: "This browser blocks site storage, which the sign-in needs.",
  signedOut: "You are signed out.",
  notRevoked:
    "This device is signed out, but Home Assistant did not confirm. To be sure, remove this session from the Security tab of your Home Assistant profile.",
  unreachableTitle: "Home Assistant does not answer",
  unreachableBody: "Check your network connection, or wait if Home Assistant is restarting.",
  retry: "Try again",
};

export type AppString = keyof typeof EN;

export const APP_STRINGS: Record<UiLanguage, Record<AppString, string>> = {
  en: EN,
  fr: {
    loading: "Chargement de LockLearn…",
    signInTitle: "Bienvenue dans LockLearn",
    signInBody:
      "LockLearn utilise votre compte Home Assistant. Vous saisirez votre mot de passe sur la page de Home Assistant, jamais ici.",
    stay: "Rester connecté sur cet appareil",
    stayHelp:
      "Seulement sur un appareil personnel. Sinon, vous vous reconnecterez à chaque ouverture.",
    signIn: "Se connecter avec Home Assistant",
    refused: "La connexion n’a pas abouti. Veuillez réessayer.",
    blocked: "Ce navigateur bloque le stockage du site, nécessaire à la connexion.",
    signedOut: "Vous êtes déconnecté.",
    notRevoked:
      "Cet appareil est déconnecté, mais Home Assistant n’a pas confirmé. Par sécurité, supprimez cette session dans l’onglet Sécurité de votre profil Home Assistant.",
    unreachableTitle: "Home Assistant ne répond pas",
    unreachableBody:
      "Vérifiez votre connexion réseau, ou patientez si Home Assistant redémarre.",
    retry: "Réessayer",
  },
};
