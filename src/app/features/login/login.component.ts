import { Component, ElementRef, inject, signal, viewChildren } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService, DEMO_USER } from '../../core/auth.service';

@Component({
  selector: 'app-login',
  imports: [FormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
})
export class LoginComponent {
  private auth = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  demo = DEMO_USER;
  step = signal<'password' | 'code'>('password');
  username = ''; password = '';
  digits = ['', '', '', '', '', ''];
  sentCode = signal('');
  error = signal('');
  busy = signal(false);
  resendIn = signal(0);
  boxes = viewChildren<ElementRef<HTMLInputElement>>('box');

  submitPassword() {
    this.error.set('');
    if (!this.username || !this.password) { this.error.set('Enter your username and password.'); return; }
    this.busy.set(true);
    setTimeout(() => {   // pretend network delay
      this.busy.set(false);
      if (!this.auth.checkPassword(this.username, this.password)) { this.error.set('Incorrect username or password.'); return; }
      this.send();
      this.step.set('code');
      setTimeout(() => this.boxes()[0]?.nativeElement.focus());
    }, 600);
  }

  send() {
    this.sentCode.set(this.auth.sendCode());
    this.digits = ['', '', '', '', '', ''];
    this.resendIn.set(30);
    const t = setInterval(() => { this.resendIn.update(s => s - 1); if (this.resendIn() <= 0) clearInterval(t); }, 1000);
  }

  onDigit(i: number, ev: Event) {
    const el = ev.target as HTMLInputElement;
    const v = el.value.replace(/\D/g, '');
    if (v.length > 1) { this.fill(v); return; }   // paste of whole code
    this.digits[i] = v;
    el.value = v;
    if (v && i < 5) this.boxes()[i + 1].nativeElement.focus();
    if (this.digits.every(d => d)) this.submitCode();
  }

  onKey(i: number, ev: KeyboardEvent) {
    if (ev.key === 'Backspace' && !this.digits[i] && i > 0) this.boxes()[i - 1].nativeElement.focus();
  }

  onPaste(e: ClipboardEvent) { e.preventDefault(); this.fill((e.clipboardData?.getData('text') ?? '').replace(/\D/g, '')); }

  fill(v: string) {
    v.slice(0, 6).split('').forEach((d, j) => this.digits[j] = d);
    this.boxes().forEach((b, j) => b.nativeElement.value = this.digits[j]);
    if (this.digits.every(d => d)) this.submitCode();
  }

  submitCode() {
    this.error.set('');
    const r = this.auth.verifyCode(this.digits.join(''));
    if (r === 'ok') { this.router.navigateByUrl(this.route.snapshot.queryParamMap.get('returnUrl') || '/api-reference'); return; }
    this.error.set(r === 'expired' ? 'That code has expired. Send a new one.' : 'That code is not correct.');
    this.digits = ['', '', '', '', '', ''];
    this.boxes().forEach(b => b.nativeElement.value = '');
    this.boxes()[0]?.nativeElement.focus();
  }

  back() { this.step.set('password'); this.error.set(''); this.password = ''; }
}
