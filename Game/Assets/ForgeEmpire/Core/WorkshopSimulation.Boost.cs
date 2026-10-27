using System;

namespace ForgeEmpire
{
    public sealed partial class WorkshopSimulation
    {
        // A boost only helps while something is producing or a worker will start jobs by itself.
        public bool CanBoostProduction
        {
            get
            {
                for (int i = 0; i < StationCount; i++)
                    if (State.Running[i] || (State.Automated[i] && !State.AutomationPaused[i])) return true;
                return false;
            }
        }

        // Fast-forwards production only. Expeditions, saga fights and the clock are deliberately left alone.
        public void BoostProduction(double seconds)
        {
            if (!Finite(seconds) || seconds <= 0 || !CanBoostProduction) return;
            AdvanceProduction(Math.Min(seconds, OfflineLimit));
        }
    }
}