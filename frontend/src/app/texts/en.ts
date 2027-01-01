/** All texts of the app. A translation has the same structure, so it does not compile if one is missing. */
export const en = {
  dates: {
    weekday: 'EEEE, MMMM d',
    day: 'MMMM d',
  },

  actions: {
    apply: 'Apply',
    back: 'Back',
    cancel: 'Cancel',
    close: 'Close',
    copy: 'Copy',
    edit: 'Edit',
    no: 'No',
    ok: 'OK',
    remove: 'Remove',
    reset: 'Reset',
    save: 'Save',
    tryAgain: 'Try again',
    yes: 'Yes',
  },

  errors: {
    signedOut: 'Please log in again.',
    noAnswer: 'The server does not answer properly. Please try again later.',
    notLoaded: 'Your data could not be loaded.',
  },

  amount: {
    placeholder: '0.00',
    invalid: 'Enter an amount such as 12.50',
  },

  signIn: {
    waiting: 'Waiting for the server ...',
    welcome: 'Welcome!',
    noAccount: 'No account yet?',
    registerWithInvitation: 'Register with an invitation',
    hasAccount: 'Already have an account?',
    logIn: 'Log in',
    register: 'Register',
    invitationCode: 'Invitation code',
    name: 'Name',
    username: 'Username',
    usernameHint: 'Letters and digits, with . _ - in between',
    password: 'Password',
    passwordHint: 'At least 12 characters, for example a few random words',
  },

  secondStep: {
    title: 'Second step',
    setup: 'Set up your second factor',
    setupHint: 'To log in, you need your password and a code from an authenticator app. Scan this QR code with the app:',
    qrCode: 'QR code',
    appOnThisDevice: 'Is the app on this device?',
    openApp: 'Open it',
    orEnterKey: 'or enter this key:',
    code: '6-digit code of the app',
    enterCode: 'Enter a code of the app',
    continue: 'Continue',
    lost: 'Lost your authenticator app?',
    lostHint: 'Your recovery code lets you set up a new one. All other devices will be logged out.',
    recoveryCode: 'Recovery code',
    yourRecoveryCode: 'Your recovery code',
    recoveryCodeHint:
      'It lets you in if you ever lose your authenticator app. You can only see it now, so keep it in a safe place.',
    saved: 'I have saved it',
  },

  tabs: {
    home: 'Home',
    transactions: 'Transactions',
    budget: 'Budget',
    profile: 'Profile',
  },

  month: {
    title: 'Month',
    previous: 'Previous month',
    next: 'Next month',
  },

  transactions: {
    balance: 'Balance',
    income: 'Income',
    expenses: 'Expenses',
    today: 'Today',
    yesterday: 'Yesterday',
    none: 'No transactions in this month.',
    noMatch: 'No transaction matches the filter.',
  },

  transaction: {
    title: 'Transaction',
    add: 'Add a transaction',
    addExpense: 'Add an expense',
    addIncome: 'Add an income',
    expense: 'Expense',
    income: 'Income',
    amount: 'How much?',
    type: 'Type',
    category: 'Category',
    selectCategory: 'Select a category',
    noCategories: 'There are no categories yet. You can create them in your profile.',
    date: 'Date',
    description: 'Description',
    reallyRemove: 'Remove this transaction?',
  },

  filter: {
    open: 'Filter',
    title: 'Filter transactions',
    filterBy: 'Filter by',
    all: 'All',
    income: 'Income',
    expense: 'Expense',
    sortBy: 'Sort by',
    highest: 'Highest',
    lowest: 'Lowest',
    newest: 'Newest',
    oldest: 'Oldest',
    category: 'Category',
  },

  report: {
    open: 'See your financial report',
    title: (month: string) => `Report for ${month}`,
    spent: (amount: string) => `You spent ${amount}`,
    spentMost: (category: string, amount: string) => `The most for ${category}: ${amount}`,
    earned: (amount: string) => `You earned ${amount}`,
    earnedMost: (category: string, amount: string) => `The most from ${category}: ${amount}`,
    overBudget: (category: string) => `${category} is over budget`,
  },

  budget: {
    none: 'There are no budgets yet.',
    set: 'Set a budget',
    amount: 'Planned expenses per month in €',
    used: (expenses: string, budget: string) => `${expenses} of ${budget}`,
    remove: 'Remove the budget',
  },

  profile: {
    categories: 'Categories',
    settings: 'Settings',
    export: 'Export transactions',
    invite: 'Invite someone',
    logOut: 'Log out',
    reallyLogOut: 'Log out?',
  },

  settings: {
    language: 'Language',
    browserLanguage: 'As in the browser',
    theme: 'Appearance',
    deviceTheme: 'As on the device',
    light: 'Light',
    dark: 'Dark',
  },

  security: {
    title: 'Security',
    changePassword: 'Change your password',
    changePasswordHint: 'All other devices will be logged out.',
    currentPassword: 'Current password',
    newPassword: 'New password',
    passwordChanged: 'Your new password is saved.',
    newRecoveryCode: 'Get a new recovery code',
    newRecoveryCodeHint: 'Your previous code will not work any more.',
    logOutOthers: 'Log out all other devices',
    reallyLogOutOthers: 'Log out all other devices?',
    othersLoggedOut: 'All other devices are logged out.',
  },

  invitation: {
    title: 'Invitation',
    hint: (date: string) => `One person can create an account with this link until ${date}.`,
    link: 'Link',
  },

  categories: {
    none: 'There are no categories yet.',
    create: 'Create a category',
    new: 'New category',
    edit: 'Edit category',
    name: 'Name',
    icon: 'Icon',
    color: 'Color',
    more: 'More...',
  },
};

export type Texts = typeof en;
