# Modern Angular DevTalks

Demo Angular moderna per un hands-on conference di 30 minuti:

**Modern Angular from Zero - No NgModules, No Boilerplate**

L'app mostra una dashboard di sessioni Angular e React per una tech conference, con dati letti in realtime da Cloud Firestore.

## Stack

- Angular 21+
- Standalone Components
- Angular Signals
- `computed()`
- `inject()`
- Nuovo template control flow: `@if`, `@for`
- Firebase Cloud Firestore
- Firebase SDK modulare

La demo gira completamente in locale con `ng serve`.

Non usa Firebase Hosting, backend custom, AI, NgModules, NgRx o architetture enterprise complesse.

## Setup Firebase

1. Crea un progetto da [Firebase Console](https://console.firebase.google.com/).
2. Aggiungi una Web App Firebase.
3. Copia la configurazione SDK della Web App.
4. Sostituisci i placeholder in `src/environments/environment.ts`:

```ts
export const environment = {
  firebase: {
    apiKey: 'YOUR_API_KEY',
    authDomain: 'YOUR_PROJECT.firebaseapp.com',
    projectId: 'YOUR_PROJECT_ID',
    storageBucket: 'YOUR_PROJECT.appspot.com',
    messagingSenderId: 'YOUR_SENDER_ID',
    appId: 'YOUR_APP_ID',
  },
};
```

## Attivare Cloud Firestore

1. In Firebase Console apri **Build > Firestore Database**.
2. Crea il database Firestore.
3. Per il meetup puoi usare la modalità test durante la demo.
4. Non creare manualmente la collection `sessions`.

La collection `sessions` deve partire vuota. I dati demo vengono creati solo dal pulsante **Seed Demo Data**.
Durante il talk puoi usare **Empty DB Data** per svuotare la collection e ripetere il seeding live.

## Installazione

```bash
npm install
```

## Avvio locale

```bash
ng serve
```

Poi apri `http://localhost:4200`.

## Seed Demo Data

Il pulsante **Seed Demo Data** scrive in Firestore sei sessioni realistiche:

- Modern Angular Signals
- Zoneless Angular
- React Hooks Deep Dive
- Angular Control Flow
- Frontend Architecture Patterns
- Firebase for Frontend Developers

Dopo il click non serve refresh: il listener realtime Firestore aggiorna il Signal `sessions`, e i `computed()` aggiornano automaticamente lista, totale filtrato e featured sessions.

Il pulsante **Empty DB Data** elimina tutti i documenti della collection `sessions`. Anche in questo caso la UI torna allo stato vuoto senza refresh, mostrando chiaramente la reattivita tra Firestore realtime e Angular Signals.

La home include anche un piccolo form **Add a talk** basato su Signal Forms. Il form crea un nuovo documento nella collection `sessions` e la card appare in pagina grazie allo stesso listener realtime.

Ogni card ha un pulsante **Delete** che elimina il singolo documento Firestore associato al talk.

## Architettura

```text
src/app/app.config.ts
src/app/models/session.model.ts
src/app/services/session.ts
src/app/components/session-list/
src/app/components/session-card/
src/app/components/session-filters/
```

`app.config.ts` inizializza Firebase e registra Firestore come provider Angular:

```ts
{
  provide: Firestore,
  useFactory: () => getFirestore(initializeApp(environment.firebase)),
}
```

`SessionService` usa `inject(Firestore)` e contiene lo stato didattico della demo:

- `sessions`
- `loading`
- `error`
- `searchTerm`
- `selectedFramework`
- `selectedLevel`
- `filteredSessions`
- `totalFilteredSessions`
- `featuredSessions`

## Angular moderno mostrato nella demo

- **Standalone Components**: ogni componente importa direttamente le dipendenze che usa.
- **Signals**: lo stato UI e i dati Firestore sono modellati con Signal.
- **Signal Forms**: il form di creazione talk usa un model signal e `form()` da `@angular/forms/signals`.
- **computed()**: filtri, conteggio totale e featured sessions sono derivati dallo stato.
- **inject()**: il service e i componenti leggono le dipendenze senza constructor boilerplate.
- **Control flow moderno**: i template usano solo `@if` e `@for`, senza `*ngIf` o `*ngFor`.
- **Firestore realtime**: `onSnapshot()` aggiorna la UI appena cambiano i documenti.

## Struttura documento Firestore

Collection: `sessions`

Ogni documento contiene:

```ts
{
  id: string;
  title: string;
  speaker: string;
  framework: 'Angular' | 'React';
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  duration: number;
  description: string;
  featured: boolean;
}
```

## Nota su Firebase Hosting

Questa demo non usa Firebase Hosting. E pensata per essere eseguita localmente durante il talk con:

```bash
ng serve
```
