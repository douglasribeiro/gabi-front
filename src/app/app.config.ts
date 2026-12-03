import { APP_INITIALIZER, ApplicationConfig, LOCALE_ID, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import localePt from '@angular/common/locales/pt';    // ◄ ADICIONE ESTA LINHA
import { provideNativeDateAdapter } from '@angular/material/core';

import { routes } from './app.routes';
import {
  provideLucideIcons,
  LucideBanknote,
  LucideCreditCard,
  LucideHandCoins,
  LucideMic,
  LucideFolder,
  LucideChevronUp,
  LucidePackage,
  LucideChevronDown
} from '@lucide/angular';
import { registerLocaleData } from '@angular/common';
import { KeycloakBearerInterceptor, KeycloakService } from 'keycloak-angular';
import { HTTP_INTERCEPTORS, provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';

function initializeKeycloak(keycloak: KeycloakService) {
  return () =>
    keycloak.init({
  config: {
    url: 'http://localhost:8080',
    realm: 'meu-realm',
    clientId: 'angular-client'
  },
  //initOptions: {
  //  onLoad: 'check-sso', // Mude para check-sso para o app carregar antes
  //  silentCheckSsoRedirectUri: undefined,
  //  checkLoginIframe: false,
  //  responseMode: 'query'
  //},
  initOptions: {
  onLoad: 'login-required', // Redireciona para o login se não estiver autenticado
  checkLoginIframe: false,
  responseMode: 'query'
},
  // ISSO É CRÍTICO NO ANGULAR 19
  shouldAddToken: (request) => {
    const { method, url } = request;
    // Não adicione token em chamadas para o próprio Keycloak ou assets
    //return true //!url.includes('/protocol/openid-connect/') && !url.includes('/assets/');
    return request.url.includes('localhost:8081');
  },
  enableBearerInterceptor: true,
  bearerPrefix: 'Bearer',
  bearerExcludedUrls: ['/assets'],
});
}

registerLocaleData(localePt, 'pt-BR');
export const appConfig: ApplicationConfig = {
  providers: [
    provideHttpClient(
      withInterceptorsFromDi()
    ),
    {
      provide: APP_INITIALIZER,
      useFactory: initializeKeycloak,
      multi: true,
      deps: [KeycloakService],
    },
    KeycloakService,
    // ADICIONE ESTA LINHA ABAIXO:
    {
      provide: HTTP_INTERCEPTORS,
      useClass: KeycloakBearerInterceptor,
      multi: true
    },
    { provide: LOCALE_ID, useValue: 'pt-BR' },
    provideZoneChangeDetection({ eventCoalescing: true }), provideRouter(routes),
    provideLucideIcons(
      LucideBanknote,
      LucideCreditCard,
      LucideHandCoins,
      LucideMic,
      LucideFolder,
      LucideChevronUp,
      LucidePackage,
      LucideChevronDown
    )
  ]
};
function provideAnimationsAsync(): import("@angular/core").Provider | import("@angular/core").EnvironmentProviders {
  throw new Error('Function not implemented.');
}

