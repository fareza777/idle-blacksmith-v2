#if UNITY_ANDROID && !UNITY_EDITOR
using System;
using GoogleMobileAds.Api;
using GoogleMobileAds.Ump.Api;
using UnityEngine;

namespace ForgeEmpire
{
    internal sealed class AdMobBackend : IAdsBackend
    {
        // Google's official sample units are used for QA and development builds; release builds use the real units.
        const string TestInterstitial = "ca-app-pub-3940256099942544/1033173712";
        const string TestRewarded = "ca-app-pub-3940256099942544/5224354917";
        const string LiveInterstitial = "ca-app-pub-6279186647593327/4886576658";
        const string LiveRewarded = "ca-app-pub-6279186647593327/5990493502";
#if FORGE_QA
        static readonly bool TestAds = true;
#else
        static readonly bool TestAds = false;
#endif
        static bool UseTestUnits { get { return TestAds || Debug.isDebugBuild; } }
        static string InterstitialUnit { get { return UseTestUnits ? TestInterstitial : LiveInterstitial; } }
        static string RewardedUnit { get { return UseTestUnits ? TestRewarded : LiveRewarded; } }

        InterstitialAd interstitial;
        RewardedAd rewarded;
        bool consentStarted, initializing, initialized, loadingInterstitial, loadingRewarded;
        int interstitialFailures, rewardedFailures;
        float nextInterstitialTry, nextRewardedTry;

        public bool Supported { get { return true; } }
        public bool CanRequestAds { get { try { return ConsentInformation.CanRequestAds(); } catch (Exception) { return false; } } }
        public bool PrivacyOptionsRequired
        {
            get { try { return ConsentInformation.PrivacyOptionsRequirementStatus == PrivacyOptionsRequirementStatus.Required; } catch (Exception) { return false; } }
        }
        public bool InterstitialReady { get { return initialized && interstitial != null && interstitial.CanShowAd() && CanRequestAds; } }
        public bool RewardedReady { get { return initialized && rewarded != null && rewarded.CanShowAd() && CanRequestAds; } }

        public void Begin()
        {
            if (consentStarted) return;
            consentStarted = true;
            try
            {
                MobileAds.RaiseAdEventsOnUnityMainThread = true;
                // Consent collected in an earlier session already allows ads; the update below only refreshes it.
                if (CanRequestAds) Initialize();
                ConsentInformation.Update(new ConsentRequestParameters { TagForUnderAgeOfConsent = false }, updateError =>
                {
                    if (updateError != null) { Debug.LogWarning("Consent update: " + updateError.Message); FinishConsent(); return; }
                    ConsentForm.LoadAndShowConsentFormIfRequired(formError =>
                    {
                        if (formError != null) Debug.LogWarning("Consent form: " + formError.Message);
                        FinishConsent();
                    });
                });
            }
            catch (Exception ex) { Debug.LogWarning("Ads consent unavailable: " + ex.Message); }
        }

        void FinishConsent() { if (CanRequestAds) Initialize(); }

        void Initialize()
        {
            if (initializing || initialized) return;
            initializing = true;
            try
            {
                MobileAds.Initialize(status => { initialized = true; LoadInterstitial(); LoadRewarded(); });
            }
            catch (Exception ex) { initializing = false; Debug.LogWarning("Ads initialization failed: " + ex.Message); }
        }

        public void Tick(float realtime)
        {
            if (!initialized) return;
            if (interstitial == null && realtime >= nextInterstitialTry) LoadInterstitial();
            if (rewarded == null && realtime >= nextRewardedTry) LoadRewarded();
        }

        static float Backoff(int failures) { return Mathf.Min(300f, 20f * Mathf.Pow(2, Mathf.Min(failures, 4))); }

        void LoadInterstitial()
        {
            if (!initialized || loadingInterstitial || interstitial != null || !CanRequestAds) return;
            loadingInterstitial = true;
            InterstitialAd.Load(InterstitialUnit, new AdRequest(), (ad, error) =>
            {
                loadingInterstitial = false;
                if (error != null || ad == null) { interstitialFailures++; nextInterstitialTry = Time.realtimeSinceStartup + Backoff(interstitialFailures); return; }
                interstitialFailures = 0; interstitial = ad;
            });
        }

        void LoadRewarded()
        {
            if (!initialized || loadingRewarded || rewarded != null || !CanRequestAds) return;
            loadingRewarded = true;
            RewardedAd.Load(RewardedUnit, new AdRequest(), (ad, error) =>
            {
                loadingRewarded = false;
                if (error != null || ad == null) { rewardedFailures++; nextRewardedTry = Time.realtimeSinceStartup + Backoff(rewardedFailures); return; }
                rewardedFailures = 0; rewarded = ad;
            });
        }

        public bool ShowInterstitial(Action closed)
        {
            if (!InterstitialReady) return false;
            var ad = interstitial; interstitial = null;
            nextInterstitialTry = Time.realtimeSinceStartup + 2;
            ad.OnAdFullScreenContentClosed += () => { ad.Destroy(); if (closed != null) closed(); };
            ad.OnAdFullScreenContentFailed += error => { ad.Destroy(); if (closed != null) closed(); };
            ad.Show();
            return true;
        }

        public bool ShowRewarded(Action<bool> closed)
        {
            if (!RewardedReady) return false;
            var ad = rewarded; rewarded = null;
            nextRewardedTry = Time.realtimeSinceStartup + 2;
            bool earned = false;
            ad.OnAdFullScreenContentClosed += () => { ad.Destroy(); if (closed != null) closed(earned); };
            ad.OnAdFullScreenContentFailed += error => { ad.Destroy(); if (closed != null) closed(false); };
            // The bonus is granted only after the SDK reports that the viewer earned the reward.
            ad.Show(reward => { earned = true; });
            return true;
        }

        public void ShowPrivacyOptions(Action<string> finished)
        {
            try
            {
                ConsentForm.ShowPrivacyOptionsForm(error =>
                {
                    if (CanRequestAds) Initialize();
                    if (finished != null) finished(error == null ? null : error.Message);
                });
            }
            catch (Exception ex) { if (finished != null) finished(ex.Message); }
        }
    }
}
#endif