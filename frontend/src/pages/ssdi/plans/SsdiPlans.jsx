import { useNavigate, useSearchParams } from "react-router-dom";
import SubscriptionPlansGrid from "../../../components/plans/SubscriptionPlansGrid";
import { isValidPlanId } from "../../../utils/planNavigation";
import "../../../styles/plans.css";

export default function SsdiPlans() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const rawPlan = (searchParams.get("plan") || "").toLowerCase();
  const highlightedPlanId = isValidPlanId(rawPlan) ? rawPlan : "";
  const returnTo = searchParams.get("returnTo") || "";

  const handleSelectPlan = (plan) => {
    if (!returnTo) return;
    const separator = returnTo.includes("?") ? "&" : "?";
    navigate(`${returnTo}${separator}plan=${plan.id}`, {
      state: { selectedPlanId: plan.id },
    });
  };

  return (
    <div className="page ssdi-plans-page">
      <header className="ssdi-plans-header">
        <div>
          <h2>Subscription Plans</h2>
          <p className="muted">
            Pricing tiers for repo companies — pay per user on Free, or choose a
            plan with user limits.
          </p>
        </div>
      </header>

      {highlightedPlanId && (
        <p className="ssdi-plans-selected-banner" role="status">
          Viewing <strong>{highlightedPlanId}</strong> plan — highlighted below.
          {returnTo && " Click “Use plan” on that card to apply it."}
        </p>
      )}

      <SubscriptionPlansGrid
        highlightedPlanId={highlightedPlanId}
        returnTo={returnTo}
        plansBasePath="/ssdi/plans"
        onSelectPlan={returnTo ? handleSelectPlan : undefined}
      />
    </div>
  );
}
