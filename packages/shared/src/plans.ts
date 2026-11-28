export const entitlementVersion = 2;

export const plans = {
  Free:      { price: 0,  sites: 1,  pages: 3,    aiCredits: 0,   seats: 1,  journeys: 0,   acr: 0 },
  Developer: { price: 19, sites: 3,  pages: 300,  aiCredits: 20,  seats: 2,  journeys: 0,   acr: 0 },
  Business:  { price: 49, sites: 10, pages: 1500, aiCredits: 75, seats: 5,  journeys: 30,  acr: 5 },
  Agency:    { price: 99, sites: 30, pages: 5000, aiCredits: 200, seats: 10, journeys: 100, acr: 20 }
} as const;

export type Plan = keyof typeof plans;
export type Feature = 'monitoring' | 'rootCauses' | 'regressions' | 'github' | 'exports' | 'ai' | 'journeys' | 'manualTests' | 'acr' | 'branding' | 'clientPortals';

const minimumPlan: Record<Feature, Plan> = {
  monitoring: 'Developer', rootCauses: 'Developer', regressions: 'Developer',
  github: 'Developer', exports: 'Developer', ai: 'Developer',
  journeys: 'Business', manualTests: 'Business', acr: 'Business',
  branding: 'Agency', clientPortals: 'Agency'
};

const rank: Record<Plan, number> = { Free: 0, Developer: 1, Business: 2, Agency: 3 };

export function planIncludes(plan: Plan, feature: Feature): boolean {
  return rank[plan] >= rank[minimumPlan[feature]];
}
