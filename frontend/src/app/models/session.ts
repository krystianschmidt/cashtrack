export type Step = 'PASSWORD' | 'TOTP_SETUP' | 'TOTP' | 'DONE';

/** How far the user has got with signing in. */
export interface Session {
  step: Step;
  /** The key for the authenticator app, to type in and as the content of a QR code. Only in the step TOTP_SETUP. */
  setup?: { key: string; uri: string };
  /** Only in the step DONE. */
  user?: { username: string; name: string; admin: boolean };
  /** Only once, right after the setup. */
  recoveryCode?: string;
}

export interface Registration {
  invitation: string;
  username: string;
  name: string;
  password: string;
}

export interface Invitation {
  code: string;
  expiresAt: string;
}
