using System;
using UnityEngine;

namespace ForgeEmpire
{
    public enum BonusStatus { Hidden, Unavailable, Loading, NoProduction, Cooldown, Ready }

    // Decides when ads may appear; the SDK specifics live behind IAdsBackend.
    public sealed class AdsManager
    {
        readonly WorkshopApp app;
        readonly IAdsBackend backend;
        bool showing;
        float showingSince;

        public AdsManager(WorkshopApp owner)
        {
            app = owner;
#if UNITY_ANDROID && !UNITY_EDITOR
            backend = new AdMobBackend();
#else
            backend = new NullAdsBackend();
#endif
        }

        public bool Supported { get { return backend.Supported; } }
        public bool PrivacyOptionsRequired { get { return backend.PrivacyOptionsRequired; } }

        public void Begin() { backend.Begin(); }

        public void Tick(float delta)
        {
            AdPolicy.AddPlayTime(app.Sim.State, delta);
            backend.Tick(Time.realtimeSinceStartup);
            // An ad that never reports back must not leave the game muted.
            if (showing && Time.realtimeSinceStartup - showingSince > 300) EndShow();
        }

        void BeginShow() { showing = true; showingSince = Time.realtimeSinceStartup; AudioListener.pause = true; }
        void EndShow() { showing = false; AudioListener.pause = false; }

        // Only called at natural breaks, after a result has been collected.
        public bool TryShowInterstitial(string placement)
        {
            var state = app.Sim.State;
            if (showing || !backend.Supported || state.RemoveAdsOwned || !backend.CanRequestAds) return false;
            if (!app.SafeForInterstitial()) return false;
            long now = DateTime.UtcNow.Ticks;
            if (!AdPolicy.CanShowInterstitial(state, now) || !backend.InterstitialReady) return false;
            BeginShow();
            if (!backend.ShowInterstitial(EndShow)) { EndShow(); return false; }
            AdPolicy.RecordInterstitial(state, now);
            app.Save();
            Debug.Log("Interstitial shown at " + placement);
            return true;
        }

        public BonusStatus Bonus(out double cooldownSeconds)
        {
            cooldownSeconds = 0;
            if (!backend.Supported) return BonusStatus.Hidden;
            if (!backend.CanRequestAds) return BonusStatus.Unavailable;
            cooldownSeconds = AdPolicy.RewardedCooldownRemaining(app.Sim.State, DateTime.UtcNow.Ticks);
            if (cooldownSeconds > 0) return BonusStatus.Cooldown;
            if (!app.Sim.CanBoostProduction) return BonusStatus.NoProduction;
            return backend.RewardedReady ? BonusStatus.Ready : BonusStatus.Loading;
        }

        public void RequestBonus()
        {
            double cooldown;
            if (showing || Bonus(out cooldown) != BonusStatus.Ready) return;
            BeginShow();
            bool opened = backend.ShowRewarded(earned =>
            {
                EndShow();
                if (earned) app.GrantAdBonus();
                else app.View.Notify("No bonus this time. Watch the whole ad to earn it.");
            });
            if (!opened) EndShow();
        }

        public void ShowPrivacyOptions()
        {
            backend.ShowPrivacyOptions(error =>
            {
                if (error != null) app.View.Notify("Privacy options are not available right now.");
            });
        }
    }
}