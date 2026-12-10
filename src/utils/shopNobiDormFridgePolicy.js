export const DormFridgePolicies = [
  {
    id: 'smu',
    name: 'SMU',
    scope: 'Residential Commons, fraternity houses, university-owned apartments, and upper-division housing',
    maxCapacity: 4.5,
    unitLimit: 'One mini-fridge per room.',
    source: 'https://www.smu.edu/studentaffairs/housing/current-resident/policies-procedures',
  },
  {
    id: 'tufts',
    name: 'Tufts',
    scope: 'Student-owned units in traditional residence halls',
    minCapacity: 3.3,
    maxCapacity: 4.1,
    unitLimit: 'The policy does not allow a separate student-owned microwave.',
    source: 'https://students.tufts.edu/residential-life-and-learning/vendor-information',
  },
];

export const DormFridgeExamples = [
  { model: 'Avanti RA31B3S', capacity: 3.1, variantId: '6b89101b-a135-418a-9e3d-8193ced17fa8' },
  { model: 'Avanti RMX45B3S', capacity: 4.5, variantId: 'd448191b-8910-4927-a538-4db33e17ae6f' },
];

export function checkDormFridgeCapacity(campusId, input) {
  const policy = DormFridgePolicies.find(campus => campus.id === campusId);
  if (!policy || typeof input !== 'string' || !/^\d+(?:\.\d+)?$/.test(input.trim())) return null;
  const capacity = Number(input);
  if (!Number.isFinite(capacity) || capacity <= 0) return null;

  let result = 'within';
  if (capacity > policy.maxCapacity) result = 'above';
  else if (policy.minCapacity !== undefined && capacity < policy.minCapacity) result = 'below';
  return { capacity, policy, result };
}

export const DormFridgePath = '/tools/dorm-fridge-capacity';
export const DormFridgeCategory = 'gray-refrigerators';
export const DormFridgeTags = {
  utm_source: 'dorm_capacity', utm_medium: 'housing_policy_checker',
  utm_campaign: 'dorm_fridge_capacity_policy_20261210',
};
export const DormFridgeEntry = DormFridgePath + '?' + new URLSearchParams({
  ...DormFridgeTags, utm_source: 'shop_nobi', utm_medium: 'refrigerator_category',
});
export const DormFridgeReturnPath = '/shop/s/' + DormFridgeCategory + '?' + new URLSearchParams(DormFridgeTags);
export const DormFridgeSeo = {
  path: DormFridgePath,
  title: 'Dorm mini-fridge capacity checker for SMU and Tufts | Shop Nobi',
  description: 'Check a mini-fridge capacity against published SMU and Tufts residence hall limits before you buy.',
  schema: {
    '@context': 'https://schema.org', '@type': 'WebApplication', name: 'Dorm mini-fridge capacity checker',
    url: 'https://nobi.ai' + DormFridgePath, operatingSystem: 'Web', applicationCategory: 'ShoppingApplication',
  },
};

export function dormFridgeItemPath(variantId) {
  return '/shop/item/' + variantId + '?' + new URLSearchParams(DormFridgeTags);
}
