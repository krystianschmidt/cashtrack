import { Texts } from './en';

export const de: Texts = {
  dates: {
    weekday: 'EEEE, d. MMMM',
    day: 'd. MMMM',
  },

  actions: {
    apply: 'Anwenden',
    back: 'Zurück',
    cancel: 'Abbrechen',
    close: 'Schließen',
    copy: 'Kopieren',
    edit: 'Bearbeiten',
    no: 'Nein',
    ok: 'OK',
    remove: 'Löschen',
    reset: 'Zurücksetzen',
    save: 'Speichern',
    tryAgain: 'Erneut versuchen',
    yes: 'Ja',
  },

  errors: {
    signedOut: 'Bitte melde dich neu an.',
    noAnswer: 'Der Server antwortet nicht richtig. Bitte versuche es später noch einmal.',
    notLoaded: 'Deine Daten konnten nicht geladen werden.',
  },

  amount: {
    placeholder: '0,00',
    invalid: 'Gib einen Betrag wie 12,50 ein',
  },

  signIn: {
    waiting: 'Warte auf den Server ...',
    welcome: 'Willkommen!',
    noAccount: 'Noch kein Konto?',
    registerWithInvitation: 'Mit einer Einladung registrieren',
    hasAccount: 'Du hast schon ein Konto?',
    logIn: 'Anmelden',
    register: 'Registrieren',
    invitationCode: 'Einladungscode',
    name: 'Name',
    username: 'Benutzername',
    usernameHint: 'Buchstaben und Ziffern, dazwischen auch . _ -',
    password: 'Passwort',
    passwordHint: 'Mindestens 12 Zeichen, zum Beispiel ein paar zufällige Wörter',
  },

  secondStep: {
    title: 'Zweiter Schritt',
    setup: 'Zweiten Faktor einrichten',
    setupHint:
      'Zum Anmelden brauchst du dein Passwort und einen Code aus einer Authenticator-App. Scanne diesen QR-Code mit der App:',
    qrCode: 'QR-Code',
    appOnThisDevice: 'Ist die App auf diesem Gerät?',
    openApp: 'Öffne sie',
    orEnterKey: 'oder gib diesen Schlüssel ein:',
    code: '6-stelliger Code aus der App',
    enterCode: 'Code aus der App eingeben',
    continue: 'Weiter',
    lost: 'Authenticator-App verloren?',
    lostHint: 'Mit deinem Wiederherstellungscode kannst du eine neue einrichten. Alle anderen Geräte werden abgemeldet.',
    recoveryCode: 'Wiederherstellungscode',
    yourRecoveryCode: 'Dein Wiederherstellungscode',
    recoveryCodeHint:
      'Damit kommst du wieder hinein, falls du deine Authenticator-App verlierst. Du siehst ihn nur jetzt, bewahre ihn also gut auf.',
    saved: 'Ich habe ihn gesichert',
  },

  tabs: {
    home: 'Start',
    transactions: 'Buchungen',
    budget: 'Budget',
    profile: 'Profil',
  },

  month: {
    title: 'Monat',
    previous: 'Voriger Monat',
    next: 'Nächster Monat',
  },

  transactions: {
    balance: 'Saldo',
    income: 'Einnahmen',
    expenses: 'Ausgaben',
    today: 'Heute',
    yesterday: 'Gestern',
    none: 'Keine Buchungen in diesem Monat.',
    noMatch: 'Keine Buchung passt zum Filter.',
  },

  transaction: {
    title: 'Buchung',
    add: 'Buchung hinzufügen',
    addExpense: 'Ausgabe hinzufügen',
    addIncome: 'Einnahme hinzufügen',
    expense: 'Ausgabe',
    income: 'Einnahme',
    amount: 'Wie viel?',
    type: 'Art',
    category: 'Kategorie',
    selectCategory: 'Kategorie wählen',
    noCategories: 'Es gibt noch keine Kategorien. Du kannst sie in deinem Profil anlegen.',
    date: 'Datum',
    description: 'Beschreibung',
    reallyRemove: 'Diese Buchung löschen?',
  },

  filter: {
    open: 'Filter',
    title: 'Buchungen filtern',
    filterBy: 'Filtern nach',
    all: 'Alle',
    income: 'Einnahmen',
    expense: 'Ausgaben',
    sortBy: 'Sortieren nach',
    highest: 'Höchste',
    lowest: 'Niedrigste',
    newest: 'Neueste',
    oldest: 'Älteste',
    category: 'Kategorie',
  },

  report: {
    open: 'Zum Finanzbericht',
    title: month => `Bericht für ${month}`,
    spent: amount => `Du hast ${amount} ausgegeben`,
    spentMost: (category, amount) => `Am meisten für ${category}: ${amount}`,
    earned: amount => `Du hast ${amount} eingenommen`,
    earnedMost: (category, amount) => `Am meisten durch ${category}: ${amount}`,
    overBudget: category => `${category}: Budget überschritten`,
  },

  budget: {
    none: 'Es gibt noch keine Budgets.',
    set: 'Budget festlegen',
    amount: 'Geplante Ausgaben pro Monat in €',
    used: (expenses, budget) => `${expenses} von ${budget}`,
    remove: 'Budget löschen',
  },

  profile: {
    categories: 'Kategorien',
    settings: 'Einstellungen',
    export: 'Buchungen exportieren',
    invite: 'Jemanden einladen',
    logOut: 'Abmelden',
    reallyLogOut: 'Abmelden?',
  },

  settings: {
    language: 'Sprache',
    browserLanguage: 'Wie im Browser',
    theme: 'Design',
    deviceTheme: 'Wie auf dem Gerät',
    light: 'Hell',
    dark: 'Dunkel',
  },

  security: {
    title: 'Sicherheit',
    changePassword: 'Passwort ändern',
    changePasswordHint: 'Alle anderen Geräte werden dabei abgemeldet.',
    currentPassword: 'Aktuelles Passwort',
    newPassword: 'Neues Passwort',
    passwordChanged: 'Dein neues Passwort ist gespeichert.',
    newRecoveryCode: 'Neuer Wiederherstellungscode',
    newRecoveryCodeHint: 'Dein bisheriger Code gilt dann nicht mehr.',
    logOutOthers: 'Andere Geräte abmelden',
    reallyLogOutOthers: 'Alle anderen Geräte abmelden?',
    othersLoggedOut: 'Alle anderen Geräte sind abgemeldet.',
  },

  invitation: {
    title: 'Einladung',
    hint: date => `Mit diesem Link kann eine Person bis zum ${date} ein Konto anlegen.`,
    link: 'Link',
  },

  categories: {
    none: 'Es gibt noch keine Kategorien.',
    create: 'Kategorie anlegen',
    new: 'Neue Kategorie',
    edit: 'Kategorie bearbeiten',
    name: 'Name',
    icon: 'Symbol',
    color: 'Farbe',
    more: 'Mehr...',
  },
};
