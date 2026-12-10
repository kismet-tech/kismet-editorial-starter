"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/contracts-entry.ts
var contracts_entry_exports = {};
__export(contracts_entry_exports, {
  evaluateBookableProductStay: () => evaluateBookableProductStay
});
module.exports = __toCommonJS(contracts_entry_exports);

// src/stay-selection.ts
var DAY_MS = 864e5;
function dayOrdinal(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const timestamp = Date.UTC(year, month - 1, day);
  const parsed = new Date(timestamp);
  if (parsed.getUTCFullYear() !== year || parsed.getUTCMonth() !== month - 1 || parsed.getUTCDate() !== day) {
    return null;
  }
  return timestamp / DAY_MS;
}
function ordinalToDayKey(ordinal) {
  return new Date(ordinal * DAY_MS).toISOString().slice(0, 10);
}
function evaluateBookableProductStay(calendar, selection, maxGuests) {
  if (!selection.checkIn || !selection.checkOut) {
    return { valid: false, reason: "dates_required" };
  }
  if (!Number.isInteger(selection.guests) || selection.guests < 1) {
    return { valid: false, reason: "invalid_guest_count" };
  }
  if (maxGuests != null && selection.guests > maxGuests) {
    return { valid: false, reason: "over_capacity" };
  }
  const checkInOrdinal = dayOrdinal(selection.checkIn);
  const checkOutOrdinal = dayOrdinal(selection.checkOut);
  if (checkInOrdinal == null || checkOutOrdinal == null || checkOutOrdinal <= checkInOrdinal) {
    return { valid: false, reason: "invalid_date_range" };
  }
  const byDate = new Map(calendar.data.map((night) => [night.date, night]));
  const checkInNight = byDate.get(selection.checkIn);
  const checkOutNight = byDate.get(selection.checkOut);
  if (!checkInNight || !checkOutNight) {
    return { valid: false, reason: "outside_calendar" };
  }
  if (!checkInNight.available) {
    return { valid: false, reason: "unavailable_night" };
  }
  if (!checkInNight.checkInAllowed) {
    return { valid: false, reason: "check_in_not_allowed" };
  }
  if (!checkOutNight.checkOutAllowed) {
    return { valid: false, reason: "check_out_not_allowed" };
  }
  const nights = checkOutOrdinal - checkInOrdinal;
  if (nights < (checkInNight.minStay ?? 1)) {
    return { valid: false, reason: "minimum_stay_not_met" };
  }
  const currencies = /* @__PURE__ */ new Set();
  let ratedNights = 0;
  for (let ordinal = checkInOrdinal; ordinal < checkOutOrdinal; ordinal += 1) {
    const night = byDate.get(ordinalToDayKey(ordinal));
    if (!night) return { valid: false, reason: "outside_calendar" };
    if (!night.available) return { valid: false, reason: "unavailable_night" };
    if (night.nightlyRate) {
      currencies.add(night.nightlyRate.currency);
      ratedNights += 1;
    }
  }
  return {
    valid: true,
    nights,
    indicativeRatesComplete: ratedNights === nights && currencies.size === 1,
    currency: currencies.size === 1 ? [...currencies][0] : null
  };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  evaluateBookableProductStay
});
