import { useNavigate, useSearchParams } from "react-router-dom";
import SubscriptionPlansGrid from "../../../components/plans/SubscriptionPlansGrid";
import { isValidPlanId } from "../../../utils/planNavigation";
import "../../../styles/plans.css";

export default function RepoPlans() {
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
            View pricing for your repo company. Click a plan to see it highlighted.
          </p>
        </div>
      </header>

      {highlightedPlanId && (
        <p className="ssdi-plans-selected-banner" role="status">
          Viewing <strong>{highlightedPlanId}</strong> plan details — highlighted below.
          {returnTo && " Click the button on that plan to apply it."}
        </p>
      )}

      <SubscriptionPlansGrid
        highlightedPlanId={highlightedPlanId}
        returnTo={returnTo}
        plansBasePath="/plans"
        onSelectPlan={returnTo ? handleSelectPlan : undefined}
      />
    </div>
  );
}
