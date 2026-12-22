import { TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { Router } from '@angular/router';
import { testProviders } from '../../../testing/test-providers';
import { LoadingService } from 'src/app/services/loading.service';
import { LoginComponent } from 'src/app/components/login/login';

describe('LoginComponent', () => {
  let loading: LoadingService;
  let login: LoginComponent;

  const submit = () => {
    login.loginForm.setValue({ username: 'u', password: 'p' });
    login.login();
    return TestBed.inject(HttpTestingController).expectOne((r) => r.url.endsWith('/auth/login'));
  };

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: testProviders });
    TestBed.overrideComponent(LoginComponent, { set: { template: '', imports: [] } });
    // The service keeps the token here; the tests leave it as it was.
    spyOn(Storage.prototype, 'setItem');
    loading = TestBed.inject(LoadingService);
    login = TestBed.createComponent(LoginComponent).componentInstance;
  });

  it('takes the loading overlay away once signed in', () => {
    const navigate = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
    const request = submit();
    expect(loading.visible()).toBeTrue();
    request.flush({ accessToken: 't' });
    expect(navigate).toHaveBeenCalledWith(['/home']);
    expect(loading.visible()).toBeFalse();
  });

  it('takes it away and says why when the sign-in fails', () => {
    submit().flush({ message: 'Wrong password' }, { status: 401, statusText: 'Unauthorized' });
    expect(loading.visible()).toBeFalse();
    expect(login.loginError()).toBe('Wrong password');
  });
});
