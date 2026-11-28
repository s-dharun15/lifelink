export interface VolunteerMatchInput {
  volunteerDistrict: string;
  volunteerSkills: string[];
  preferredCategories: string[];
  isAvailable: boolean;
  serviceRadiusKm: number;
}

export interface RequestMatchInput {
  requestDistrict: string;
  requiredSkills: string[];
  categorySlug: string;
  estimatedDistanceKm?: number;
}

export interface MatchBreakdown {
  totalScore: number;
  skillsScore: number;
  locationScore: number;
  availabilityScore: number;
  categoryScore: number;
  reasons: string[];
}

/**
 * LifeLink Transparent Weighted Matching Algorithm (Part 7.1)
 * S = 0.35K + 0.30L + 0.25A + 0.10C (each factor normalized 0-100)
 */
export function calculateMatchScore(
  volunteer: VolunteerMatchInput,
  request: RequestMatchInput
): MatchBreakdown {
  const reasons: string[] = [];

  // 1. Skills Match (K: 0 - 100)
  let skillsScore = 70; // Baseline when request specifies no mandatory skills
  if (request.requiredSkills.length > 0) {
    const normalizedVolSkills = new Set(volunteer.volunteerSkills.map((s) => s.toLowerCase()));
    const matched = request.requiredSkills.filter((s) =>
      normalizedVolSkills.has(s.toLowerCase())
    );
    skillsScore = Math.round((matched.length / request.requiredSkills.length) * 100);
    if (matched.length > 0) {
      reasons.push(`Matches ${matched.length}/${request.requiredSkills.length} skills`);
    }
  } else {
    reasons.push("General volunteer skills eligible");
  }

  // 2. Location Suitability (L: 0 - 100)
  let locationScore = 20;
  if (volunteer.volunteerDistrict.toLowerCase() === request.requestDistrict.toLowerCase()) {
    const dist = request.estimatedDistanceKm ?? 5;
    if (dist <= volunteer.serviceRadiusKm) {
      locationScore = Math.max(70, Math.round(100 - (dist / volunteer.serviceRadiusKm) * 30));
      reasons.push(`Within ${volunteer.serviceRadiusKm}km radius in ${request.requestDistrict}`);
    } else {
      locationScore = 50;
      reasons.push(`Same district (${request.requestDistrict})`);
    }
  }

  // 3. Availability Match (A: 0 - 100)
  const availabilityScore = volunteer.isAvailable ? 100 : 15;
  if (volunteer.isAvailable) reasons.push("Available now");

  // 4. Category Preference (C: 0 - 100)
  const categoryMatched = volunteer.preferredCategories.includes(request.categorySlug);
  const categoryScore = categoryMatched ? 100 : 40;
  if (categoryMatched) reasons.push("Preferred category");

  const totalScore = Math.round(
    0.35 * skillsScore +
      0.30 * locationScore +
      0.25 * availabilityScore +
      0.10 * categoryScore
  );

  return {
    totalScore,
    skillsScore,
    locationScore,
    availabilityScore,
    categoryScore,
    reasons,
  };
}
