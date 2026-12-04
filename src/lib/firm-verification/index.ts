export type {
  FirmVerificationStatus,
  FirmRegulatorType,
} from "@/db/schema/firms";
export {
  emailDomain,
  isFreeMailerDomain,
  isFreeMailerEmail,
} from "./free-mailers";
export {
  UK_REGIONS,
  parseRegionsServed,
  serializeRegions,
  deserializeRegions,
  regionLabels,
  type UkRegionId,
} from "./regions";
export {
  validateFirmApplication,
  normalizeCompaniesHouseNumber,
  normalizeRegulatorNumber,
  type FirmApplicationInput,
  type ValidFirmApplication,
} from "./validate";
export { slugifyFirmName, uniqueFirmSlug } from "./slug";
export {
  isCompaniesHouseLookupConfigured,
  lookupCompaniesHouse,
  type CompaniesHouseLookup,
} from "./companies-house";
export {
  isFirmApproved,
  isFirmPending,
  isFirmRejected,
} from "./status";
export { applyForFirm, type ApplyFirmResult } from "./apply";
export {
  checkPartnerAdminAccess,
  isPartnerAdminEmail,
  partnerAdminSecretConfigured,
} from "./admin";
export { listFirmsForAdmin, setFirmVerification } from "./approve";
