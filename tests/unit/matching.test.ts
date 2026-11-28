import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { calculateMatchScore } from "../../src/lib/matching/score";


describe("LifeLink Smart Matching Engine (S = 0.35K + 0.30L + 0.25A + 0.10C)", () => {
  it("gives a high match score when skills, district, availability, and category align", () => {
    const result = calculateMatchScore(
      {
        volunteerDistrict: "Chennai",
        volunteerSkills: ["Food Distribution", "Driving"],
        preferredCategories: ["food", "elderly-care"],
        isAvailable: true,
        serviceRadiusKm: 15,
      },
      {
        requestDistrict: "Chennai",
        requiredSkills: ["Food Distribution"],
        categorySlug: "food",
        estimatedDistanceKm: 4,
      }
    );

    assert.ok(result.totalScore >= 90);
    assert.equal(result.skillsScore, 100);
    assert.equal(result.availabilityScore, 100);
  });

  it("penalizes score appropriately when volunteer is unavailable and in another district", () => {
    const result = calculateMatchScore(
      {
        volunteerDistrict: "Madurai",
        volunteerSkills: ["Teaching"],
        preferredCategories: ["education"],
        isAvailable: false,
        serviceRadiusKm: 10,
      },
      {
        requestDistrict: "Chennai",
        requiredSkills: ["First Aid Certification", "Driving"],
        categorySlug: "disaster-relief",
      }
    );

    assert.ok(result.totalScore < 20);
    assert.equal(result.skillsScore, 0);
  });
});
import { containsSensitivePII } from "../../src/lib/safety/piiGuard";

describe("LifeLink DPDP Privacy & PII Guard", () => {
  it("flags Indian 10-digit mobile numbers and 12-digit Aadhaar patterns", () => {
    assert.equal(containsSensitivePII("Call me at 9876543210").hasPII, true);
    assert.equal(containsSensitivePII("ID 1234 5678 9012").hasPII, true);
  });

  it("allows clean community descriptions", () => {
    assert.equal(
      containsSensitivePII("Need 3 volunteers for Sunday food kit distribution in Adyar").hasPII,
      false
    );
  });
});

