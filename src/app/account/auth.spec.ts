import { vi } from 'vitest';
import {
  HttpClient,
  provideHttpClient,
  withInterceptors,
} from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../app.routes';
import { Auth, authInterceptor } from './auth';
import { Account } from './account';
import { environment } from '../../environments/environment';

const api = environment.apiUrl;
const user = {
  id: 1,
  name: 'Client',
  email: 'client@example.invalid',
  is_admin: false,
};
describe('Customer account', () => {
  let auth: Auth;
  let http: HttpTestingController;
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes),
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    auth = TestBed.inject(Auth);
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());
  function login() {
    auth.login(user.email, 'example').subscribe();
    const req = http.expectOne(api + '/login');
    expect(req.request.body).toEqual({
      email: user.email,
      password: 'example',
    });
    expect(req.request.headers.has('Authorization')).toBe(false);
    req.flush({ user, token: 'memory-token' });
  }
  it('redirects guests to sign in', async () => {
    const harness = await RouterTestingHarness.create('/compte');
    expect(TestBed.inject(Router).url).toBe('/connexion');
    expect(harness.routeNativeElement?.querySelector('form')).toBeTruthy();
  });
  it('keeps bearer credentials off public and unrelated URLs', () => {
    login();
    for (const url of [
      api + '/articles',
      api + '/articles/1',
      'https://example.invalid/api/users/me',
      api + '/users/me/other',
    ]) {
      TestBed.inject(HttpClient).get(url).subscribe();
      const req = http.expectOne(url);
      expect(req.request.headers.has('Authorization')).toBe(false);
      req.flush({});
    }
    auth.profile().subscribe();
    const req = http.expectOne(api + '/users/me');
    expect(req.request.headers.get('Authorization')).toBe(
      'Bearer memory-token',
    );
    expect(req.request.withCredentials).toBe(false);
    req.flush({ ...user, name: 'Rosy' });
    expect(auth.user()?.name).toBe('Rosy');
  });
  it('clears invalid sessions and returns to login', async () => {
    login();
    const router = TestBed.inject(Router);
    const navigate = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
    auth.profile().subscribe({ error: () => {} });
    http
      .expectOne(api + '/users/me')
      .flush({}, { status: 401, statusText: 'Unauthorized' });
    expect(auth.user()).toBeNull();
    expect(auth.token).toBeUndefined();
    expect(navigate).toHaveBeenCalledWith('/connexion', { replaceUrl: true });
  });
  it('posts logout with the current token and clears state on 204', () => {
    login();
    auth.logout().subscribe();
    const req = http.expectOne({ method: 'POST', url: api + '/logout' });
    expect(req.request.headers.get('Authorization')).toBe(
      'Bearer memory-token',
    );
    req.flush(null, { status: 204, statusText: 'No Content' });
    expect(auth.user()).toBeNull();
    expect(auth.token).toBeUndefined();
  });
  it('clears the local session even if logout fails', () => {
    login();
    auth.logout().subscribe({ error: () => {} });
    http
      .expectOne(api + '/logout')
      .flush({}, { status: 503, statusText: 'Unavailable' });
    expect(auth.token).toBeUndefined();
  });
  it('maps validation errors to controls without showing server output', () => {
    const fixture = TestBed.createComponent(Account);
    fixture.detectChanges();
    fixture.componentInstance.submit();
    http.expectOne(api + '/login').flush(
      {
        errors: { email: ['private details'], password: ['private details'] },
      },
      { status: 422, statusText: 'Invalid' },
    );
    fixture.detectChanges();
    expect(
      fixture.nativeElement.querySelector('#email-error').textContent,
    ).toContain('adresse');
    expect(
      fixture.nativeElement.querySelector('#password-error').textContent,
    ).toContain('mot de passe');
    expect(fixture.nativeElement.textContent).not.toContain('private details');
  });
  it('does not accept an HTML response as a session', () => {
    auth.login(user.email, 'example').subscribe({ error: () => {} });
    http.expectOne(api + '/login').flush('<html>Access</html>');
    expect(auth.user()).toBeNull();
  });
});
