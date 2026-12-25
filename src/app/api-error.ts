import { HttpErrorResponse } from '@angular/common/http';

export function apiError(error: unknown, login = false): string {
  if (error instanceof HttpErrorResponse) {
    switch (error.status) {
      case 0:
        return 'Connexion impossible. Vérifiez votre réseau puis réessayez.';
      case 401:
        return login
          ? 'Adresse e-mail ou mot de passe incorrect.'
          : 'Votre session a expiré. Reconnectez-vous.';
      case 403:
        return 'Accès refusé. Vous ne disposez pas des droits nécessaires.';
      case 404:
        return 'La page demandée est introuvable.';
      case 422:
        return 'Vérifiez les champs du formulaire.';
      case 429:
        return 'Trop de tentatives. Patientez avant de réessayer.';
    }
    if (error.status >= 500)
      return 'Le serveur est temporairement indisponible. Réessayez dans quelques instants.';
  }
  return 'Le service Rosy ne répond pas comme prévu. Veuillez réessayer.';
}
