using UnityEngine;
using UnityEngine.UI;

namespace ForgeEmpire
{
    // Optional rewarded boost, the one-time Remove ads purchase, and the privacy links.
    public sealed partial class WorkshopView
    {
        const string PrivacyPolicyUrl = "https://fareza777.github.io/anvilora/privacy-policy.html";
        const string BoostReadyText = "Watch ad: +30 min of production";

        public void ShowSupport()
        {
            var p = Page("support", "Optional extras", "Ads & boosts", ShowSupport);
            float y = Paragraph(p, "SupportIntro", "Anvilora is free. Ads only appear between adventures, never during a fight or while you forge. Rewarded ads are always your choice.", 0, ForgeUI.Body, ForgeUI.Cream) + Gap;
            if (app.Ads.Supported)
            {
                y = Paragraph(p, "BoostTitle", "Production boost", y, ForgeUI.Subheading, null, true) + Gap;
                y = Paragraph(p, "BoostHint", "Watch one short ad to instantly collect 30 minutes of work from your running jobs and hired workers. It is never needed for progress and stays available after you remove ads.", y, ForgeUI.Small, ForgeUI.Muted) + Gap;
                y = BoostButton(p, y, true);
            }
            y = StoreSection(p, y);
            EndPage(y);
        }

        static string Clock(double seconds)
        {
            int total = Mathf.CeilToInt((float)seconds);
            return (total / 60) + ":" + (total % 60).ToString("00");
        }

        float BoostButton(Transform p, float y, bool primary)
        {
            if (!app.Ads.Supported) return y;
            var button = WideButton(p, "WatchAdBoost", BoostReadyText, y, () => { app.Ads.RequestBonus(); RefreshDialog(); }, primary);
            var caption = button.GetComponentInChildren<Text>();
            modalRefresh.Add(() =>
            {
                double cooldown;
                var status = app.Ads.Bonus(out cooldown);
                caption.text = status == BonusStatus.Ready ? BoostReadyText
                    : status == BonusStatus.Cooldown ? "Next bonus in " + Clock(cooldown)
                    : status == BonusStatus.Loading ? "Ad loading..."
                    : status == BonusStatus.NoProduction ? "Start a job or hire a worker first"
                    : "Ads are unavailable right now";
                button.interactable = status == BonusStatus.Ready;
            });
            return y + button.GetComponent<RectTransform>().rect.height + Gap;
        }

        float StoreSection(Transform p, float y)
        {
            y = Paragraph(p, "AdsTitle", "Remove ads", y, ForgeUI.Subheading, null, true) + Gap;
            y = Paragraph(p, "AdsHint", "A one-time purchase removes the ads between adventures for good. Optional rewarded ads stay available.", y, ForgeUI.Small, ForgeUI.Muted) + Gap;
            var remove = WideButton(p, "RemoveAds", "Remove ads \u00B7 " + app.Store.PriceText, y, () => app.Store.BuyRemoveAds());
            var caption = remove.GetComponentInChildren<Text>();
            modalRefresh.Add(() =>
            {
                bool owned = app.Sim.State.RemoveAdsOwned;
                caption.text = owned ? "Ads removed" : "Remove ads \u00B7 " + app.Store.PriceText;
                remove.interactable = !owned;
            });
            y += remove.GetComponent<RectTransform>().rect.height + Gap;
            if (app.Store.Supported) y = AddAction(p, "RestorePurchases", "Restore purchases", y, () => app.Store.Restore(), false);
            if (app.Ads.PrivacyOptionsRequired) y = AddAction(p, "PrivacyOptions", "Privacy options", y, () => app.Ads.ShowPrivacyOptions(), false);
            y = AddAction(p, "PrivacyPolicy", "Privacy Policy", y, () => Application.OpenURL(PrivacyPolicyUrl), false);
            return y;
        }
    }
}