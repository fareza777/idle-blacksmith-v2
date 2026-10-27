using System;

namespace ForgeEmpire
{
    // Frequency rules for ads. Pure and clock-free: callers pass UTC ticks, so every rule is covered by the core tests.
    public static class AdPolicy
    {
        public const double FirstInterstitialSeconds = 240;
        public const double InterstitialGapSeconds = 180;
        public const int MaxInterstitialsPerDay = 6;
        public const double RewardedCooldownSeconds = 600;
        public const double RewardedBonusSeconds = 1800;

        // Foreground play time since install. Per-frame input is capped so a stall cannot skip the grace period.
        public static void AddPlayTime(WorkshopState state, double seconds)
        {
            if (state == null || double.IsNaN(seconds) || double.IsInfinity(seconds) || seconds <= 0) return;
            state.AdPlaySeconds = Math.Min(state.AdPlaySeconds + Math.Min(seconds, 5), 1e9);
        }

        public static bool CanShowInterstitial(WorkshopState state, long nowTicks)
        {
            if (state == null || state.RemoveAdsOwned) return false;
            if (state.AdPlaySeconds < FirstInterstitialSeconds) return false;
            long last = state.LastInterstitialUtc;
            // A clock that moved backwards must not lock ads or the gap rule forever.
            if (last > 0 && nowTicks >= last && nowTicks - last < (long)(InterstitialGapSeconds * TimeSpan.TicksPerSecond)) return false;
            return InterstitialsToday(state, nowTicks) < MaxInterstitialsPerDay;
        }

        public static int InterstitialsToday(WorkshopState state, long nowTicks)
        {
            return state != null && state.InterstitialDay == DayOf(nowTicks) ? state.InterstitialsToday : 0;
        }

        public static void RecordInterstitial(WorkshopState state, long nowTicks)
        {
            if (state == null) return;
            int day = DayOf(nowTicks);
            state.InterstitialsToday = (state.InterstitialDay == day ? state.InterstitialsToday : 0) + 1;
            state.InterstitialDay = day;
            state.LastInterstitialUtc = nowTicks;
        }

        public static double RewardedCooldownRemaining(WorkshopState state, long nowTicks)
        {
            if (state == null || state.LastRewardedUtc <= 0 || nowTicks < state.LastRewardedUtc) return 0;
            double left = RewardedCooldownSeconds - (nowTicks - state.LastRewardedUtc) / (double)TimeSpan.TicksPerSecond;
            return left > 0 ? left : 0;
        }

        public static void RecordRewarded(WorkshopState state, long nowTicks)
        {
            if (state != null) state.LastRewardedUtc = nowTicks;
        }

        static int DayOf(long ticks)
        {
            return (int)Math.Min(int.MaxValue, Math.Max(0, ticks / TimeSpan.TicksPerDay));
        }
    }
}