# Ezy Parchi Purple

A purple recreation of the mobile screens visible in the supplied 87-second recording. The web app and Android app share the same interface and billing logic. The Android APK bundles the entire interface and does not need the hosted site to open.

## App and downloads

- [Open the hosted web app](https://ezy-parchi-purple-divya-1206.atomiccaribou32.chatgpt.site)
- [Android APK — debug-signed test build](downloads/Ezy-Parchi-Purple.apk)
- [Complete source ZIP](downloads/Ezy-Parchi-Purple-Source.zip)
- [Quick-start guide](downloads/Ezy-Parchi-Quick-Start.txt)
- [SHA-256 checksums](downloads/SHA256SUMS.txt)

On GitHub, open a download file and use **Download raw file** to save it. The full editable web and Android source is also present directly in this repository.

## Start using it

Open the hosted web version or install `Ezy-Parchi-Purple.apk` on Android 8.0 or later. For the web version, Chrome's **Install app** / **Add to Home screen** creates an app shortcut. On iPhone, use Safari → Share → Add to Home Screen.

Enter your own 10-digit Indian mobile number. This build uses an explicitly labelled offline preview code, **123456**. No SMS is sent and the code is not authentication. Select your speaking language and printed bill language, then tap **Start billing**.

From the home screen:

- Complete your profile with your shop name, address, UPI ID and optional GSTIN.
- Add products under **Items**, including price, unit, optional cost price, stock and translated names.
- Tap the microphone, or type a sentence such as `2 kg rice at 60, 1 litre milk at 50`. Check the parsed bill before saving. Manual billing is also available.
- Choose the customer, staff member, paid amount, discount and tax. Save the bill or hold it for later.
- Open saved bills to print/save as PDF, share, download, duplicate or record a payment.
- Add purchases under **Bills → Purchases**. Purchases increase tracked stock; saved sales decrease it. Held bills do not change stock.
- Credit bills create **Khata** balances. Money received settles outstanding customer bills, oldest first. Supplier payments settle purchase bills. Removing a payment reverses its allocations.
- **Staff** shows the day's assigned sales, bill counts and collections on this device.
- **Collect Payment** creates a UPI QR and deep link. Confirm payment in your bank app before manually recording it. The app does not independently verify transfers.
- Use **Profile → Backup & restore** regularly. JSON backups transfer records between web and Android. CSV exports provide a bill summary.

## Billing corrections in 1.1.0

Spoken items now stay separate in the bill editor, including common Tamil grocery names without spoken commas. Tamil number words and prices marked as per-unit or total are parsed in context. For `egg 10, rice, curry leaf`, the editor creates three rows, uses 10 as the egg quantity and leaves the missing quantities/prices blank. No unsupported price is invented. Complete every field and tick the item-review confirmation before saving.

Open an existing saved bill and choose **Correct bill** to repair it. **Re-enter the bill items** replaces the items with newly typed/spoken input. Review the quantity, unit, rate and paid amount, then **Save corrections**. The bill retains its number; stock and the bill's original Khata credit are recalculated without duplicating the bill or repayments. Existing incorrect bills are not automatically rewritten because the intended prices are not known.

Preview, print/PDF, text download and sharing use the same translated item names and totals. Browser receipt printing sizes an 80 mm receipt to its content. The native Android print bridge receives the same receipt styling.

## Scope and service requirements

This is an independent implementation based on visible screens. It is not the original app's source code, service, or a verified copy of features absent from the video. The clip does not reveal the bill editor, staff editor, Khata flow or calculator internals; those flows have been implemented to support the visible navigation.

Business records are stored locally in the browser/WebView. There is no cloud synchronisation, multi-device staff login, server authentication or automatic payment verification in this build. Web and Android data are separate until transferred by backup. Clearing browser/app data or uninstalling the APK can remove records. Android platform backup is disabled to keep backup export under the user's control.

Live SMS login requires an SMS provider, backend verification, rate limits and secure sessions. Automatic UPI verification requires a payment provider and verified webhooks. These services cannot be connected to the original app from a screen recording and are not represented as working services here.

Speech availability and language accuracy depend on the installed Android speech service or browser. Some speech services require internet access or language downloads. Typed billing remains available. English and Hindi are always enabled, with one optional speaking language. Regional aliases use the closest available speech locale where a dedicated service locale is unavailable. Printed names use the product's supplied translation, a small built-in Hindi/Tamil grocery dictionary, or the original product name. This is not a general translation service.

The APK is a debug-signed test build suitable for direct installation and evaluation. For distribution, create a release signing key owned by the app publisher and complete physical-device, security and business acceptance testing.

## Run the web source

Requirements: Node.js 20 or later. No package installation is needed.

```sh
npm start
```

Open `http://localhost:4173`. Serve `dist/` over HTTPS for installation and service-worker offline caching. Opening `index.html` using `file://` is not supported because the app uses ES modules.

```sh
npm test
npm run check
```

All 31 domain and receipt tests passed. They cover currency rounding, held bills, stock changes, sales/purchases, credit validation, repayments, reversal, voice parsing, unit conversion and backup validation. Browser checks at the reference mobile size covered onboarding, catalogue creation, staff assignment, speech-text parsing, bill saving, Khata repayment, persistence after reload, held-bill resumption, stock updates and UPI QR generation. The floating bill button was checked above the bottom navigation.

The 1.1.0 APK built successfully and its bundled web assets were compared byte-for-byte with `dist/`. The original Android build installed and launched on an Android 16 emulator. No application crash appeared in the captured runtime logs. Emulator window capture was unavailable, so native visual checks, live microphone recognition, native printing/sharing and permission prompts have not been fully exercised. No real SMS or payment was sent during testing.

## Build Android

Open `android/` in Android Studio with JDK 17 or newer, Android SDK Platform 36 and Gradle 8.14.3. Set your own SDK location in the ignored `android/local.properties` or through Android Studio. The checked-in wrapper downloads the matching Gradle version when required.

```sh
cd android
sh gradlew assembleDebug
```

On Windows, run `gradlew.bat assembleDebug`. Output: `android/app/build/outputs/apk/debug/app-debug.apk`. Android assets are read directly from `dist/`, so rebuild the APK after web changes. The native bridge provides Android speech input, sharing, file save/restore, receipt printing and optional permission flows. Navigation outside the bundled app opens a separate installed app. No payment SDK or account credentials are embedded.

## Structure

`dist/app.js` contains UI and device storage. `dist/core.js` contains billing and ledger logic. `dist/styles.css` matches the mobile reference with purple accents. `android/` is a native Java Android project with a bundled WebView. `tests/` contains domain tests. `.openai/hosting.json` is the web deployment manifest.

Catalogue artwork is displayed from the user-provided recording. The onboarding illustration and icons are original SVG/code assets. QR generation uses qrcode-generator 1.4.4, under the MIT licence included in the vendor source.
