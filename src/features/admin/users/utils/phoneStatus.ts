export function phoneStatusLabel(status?: string): string {
  switch (status) {
    case "sms_verified": return "Verified through SMS";
    case "automatically_accepted": return "Automatically accepted";
    case "required": return "Verification required";
    default: return "Verification pending";
  }
}
