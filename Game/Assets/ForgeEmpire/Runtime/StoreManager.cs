using System;
using UnityEngine;
#if UNITY_ANDROID && !UNITY_EDITOR
using System.Collections.Generic;
using UnityEngine.Purchasing;
#endif

namespace ForgeEmpire
{
    // The one-time "Remove ads" purchase. The entitlement lives in the save and is re-checked against Google Play on every start.
    public sealed class StoreManager
    {
        public const string RemoveAdsId = "remove_ads";
        public const string FallbackPrice = "$4.99";
        readonly WorkshopApp app;

        public StoreManager(WorkshopApp owner) { app = owner; }

        public bool Owned { get { return app.Sim.State.RemoveAdsOwned; } }

        void Grant(bool announce)
        {
            if (app.Sim.State.RemoveAdsOwned) return;
            app.Sim.State.RemoveAdsOwned = true;
            app.Save();
            if (announce) app.View.Notify("Ads removed. Thank you for supporting the forge!");
            else app.View.Refresh();
        }

#if UNITY_ANDROID && !UNITY_EDITOR
        StoreController store;
        Product product;
        bool restoring;

        public bool Supported { get { return true; } }
        public string PriceText
        {
            get
            {
                string price = product != null && product.metadata != null ? product.metadata.localizedPriceString : null;
                return string.IsNullOrEmpty(price) ? FallbackPrice : price;
            }
        }

        // Non-blocking: connects in the background and quietly restores an existing purchase.
        public void Begin()
        {
            if (store != null) return;
            try
            {
                store = UnityIAPServices.StoreController();
                store.OnProductsFetched += OnProductsFetched;
                store.OnProductsFetchFailed += failure => Debug.LogWarning("Store products: " + failure.FailureReason);
                store.OnPurchasesFetched += OnPurchasesFetched;
                store.OnPurchasesFetchFailed += failure => { if (restoring) { restoring = false; app.View.Notify("Couldn't reach Google Play. Please try again later."); } };
                store.OnPurchasePending += OnPending;
                store.OnPurchaseConfirmed += OnConfirmed;
                store.OnPurchaseFailed += OnFailed;
                store.OnPurchaseDeferred += order => app.View.Notify("Your purchase is pending. Ads will be removed once it completes.");
                store.OnStoreDisconnected += failure => Debug.LogWarning("Store disconnected: " + failure.Message);
                Connect();
            }
            catch (Exception ex) { store = null; Debug.LogWarning("Store unavailable: " + ex.Message); }
        }

        async void Connect()
        {
            try
            {
                await store.Connect();
                store.FetchProducts(new List<ProductDefinition> { new ProductDefinition(RemoveAdsId, ProductType.NonConsumable) });
            }
            catch (Exception ex) { Debug.LogWarning("Store connection failed: " + ex.Message); }
        }

        static bool IsRemoveAds(Order order)
        {
            if (order == null || order.CartOrdered == null) return false;
            foreach (var item in order.CartOrdered.Items())
                if (item != null && item.Product != null && item.Product.definition != null && item.Product.definition.id == RemoveAdsId) return true;
            return false;
        }

        void OnProductsFetched(List<Product> products)
        {
            foreach (var candidate in products) if (candidate.definition.id == RemoveAdsId) product = candidate;
            if (app.View != null) app.View.Refresh();
            store.FetchPurchases();
        }

        void OnPurchasesFetched(Orders orders)
        {
            bool owned = false;
            foreach (var order in orders.ConfirmedOrders) owned |= IsRemoveAds(order);
            foreach (var order in orders.PendingOrders) owned |= IsRemoveAds(order);
            if (owned) Grant(restoring);
            if (restoring)
            {
                restoring = false;
                if (!owned) app.View.Notify("No previous purchase was found for this Google account.");
            }
        }

        void OnPending(PendingOrder order)
        {
            if (!IsRemoveAds(order)) return;
            Grant(true);
            store.ConfirmPurchase(order);
        }

        void OnConfirmed(Order order)
        {
            if (order is ConfirmedOrder && IsRemoveAds(order)) Grant(false);
            else if (order is FailedOrder && IsRemoveAds(order) && !Owned)
                app.View.Notify("We couldn't confirm your purchase. If Google Play charged you, tap Restore purchases.");
        }

        void OnFailed(FailedOrder order)
        {
            if (order.FailureReason == PurchaseFailureReason.UserCancelled) { app.View.Notify("Purchase cancelled."); return; }
            if (order.FailureReason == PurchaseFailureReason.DuplicateTransaction) { Restore(); return; }
            Debug.LogWarning("Purchase failed: " + order.FailureReason + " " + order.Details);
            app.View.Notify("The purchase could not be completed. Please try again later.");
        }

        public void BuyRemoveAds()
        {
            if (Owned) return;
            if (store == null) { Begin(); app.View.Notify("The store is not ready yet. Please try again in a moment."); return; }
            if (product == null || !product.availableToPurchase)
            {
                Connect();
                app.View.Notify("The store is not ready yet. Please try again in a moment.");
                return;
            }
            store.PurchaseProduct(product);
        }

        public void Restore()
        {
            if (store == null) { Begin(); app.View.Notify("The store is not ready yet. Please try again in a moment."); return; }
            restoring = true;
            store.FetchPurchases();
            app.View.Notify("Checking your purchases...");
        }
#else
        public bool Supported { get { return false; } }
        public string PriceText { get { return FallbackPrice; } }
        public void Begin() { }
        public void BuyRemoveAds() { app.View.Notify("Purchases are available in the Android app."); }
        public void Restore() { app.View.Notify("Purchases are available in the Android app."); }
#endif
    }
}