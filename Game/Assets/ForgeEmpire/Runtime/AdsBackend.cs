using System;

namespace ForgeEmpire
{
    // Seam over the ad SDK. The AdMob implementation only exists in Android players; the Editor, Windows builds and tests get this no-op.
    internal interface IAdsBackend
    {
        bool Supported { get; }
        bool CanRequestAds { get; }
        bool PrivacyOptionsRequired { get; }
        bool InterstitialReady { get; }
        bool RewardedReady { get; }
        // Gathers consent first, then initializes the SDK and preloads ads. Never requests an ad before consent allows it.
        void Begin();
        bool ShowInterstitial(Action closed);
        bool ShowRewarded(Action<bool> closed);
        void ShowPrivacyOptions(Action<string> finished);
        void Tick(float realtime);
    }

    internal sealed class NullAdsBackend : IAdsBackend
    {
        public bool Supported { get { return false; } }
        public bool CanRequestAds { get { return false; } }
        public bool PrivacyOptionsRequired { get { return false; } }
        public bool InterstitialReady { get { return false; } }
        public bool RewardedReady { get { return false; } }
        public void Begin() { }
        public bool ShowInterstitial(Action closed) { return false; }
        public bool ShowRewarded(Action<bool> closed) { return false; }
        public void ShowPrivacyOptions(Action<string> finished) { if (finished != null) finished(null); }
        public void Tick(float realtime) { }
    }
}