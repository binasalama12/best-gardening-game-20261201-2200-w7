// Day / season calendar. A season lasts 7 days, then rolls on.
import { SEASONS, DAYS_PER_SEASON } from './config.js';

export function createCalendar(startDay = 1) {
  return { totalDay: startDay };
}
export function seasonIndex(cal) { return Math.floor((cal.totalDay - 1) / DAYS_PER_SEASON) % SEASONS.length; }
export function seasonOf(cal) { return SEASONS[seasonIndex(cal)]; }
export function dayInSeason(cal) { return ((cal.totalDay - 1) % DAYS_PER_SEASON) + 1; }
export function yearOf(cal) { return Math.floor((cal.totalDay - 1) / (DAYS_PER_SEASON * 4)) + 1; }
export function advanceDay(cal) { cal.totalDay += 1; return seasonOf(cal); }
export function setDay(cal, day) { cal.totalDay = day; }
