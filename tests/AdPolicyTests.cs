using System;
using System.Text.Json;
using ForgeEmpire;

internal static class AdPolicyTests
{
    static readonly JsonSerializerOptions Json = new JsonSerializerOptions { IncludeFields = true };
    static void Check(bool ok, string message) { if (!ok) throw new Exception(message); }
    static long Minutes(double m) { return (long)(m * 60 * TimeSpan.TicksPerSecond); }
    static readonly long Noon = new DateTime(2026, 11, 3, 12, 0, 0, DateTimeKind.Utc).Ticks;

    public static void Run(Action<string, Action> test)
    {
        test("interstitials wait four minutes of play and respect the three minute gap", delegate
        {
            var s = new WorkshopState();
            Check(!AdPolicy.CanShowInterstitial(s, Noon), "no ad on a brand new install");
            for (int i = 0; i < 200; i++) AdPolicy.AddPlayTime(s, 1);
            Check(!AdPolicy.CanShowInterstitial(s, Noon), "no ad before 4 minutes of play");
            for (int i = 0; i < 40; i++) AdPolicy.AddPlayTime(s, 1);
            Check(AdPolicy.CanShowInterstitial(s, Noon), "first ad allowed at 4 minutes of play");
            AdPolicy.RecordInterstitial(s, Noon);
            Check(!AdPolicy.CanShowInterstitial(s, Noon + Minutes(2.9)), "minimum gap is 3 minutes");
            Check(AdPolicy.CanShowInterstitial(s, Noon + Minutes(3.01)), "ad allowed again after the gap");
        });

        test("play time input is capped per frame and ignores invalid values", delegate
        {
            var s = new WorkshopState();
            AdPolicy.AddPlayTime(s, 9999);
            Check(s.AdPlaySeconds == 5, "one stalled frame adds at most 5 seconds");
            AdPolicy.AddPlayTime(s, double.NaN);AdPolicy.AddPlayTime(s, -4);AdPolicy.AddPlayTime(s, double.PositiveInfinity);
            Check(s.AdPlaySeconds == 5, "invalid time is ignored");
            AdPolicy.AddPlayTime(null, 1);
        });

        test("at most six interstitials per day and the counter resets on a new day", delegate
        {
            var s = new WorkshopState { AdPlaySeconds = 10000 };
            long now = Noon;
            for (int i = 0; i < AdPolicy.MaxInterstitialsPerDay; i++)
            {
                Check(AdPolicy.CanShowInterstitial(s, now), "ad " + (i + 1) + " allowed");
                AdPolicy.RecordInterstitial(s, now);
                now += Minutes(3.5);
            }
            Check(AdPolicy.InterstitialsToday(s, now) == 6, "six counted");
            Check(!AdPolicy.CanShowInterstitial(s, now), "seventh ad blocked the same day");
            now = Noon + TimeSpan.TicksPerDay;
            Check(AdPolicy.InterstitialsToday(s, now) == 0, "new day resets the count");
            Check(AdPolicy.CanShowInterstitial(s, now), "ads allowed the next day");
        });

        test("remove ads blocks interstitials and a backwards clock never locks ads", delegate
        {
            var s = new WorkshopState { AdPlaySeconds = 10000, RemoveAdsOwned = true };
            Check(!AdPolicy.CanShowInterstitial(s, Noon), "owned remove-ads shows no interstitial");
            s.RemoveAdsOwned = false;
            s.LastInterstitialUtc = Noon + TimeSpan.TicksPerDay * 30;
            Check(AdPolicy.CanShowInterstitial(s, Noon), "last ad in the future does not block");
            Check(!AdPolicy.CanShowInterstitial(null, Noon), "null state is safe");
        });

        test("rewarded ads use a ten minute cooldown that remove-ads does not change", delegate
        {
            var s = new WorkshopState { RemoveAdsOwned = true };
            Check(AdPolicy.RewardedCooldownRemaining(s, Noon) == 0, "ready on a fresh save");
            AdPolicy.RecordRewarded(s, Noon);
            double left = AdPolicy.RewardedCooldownRemaining(s, Noon + Minutes(4));
            Check(Math.Abs(left - 360) < .001, "six minutes left after four");
            Check(AdPolicy.RewardedCooldownRemaining(s, Noon + Minutes(10)) == 0, "ready after ten minutes");
            Check(AdPolicy.RewardedCooldownRemaining(s, Noon - Minutes(5)) == 0, "clock rollback does not lock rewards");
            Check(AdPolicy.RewardedBonusSeconds == 1800, "bonus is 30 minutes");
        });

        test("monetization fields default safely and survive an older save", delegate
        {
            string old = "{\"Gold\":12,\"Levels\":[1,1,1,1]}";
            var s = JsonSerializer.Deserialize<WorkshopState>(old, Json);
            Check(!s.RemoveAdsOwned && s.AdPlaySeconds == 0 && s.LastInterstitialUtc == 0 && s.LastRewardedUtc == 0, "old save has no purchase");
            s.RemoveAdsOwned = true;s.AdPlaySeconds = 301.5;s.InterstitialsToday = 2;
            var back = JsonSerializer.Deserialize<WorkshopState>(JsonSerializer.Serialize(s, Json), Json);
            Check(back.RemoveAdsOwned && back.AdPlaySeconds == 301.5 && back.InterstitialsToday == 2, "entitlement round trips");
        });

        test("production bonus only fast-forwards production and needs an active worker", delegate
        {
            var idle = new WorkshopSimulation(new WorkshopState());
            Check(!idle.CanBoostProduction, "nothing is producing");
            idle.BoostProduction(1800);
            Check(idle.State.Ore == 0 && idle.State.TotalMined == 0, "idle workshop gets nothing");
            var state = new WorkshopState();
            state.Automated[0] = true;
            var sim = new WorkshopSimulation(state);
            Check(sim.CanBoostProduction, "hired miner can be boosted");
            double clock = sim.State.SimulationTime;
            sim.BoostProduction(AdPlaySecondsBonus());
            Check(sim.State.TotalMined > 100, "30 minutes of mining happened: " + sim.State.TotalMined);
            Check(sim.State.SimulationTime == clock, "bonus does not advance the game clock");
            Check(!sim.State.Campaign.Battle.Active, "bonus never starts or advances an expedition");
        });
    }

    static double AdPlaySecondsBonus() { return AdPolicy.RewardedBonusSeconds; }
}