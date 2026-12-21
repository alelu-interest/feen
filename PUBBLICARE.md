# Pubblicare FEEN su App Store e Google Play

Per chi ha l'account Apple Developer o Google Play Console e mette FEEN sugli store. Aggiornato il 21/12/2026.

## Cosa serve sapere

- **L'app è già pronta nel repository.**
  - È una pagina sola, `assets/sede/sede.html`, che l'app apre a schermo intero senza internet.
  - Non va ricostruita: `npm run build:sede` serve solo a chi cambia `prove/sede/`.
  - Su una copia del repository dà lo stesso file, byte per byte.
- **Identificativo:** `it.buildinterest.feen`, uguale per iOS e Android. Versione `1.0.0`. Solo telefoni, solo in verticale, solo italiano, solo tema chiaro.
- **Niente chiavi né variabili d'ambiente:** l'app non ha server, account o servizi esterni. Per pubblicare servono solo gli account degli store.

Il primo giro, su un Mac:

```bash
git clone https://github.com/alelu-interest/feen.git && cd feen
npm ci                         # Node 22.13+, 24.3+ o 26
npm run typecheck && npm test  # 26 prove
```

## Android (Google Play)

### Il pacchetto da caricare (AAB)

**Strada consigliata: EAS, la build nel cloud di Expo** (gratis, va in coda). Non serve Android Studio.

1. Il progetto Expo scritto in `app.json` è di chi ha sviluppato l'app. Prima di tutto toglietelo, cioè tutto il blocco `"extra": { "eas": { "projectId": … } }`. Poi:

   ```bash
   npx eas-cli@latest login
   npx eas-cli@latest init        # crea il progetto sul vostro account e scrive il suo id in app.json
   npx eas-cli@latest build --platform android --profile production
   ```

2. Alla prima build EAS crea la chiave di firma e la tiene sul vostro account Expo.
   - È la «chiave di caricamento» di Google Play: ogni aggiornamento dovrà essere firmato con quella.
   - Quindi l'account Expo non va perso.
   - L'app vera la firma Google (Play App Signing).
3. Il numero di versione Android (`versionCode`) lo tiene EAS e sale da solo a ogni build (`eas.json`, `autoIncrement`).
4. Un APK da installare a mano su un telefono di prova: `--profile preview` al posto di `production`.

**Non caricate su Play un AAB fatto da altri:** quello del 21/12/2026 sul link di Expo è firmato con la chiave di chi ha sviluppato l'app, e poi gli aggiornamenti dovrebbero passare da lui.

**Senza Expo:** si può fare anche con Android Studio.
- `npx expo prebuild --platform android` crea la cartella `android/`.
- Si apre in Android Studio e si usa *Build › Generate Signed App Bundle*, con una chiave vostra.

### Permessi

- **Quelli che FEEN usa:** notifiche (i promemoria, solo locali), vibrazione, avvio dopo il riavvio (per riprogrammare i promemoria), rilevamento degli screenshot (Android 14 e oltre).
- **Quelli bloccati, perché FEEN non li usa** (`android.blockedPermissions` di `app.json`): disegnare sopra le altre app, leggere e scrivere la memoria, leggere le foto.
- **L'ID pubblicità** non c'è.

## iOS (App Store)

### Con Xcode, su un Mac

Serve Xcode 26.4 o più recente e CocoaPods.

```bash
npm run nativo   # genera il progetto Xcode in ios/ e installa i Pods
open ios/FEEN.xcworkspace
```

Poi, in Xcode:
1. Target **FEEN** › *Signing & Capabilities* › **Team**: il vostro.
2. Scrivete il vostro Team ID anche in `app.json`, in `"ios": { "appleTeamId": "…" }`. Così resta quando il progetto si rigenera: la cartella `ios/` non è nel repository e si rifà da `app.json`.
3. *Product › Archive*, poi *Distribute App › App Store Connect*.

Il numero della build parte da 1. Per ogni caricamento nuovo va alzato: in Xcode (*Build*), o in `app.json` con `"ios": { "buildNumber": "2" }` prima di `npm run nativo`.

Quello che c'è già:
- **Crittografia:** `ITSAppUsesNonExemptEncryption` è a `false` in `app.json`, quindi App Store Connect non chiede i documenti sull'esportazione.
- **Niente notifiche push:** solo promemoria locali (`enableRemoteNotifications: false`), quindi niente certificati push.
- **Le icone alternative:** dopo il test l'icona prende la faccia del personaggio. Sono già nel pacchetto.

### Con EAS

Dopo `eas init` (sopra), si fa così:

```bash
npx eas-cli@latest build --platform ios --profile production --auto-submit
```

EAS chiede l'accesso all'account Apple, crea certificati e profili, e carica la build su App Store Connect.

## Le schede degli store

### Informativa sulla privacy

La vogliono tutti e due gli store, anche se l'app non raccoglie niente.
- **La pagina** è `prove/sede/privacy.html` e andrà a **https://feen-sede.vercel.app/privacy.html**.
- **Prima va completata:** nome ed email di chi pubblica, al posto di `[NOME DI CHI PUBBLICA]` e `[EMAIL]`.
- **Il nome deve essere lo stesso della scheda dello store,** perché gli store lo controllano.

### Dati raccolti: nessuno

Per tutti e due gli store «raccogliere» vuol dire mandare dati fuori dal telefono. FEEN non lo fa mai:
- non ha account, server, analisi, pubblicità o Firebase;
- non scarica aggiornamenti da internet.

Progressi, personaggio e firma restano nella memoria dell'app.

- **Google Play, Sicurezza dei dati:** «L'app raccoglie o condivide dati?» → **No**.
- **App Store Connect, Privacy dell'app:** **Dati non raccolti**.

Due cose da sapere, se chiedono:
- **Backup:** se sul telefono è acceso, Android o iOS copiano i dati dell'app nell'account Google o iCloud di chi gioca. Lo fa il sistema, non l'app.
- **«Condividi» e «Scarica PDF»:** aprono il pannello di condivisione del telefono solo quando la persona lo tocca. L'immagine mostra il personaggio e la firma disegnata, nessun dato personale.

### Età e contenuti

Pubblico: dai 14 ai 19 anni.

Le risposte, controllate su tutte le 72 lezioni e i Casi:

| Argomento | Risposta |
|---|---|
| Violenza, sesso, volgarità, droghe, alcol, tabacco, horror | No |
| Gioco d'azzardo con soldi veri | No |
| Azzardo simulato (puntare con una moneta finta) | No: chi gioca non punta mai |
| Riferimenti all'azzardo | Sì, a scopo educativo |
| Chat, contenuti degli altri, posizione, browser, acquisti, pubblicità | No |

**L'azzardo, per esteso.** Il livello 3 spiega l'azzardo per insegnare a difendersi: probabilità, martingala, scommesse, gratta e vinci, loot box.
- Nei due Casi del livello chi gioca decide le regole di protezione di un pacchetto a sorpresa.
- Poi guarda una simulazione di giocatori finti che puntano punti.
- Non mette mai una puntata e non vince niente.

Il livello 2 parla di truffe, il 12 di cripto-attività, sempre per insegnare a difendersi.

**Google Play, Pubblico di destinazione:**
- fasce 13–15, 16–17 e 18+;
- l'app non attira bambini più piccoli.

In alcuni Paesi Google può considerare bambini anche le fasce 13–17. Le regole che ne seguono (pubblicità certificata, dati solo col consenso dei genitori) FEEN le rispetta già, perché non ha né pubblicità né dati.

**Google Play, altre dichiarazioni:**
- annunci: no;
- accesso all'app: tutto, senza login;
- ID pubblicità: no;
- funzionalità finanziarie: nessuna, perché FEEN insegna, non offre servizi finanziari;
- app governativa, salute, notizie: no.

**App Store, categoria:** Istruzione. Non va segnata come «per bambini» (Kids), che è per chi ha meno di 12 anni.

### Cosa resta da preparare

- descrizione breve e lunga, in italiano;
- screenshot:
  - Google Play: almeno 2;
  - App Store: iPhone 6,9 pollici;
- Google Play: icona 512 × 512 e immagine in evidenza 1024 × 500;
- un'email e un sito di supporto.

L'app è stata provata nel simulatore dell'iPhone. Su un telefono Android vero non è ancora stata aperta: va fatto prima di mandarla in revisione.
