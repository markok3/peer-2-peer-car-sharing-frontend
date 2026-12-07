/**
 * Backend `UnavailablePeriodResponse`: days a car can't be picked up, from `startDate` up to the day before
 * `endDate`. `endDate` is a return day, so a trip may end on `startDate` or start on `endDate`.
 */
export type UnavailablePeriod = { startDate: string; endDate: string };
