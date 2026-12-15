export const MARKETPLACE_MEETING_LOCATION_MAX_LENGTH = 250;

export function normalizeMarketplaceMeetingLocation(value) {
  const location = String(value ?? '').trim();
  if (!location) throw new Error('Meeting location is required.');
  if (location.length > MARKETPLACE_MEETING_LOCATION_MAX_LENGTH) {
    throw new Error(`Meeting location cannot exceed ${MARKETPLACE_MEETING_LOCATION_MAX_LENGTH} characters.`);
  }
  return location;
}

export function marketplaceMeetingLocationLength(value) {
  return String(value ?? '').length;
}
