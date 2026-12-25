import { HttpClient, HttpInterceptorFn } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map, tap } from 'rxjs';
import { environment } from '../../environments/environment';

export interface User {
  id: number;
  name: string;
  email: string;
  is_admin: boolean;
  email_verified_at: string | null;
  created_at: string;
  updated_at: string;
}
export interface LoginResponse {
  user: User;
  token: string;
}

const api = environment.apiUrl;

function checkedUser(user: User) {
  if (
    !Number.isSafeInteger(user?.id) ||
    user.id < 1 ||
    typeof user.email !== 'string' ||
    typeof user.name !== 'string' ||
    typeof user.is_admin !== 'boolean'
  )
    throw new Error('Invalid profile');
  return user;
}

@Injectable({ providedIn: 'root' })
export class Auth {
  private readonly http = inject(HttpClient);
  private readonly session = signal<LoginResponse | null>(null);
  readonly user = computed(() => this.session()?.user ?? null);
  readonly expired = signal(false);
  get token() {
    return this.session()?.token;
  }

  login(email: string, password: string) {
    return this.http
      .post<LoginResponse>(
        api + '/login',
        { email: email.trim(), password },
        { timeout: 12000 },
      )
      .pipe(
        map((response) => {
          if (typeof response?.token !== 'string' || !response.token.trim())
            throw new Error('Invalid session');
          const user = checkedUser(response.user);
          this.session.set({ user, token: response.token.trim() });
          this.expired.set(false);
          return user;
        }),
      );
  }

  profile() {
    const session = this.session();
    return this.http.get<User>(api + '/users/me', { timeout: 10000 }).pipe(
      map(checkedUser),
      tap((user) => {
        if (session && session === this.session())
          this.session.set({ ...session, user });
      }),
    );
  }

  clear(expired = false) {
    this.session.set(null);
    this.expired.set(expired);
  }

  logout() {
    return this.http
      .post<void>(api + '/logout', {}, { timeout: 8000 })
      .pipe(tap({ next: () => this.clear(), error: () => this.clear() }));
  }
}

export const authGuard: CanActivateFn = () =>
  inject(Auth).user() ? true : inject(Router).parseUrl('/connexion');

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const profile = req.url === api + '/users/me' && req.method === 'GET';
  const logout = req.url === api + '/logout' && req.method === 'POST';
  if (!profile && !logout) return next(req);
  const auth = inject(Auth);
  const router = inject(Router);
  const token = auth.token;
  if (!token) return next(req);
  return next(
    req.clone({
      setHeaders: {
        Authorization: 'Bearer ' + token,
        Accept: 'application/json',
      },
      redirect: 'error',
    }),
  ).pipe(
    tap({
      error: (err) => {
        if (profile && err.status === 401 && token === auth.token) {
          auth.clear(true);
          void router.navigateByUrl('/connexion', { replaceUrl: true });
        }
      },
    }),
  );
};
