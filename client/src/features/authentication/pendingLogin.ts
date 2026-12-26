const STORAGE_KEY = 'pendingLogin';
const EXPIRY_MS = 10 * 60 * 1000;

export type PendingLogin = {
  email: string;
  loginCodeId: string;
  sentAt: number;
};

export function readPendingLogin(): PendingLogin | null {
  try {
    const pendingLogin: PendingLogin | null = JSON.parse(
      sessionStorage.getItem(STORAGE_KEY) ?? 'null',
    );

    return pendingLogin && Date.now() - pendingLogin.sentAt < EXPIRY_MS
      ? pendingLogin
      : null;
  } catch {
    return null;
  }
}

export function savePendingLogin(pendingLogin: PendingLogin | null) {
  try {
    if (pendingLogin)
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(pendingLogin));
    else sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    return;
  }
}
