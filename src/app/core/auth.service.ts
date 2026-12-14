import { Injectable, signal } from '@angular/core';

/**
 * DEMO ONLY: a fake login with MFA, entirely in the browser. There is no server,
 * so it gives no real protection; it just shows how the flow looks.
 */
export const DEMO_USER = { username: 'demo', password: 'demo123', name: 'Demo Developer' };

@Injectable({ providedIn: 'root' })
export class AuthService {
  user = signal<string | null>(this.read());
  private pendingCode: string | null = null;
  private pendingUntil = 0;

  /** Step 1: check the password. On success a 6-digit code is "sent". */
  checkPassword(username: string, password: string): boolean {
    return username.trim().toLowerCase() === DEMO_USER.username && password === DEMO_USER.password;
  }

  sendCode(): string {
    this.pendingCode = String(Math.floor(100000 + Math.random() * 900000));
    this.pendingUntil = Date.now() + 5 * 60_000;
    return this.pendingCode;
  }

  /** Step 2: check the code; 5-minute expiry. */
  verifyCode(code: string): 'ok' | 'wrong' | 'expired' {
    if (!this.pendingCode || Date.now() > this.pendingUntil) return 'expired';
    if (code.trim() !== this.pendingCode) return 'wrong';
    this.pendingCode = null;
    this.user.set(DEMO_USER.name);
    try { sessionStorage.setItem('sw.user', DEMO_USER.name); } catch {}
    return 'ok';
  }

  logout() {
    this.user.set(null);
    try { sessionStorage.removeItem('sw.user'); } catch {}
  }

  private read() { try { return sessionStorage.getItem('sw.user'); } catch { return null; } }
}
