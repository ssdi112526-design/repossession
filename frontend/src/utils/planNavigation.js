export function buildPlansUrl(basePath, { planId, returnTo } = {}) {
  const params = new URLSearchParams();
  if (planId) params.set("plan", planId);
  if (returnTo) params.set("returnTo", returnTo);
  const query = params.toString();
  return query ? `${basePath}?${query}` : basePath;
}

export function matchPlanFromKey(plans, planKey) {
  if (!planKey || !Array.isArray(plans)) return null;
  const key = String(planKey).toLowerCase();
  return (
    plans.find((p) => p.name?.toLowerCase() === key) ||
    plans.find((p) => p.code?.toLowerCase() === key) ||
    plans.find((p) => String(p._id) === planKey)
  );
}

export function isValidPlanId(planId) {
  return ["free", "silver", "golden", "platinum"].includes(planId);
}
