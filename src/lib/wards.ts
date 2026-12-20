import { isProvince } from "./provinces";
import WARDS from "./wards-data.json";

/**
 * Commune-level units (phường, xã, đặc khu) per province, in effect since 1 July 2025:
 * 3,321 units across the 34 provinces of `PROVINCES`. Source: provinces.open-api.vn (v2),
 * converted to the province names used in this project.
 */
const wardsByProvince = WARDS as Record<string, string[]>;

export function wardsOf(province: string | null | undefined): string[] {
  return isProvince(province) ? (wardsByProvince[province] ?? []) : [];
}

export function isWardOf(province: string | null | undefined, ward: string | null | undefined): boolean {
  return !!ward && wardsOf(province).includes(ward);
}
