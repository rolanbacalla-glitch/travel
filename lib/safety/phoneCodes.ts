export interface CountryDialCode {
  iso: string;
  label: string;
  code: string;
}

export const COUNTRY_DIAL_CODES: CountryDialCode[] = [
  { iso: "GB", label: "UK", code: "+44" },
  { iso: "PH", label: "PH", code: "+63" },
  { iso: "US", label: "US / CA", code: "+1" },
  { iso: "AU", label: "AU", code: "+61" },
  { iso: "NZ", label: "NZ", code: "+64" },
  { iso: "IE", label: "IE", code: "+353" },
  { iso: "SG", label: "SG", code: "+65" },
  { iso: "TH", label: "TH", code: "+66" },
  { iso: "MY", label: "MY", code: "+60" },
  { iso: "ID", label: "ID", code: "+62" },
  { iso: "VN", label: "VN", code: "+84" },
  { iso: "JP", label: "JP", code: "+81" },
  { iso: "KR", label: "KR", code: "+82" },
  { iso: "HK", label: "HK", code: "+852" },
  { iso: "TW", label: "TW", code: "+886" },
  { iso: "IN", label: "IN", code: "+91" },
  { iso: "AE", label: "UAE", code: "+971" },
  { iso: "DE", label: "DE", code: "+49" },
  { iso: "FR", label: "FR", code: "+33" },
  { iso: "ES", label: "ES", code: "+34" },
  { iso: "IT", label: "IT", code: "+39" },
  { iso: "NL", label: "NL", code: "+31" },
  { iso: "CH", label: "CH", code: "+41" },
  { iso: "SE", label: "SE", code: "+46" },
  { iso: "NO", label: "NO", code: "+47" },
  { iso: "DK", label: "DK", code: "+45" },
  { iso: "PT", label: "PT", code: "+351" },
];

// Longest codes first so "+353" matches before "+35" / "+3"
const SORTED_CODES = [...COUNTRY_DIAL_CODES].sort(
  (a, b) => b.code.length - a.code.length
);

export function hasInternationalCode(phone: string): boolean {
  return phone.trim().startsWith("+");
}

export function parseInternationalPhone(
  fullPhone: string,
  fallbackCode = "+44"
): { dialCode: string; localNumber: string } {
  const trimmed = fullPhone.trim();
  if (!trimmed) {
    return { dialCode: fallbackCode, localNumber: "" };
  }
  const normalized = trimmed.startsWith("00")
    ? `+${trimmed.slice(2)}`
    : trimmed;

  if (normalized.startsWith("+")) {
    const compact = normalized.replace(/[\s\-()]/g, "");
    for (const entry of SORTED_CODES) {
      if (compact.startsWith(entry.code)) {
        const restRaw = normalized.replace(/\s+/g, " ");
        const stripped = restRaw
          .replace(new RegExp(`^\\${entry.code}[\\s\\-]*`), "")
          .trim();
        return { dialCode: entry.code, localNumber: stripped };
      }
    }
  }
  return { dialCode: fallbackCode, localNumber: trimmed };
}

export function formatInternationalPhone(
  dialCode: string,
  localNumber: string
): string {
  const raw = localNumber.trim();
  if (!raw) return "";

  const cleanDial = dialCode.startsWith("+") ? dialCode : `+${dialCode}`;

  // If user pasted a full international number (+44... or 0044...), avoid double-prefixing
  if (raw.startsWith("+")) {
    return raw.replace(/[^0-9+\s\-()]/g, "").replace(/\s+/g, " ").trim();
  }
  if (raw.startsWith("00")) {
    return `+${raw.slice(2)}`
      .replace(/[^0-9+\s\-()]/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  // Strip a single domestic trunk "0" (e.g. UK 07700 -> 7700, PH 0917 -> 917)
  let cleaned = raw.replace(/[^0-9\s\-()]/g, "").replace(/\s+/g, " ").trim();
  if (cleaned.startsWith("0") && cleaned.replace(/\D/g, "").length >= 7) {
    cleaned = cleaned.replace(/^0[\s\-]*/, "");
  }
  if (!cleaned) return "";
  return `${cleanDial} ${cleaned}`;
}

export function isValidInternationalPhone(formatted: string): boolean {
  const compact = formatted.replace(/[\s\-()]/g, "");
  return /^\+\d{8,15}$/.test(compact);
}
