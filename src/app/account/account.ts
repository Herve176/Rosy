import { Component, inject, signal, DestroyRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { Auth } from './auth';
import { apiError } from '../api-error';

@Component({
  selector: 'app-account',
  imports: [FormsModule, RouterLink],
  templateUrl: './account.html',
  styleUrl: './account.scss',
})
export class Account {
  readonly auth = inject(Auth);
  private readonly router = inject(Router);
  private readonly destroy = inject(DestroyRef);
  readonly busy = signal(false);
  readonly message = signal('');
  readonly fields = signal<Partial<Record<'email' | 'password', string>>>({});
  email = '';
  password = '';
  visible = false;

  constructor() {
    if (this.auth.user()) this.refresh();
  }

  refresh() {
    this.message.set('');
    this.busy.set(true);
    this.auth
      .profile()
      .pipe(takeUntilDestroyed(this.destroy))
      .subscribe({
        next: () => this.busy.set(false),
        error: (err) => {
          this.busy.set(false);
          this.message.set(apiError(err));
        },
      });
  }

  submit() {
    if (this.busy()) return;
    this.busy.set(true);
    this.message.set('');
    this.fields.set({});
    this.auth
      .login(this.email, this.password)
      .pipe(takeUntilDestroyed(this.destroy))
      .subscribe({
        next: () => {
          this.password = '';
          void this.router.navigateByUrl('/compte', { replaceUrl: true });
        },
        error: (err) => {
          this.busy.set(false);
          this.message.set(apiError(err, true));
          if (err instanceof HttpErrorResponse && err.status === 422) {
            const errors = err.error?.errors;
            this.fields.set({
              email: errors?.email
                ? 'Vérifiez votre adresse e-mail.'
                : undefined,
              password: errors?.password
                ? 'Vérifiez votre mot de passe.'
                : undefined,
            });
          }
        },
      });
  }

  logout() {
    this.busy.set(true);
    this.auth.logout().subscribe({
      next: () => {
        if (!this.destroy.destroyed)
          void this.router.navigateByUrl('/ecommerce', { replaceUrl: true });
      },
      error: () => {
        this.busy.set(false);
        this.message.set(
          'Session locale fermée. La déconnexion sur le serveur n’a pas pu être confirmée.',
        );
      },
    });
  }
}
