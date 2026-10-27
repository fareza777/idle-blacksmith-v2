# Ads, consent and Remove ads

Anvilora (package `com.emberoak.forgeempire`) is free with optional ads and one non-consumable in-app product.

## Behaviour

- **Consent**: on start `AdMobBackend` runs Google UMP (`ConsentInformation.Update` then `LoadAndShowConsentFormIfRequired`). The Mobile Ads SDK is initialized, and ads are loaded, only after `ConsentInformation.CanRequestAds()` is true. Settings shows **Privacy options** when `PrivacyOptionsRequirementStatus` is `Required`, plus a **Privacy Policy** link.
- **Interstitials** (`AdsManager.TryShowInterstitial`): only after a finished expedition or saga result is collected. Never during a battle, a masterwork, or a manual forge strike. Rules live in `AdPolicy` (Core, unit tested): first one after 4 minutes of play since install, at least 3 minutes apart, at most 6 per day, none when `RemoveAdsOwned` or when consent does not allow ads.
- **Rewarded** (`Ads & boosts` page, Settings-independent medallion and the "Welcome back" screen): "Watch ad: +30 min of production". Optional, user-initiated, 10 minute cooldown, granted only after `OnUserEarnedReward`, and unaffected by Remove ads. It fast-forwards production only (`WorkshopSimulation.BoostProduction`).
- **Remove ads** (`remove_ads`, $4.99): `StoreManager` uses Unity IAP 5 (`StoreController`). The entitlement is stored in the save (`WorkshopState.RemoveAdsOwned`, default false for older saves) and re-checked with Google Play at every start in the background. Settings has **Remove ads** and **Restore purchases**.
- Everything that talks to Google compiles only for `UNITY_ANDROID && !UNITY_EDITOR`; the Editor, Windows builds and the C# tests use no-op stubs.

## Ad units

Release builds use the real units configured in `AdMobBackend`. Builds with `FORGE_QA` or a Development build use Google's official test units. The AdMob app ID is stored in `Assets/GoogleMobileAds/Resources/GoogleMobileAdsSettings.asset` (written by `ForgeBuild.ConfigureAds`).

## Release build

`tools/build-android-release.ps1` runs `ForgeEmpire.Editor.ForgeBuild.AndroidRelease` and produces `Builds/Android/Anvilora-<version>-<code>.aab`. The upload keystore is never in the repository: the script reads `D:\Keystores\anvilora-keystore.properties` and hands the values to Unity through process environment variables.