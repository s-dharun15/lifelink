/**
 * Detects Indian 10-digit mobile numbers (+91 / 6-9 start) and 12-digit Aadhaar patterns
 * to prevent accidental public PII leakage in assistance requests (DPDP Act safeguard).
 */
export function containsSensitivePII(text: string): { hasPII: boolean; reason?: string } {
  const indianPhoneRegex = /(?:\+91[\s-]?)?[6-9]\d{9}\b/;
  const aadhaarRegex = /\b\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/;

  if (indianPhoneRegex.test(text)) {
    return {
      hasPII: true,
      reason: "Please remove phone numbers—LifeLink protects privacy via in-app coordination.",
    };
  }

  if (aadhaarRegex.test(text)) {
    return {
      hasPII: true,
      reason: "Please remove 12-digit ID/Aadhaar numbers from public descriptions.",
    };
  }

  return { hasPII: false };
}
