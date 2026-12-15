"use strict";

/**
 * Architecture C
 * Deterministic Company Normalization Engine
 * Version: 1.0.0
 *
 * No AI dependencies.
 * No external API calls.
 * No fabricated company information.
 */

const NORMALIZER_VERSION = "1.0.0";

function normalizeCompany(input) {
  if (
    !input ||
    typeof input !== "object" ||
    Array.isArray(input)
  ) {
    throw new TypeError("Company input must be an object.");
  }

  const original = structuredClone(input);
  const transformations = [];
  const warnings = [];

  function record(field, before, after) {
    if (!Object.is(before, after)) {
      transformations.push({
        field,
        before,
        after
      });
    }

    return after;
  }

  function warn(field, code, message) {
    warnings.push({ field, code, message });
  }

  function normalizeText(value, field) {
    if (value === null || value === undefined) {
      return record(field, value, null);
    }

    if (typeof value !== "string") {
      warn(field, "INVALID_TYPE", "Expected text.");
      return record(field, value, null);
    }

    const cleaned = value.trim().replace(/\s+/g, " ");

    if (
      cleaned === "" ||
      /^(unknown|n\/a|not available|null)$/i.test(cleaned)
    ) {
      return record(field, value, null);
    }

    return record(field, value, cleaned);
  }

  function normalizeCount(value, field) {
    if (
      value === null ||
      value === undefined ||
      (
        typeof value === "string" &&
        /^(|unknown|n\/a|not available|null)$/i.test(value.trim())
      )
    ) {
      return record(field, value, null);
    }

    let candidate = value;

    if (typeof value === "string") {
      const cleaned = value.trim();

      if (/^(?:\d+|\d{1,3}(?:,\d{3})+)$/.test(cleaned)) {
        candidate = Number(cleaned.replace(/,/g, ""));
      }
    }

    if (
      !Number.isSafeInteger(candidate) ||
      candidate < 0
    ) {
      warn(
        field,
        "INVALID_OR_AMBIGUOUS_COUNT",
        "Count cannot be established as an exact non-negative integer."
      );

      return record(field, value, null);
    }

    return record(field, value, candidate);
  }

  function normalizeCountry(value) {
    const field = "country";

    if (
      value === null ||
      value === undefined ||
      (
        typeof value === "string" &&
        /^(|unknown|n\/a|not available|null)$/i.test(value.trim())
      )
    ) {
      return record(field, value, null);
    }

    if (typeof value !== "string") {
      warn(field, "INVALID_COUNTRY", "Expected country text.");
      return record(field, value, null);
    }

    const cleaned = value.trim().toUpperCase();

    const aliases = {
      "UNITED STATES": "US",
      "UNITED STATES OF AMERICA": "US",
      "USA": "US",
      "U.S.A.": "US",
      "U.S.": "US",
      "CANADA": "CA",
      "UNITED KINGDOM": "GB",
      "UK": "GB"
    };

    if (Object.hasOwn(aliases, cleaned)) {
      return record(field, value, aliases[cleaned]);
    }

    if (/^[A-Z]{2}$/.test(cleaned)) {
      return record(field, value, cleaned);
    }

    warn(
      field,
      "UNRECOGNIZED_COUNTRY",
      "Country requires further verification."
    );

    return record(field, value, null);
  }

  function normalizeWebsite(value) {
    const field = "website";

    if (
      value === null ||
      value === undefined ||
      (
        typeof value === "string" &&
        /^(|unknown|n\/a|not available|null)$/i.test(value.trim())
      )
    ) {
      return record(field, value, null);
    }

    if (typeof value !== "string") {
      warn(field, "INVALID_WEBSITE", "Expected website text.");
      return record(field, value, null);
    }

    let candidate = value.trim();

    if (!/^[a-z][a-z0-9+.-]*:/i.test(candidate)) {
      candidate = `https://${candidate}`;
    }

    try {
      if (/\s/.test(candidate)) {
        throw new Error("Unexpected whitespace.");
      }

      const url = new URL(candidate);

      if (
        !["http:", "https:"].includes(url.protocol) ||
        !url.hostname.includes(".") ||
        url.username ||
        url.password
      ) {
        throw new Error("Unsupported website.");
      }

      const normalized =
        url.pathname === "/" &&
        !url.search &&
        !url.hash
          ? url.origin
          : url.href;

      return record(field, value, normalized);

    } catch {
      warn(
        field,
        "INVALID_WEBSITE",
        "Website could not be safely normalized."
      );

      return record(field, value, null);
    }
  }

  const company = {
    name: normalizeText(input.name, "name"),
    website: normalizeWebsite(input.website),
    industry: normalizeText(input.industry, "industry"),
    employee_count: normalizeCount(
      input.employee_count,
      "employee_count"
    ),
    location_count: normalizeCount(
      input.location_count,
      "location_count"
    ),
    country: normalizeCountry(input.country)
  };

  if (company.name === null) {
    warn(
      "name",
      "MISSING_COMPANY_NAME",
      "Company name is required."
    );
  }

  return {
    normalizer_version: NORMALIZER_VERSION,
    original,
    company,
    transformations,
    warnings,
    requires_review: warnings.length > 0
  };
}

module.exports = {
  normalizeCompany,
  NORMALIZER_VERSION
};
