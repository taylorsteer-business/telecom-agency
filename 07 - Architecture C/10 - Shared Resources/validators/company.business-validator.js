"use strict";

/**
 * Architecture C
 * Deterministic Company Business Logic Validator
 * Version: 1.0.0
 *
 * Requires successful structural validation
 * before execution.
 *
 * No AI dependencies.
 * No external API calls.
 * No input modification.
 */

const BUSINESS_VALIDATOR_VERSION = "1.0.0";

const SUPPORTED_EVIDENCE_FIELDS = Object.freeze([
  "company.name",
  "company.website",
  "company.industry",
  "company.employee_count",
  "company.location_count",
  "company.country"
]);

function validateCompanyBusinessRules(record) {
  const errors = [];
  const warnings = [];

  function error(code, path, message) {
    errors.push({ code, path, message });
  }

  function warn(code, path, message) {
    warnings.push({ code, path, message });
  }

  function result() {
    return {
      business_validator_version:
        BUSINESS_VALIDATOR_VERSION,
      valid: errors.length === 0,
      requires_review:
        errors.length > 0 || warnings.length > 0,
      status:
        errors.length > 0
          ? "FAIL"
          : warnings.length > 0
            ? "HOLD"
            : "PASS",
      errors,
      warnings
    };
  }

  // 01 — Defensive input checks

  function isObject(value) {
    return (
      value !== null &&
      typeof value === "object" &&
      !Array.isArray(value)
    );
  }

  if (
    !isObject(record) ||
    !isObject(record.metadata) ||
    !isObject(record.company) ||
    !Array.isArray(record.sources) ||
    !Array.isArray(record.evidence) ||
    !record.sources.every(isObject) ||
    !record.evidence.every(isObject)
  ) {
    error(
      "INVALID_RECORD_STRUCTURE",
      "record",
      "A structurally validated company record is required."
    );

    return result();
  }

  const { metadata, company, sources, evidence } = record;

  // 02 — Timestamp consistency

  const createdAt = Date.parse(metadata.created_at);
  const updatedAt = Date.parse(metadata.updated_at);

  if (
    !Number.isFinite(createdAt) ||
    !Number.isFinite(updatedAt)
  ) {
    error(
      "INVALID_RECORD_TIMESTAMP",
      "metadata",
      "Record timestamps must be valid."
    );
  } else if (updatedAt < createdAt) {
    error(
      "INVALID_TIMESTAMP_ORDER",
      "metadata.updated_at",
      "Update time cannot precede creation time."
    );
  }

  // 03 — Production environment protection

  const isProduction =
    metadata.environment === "PRODUCTION";

  if (
    isProduction &&
    metadata.is_fictional !== false
  ) {
    error(
      "FICTIONAL_PRODUCTION_RECORD",
      "metadata.is_fictional",
      "Fictional records cannot enter production."
    );
  }

  // 04 — Source integrity

  const sourceIds = new Set();
  const sourcesById = new Map();

  sources.forEach((source, index) => {
    const path = `sources[${index}]`;

    if (sourceIds.has(source.source_id)) {
      error(
        "DUPLICATE_SOURCE_ID",
        `${path}.source_id`,
        "Source IDs must be unique."
      );
    } else {
      sourceIds.add(source.source_id);
      sourcesById.set(source.source_id, source);
    }

    if (
      isProduction &&
      source.source_type === "TEST_DATA"
    ) {
      error(
        "TEST_SOURCE_IN_PRODUCTION",
        `${path}.source_type`,
        "Test-data sources cannot enter production."
      );
    }

    if (
      source.source_type === "COMPANY_WEBSITE" &&
      !source.source_url
    ) {
      error(
        "MISSING_WEBSITE_SOURCE_URL",
        `${path}.source_url`,
        "Website sources must include a source URL."
      );
    }
  });

  // 05 — Evidence integrity

  const evidenceIds = new Set();

  evidence.forEach((item, index) => {
    const path = `evidence[${index}]`;

    if (evidenceIds.has(item.evidence_id)) {
      error(
        "DUPLICATE_EVIDENCE_ID",
        `${path}.evidence_id`,
        "Evidence IDs must be unique."
      );
    }

    evidenceIds.add(item.evidence_id);

    if (!sourceIds.has(item.source_id)) {
      error(
        "ORPHANED_EVIDENCE",
        `${path}.source_id`,
        "Evidence must reference an existing source."
      );
    }

    if (
      !SUPPORTED_EVIDENCE_FIELDS.includes(
        item.field_path
      )
    ) {
      error(
        "UNSUPPORTED_EVIDENCE_FIELD",
        `${path}.field_path`,
        "Evidence references an unsupported company field."
      );
    }

    if (
      isProduction &&
      item.verification_status === "FICTIONAL"
    ) {
      error(
        "FICTIONAL_EVIDENCE_IN_PRODUCTION",
        `${path}.verification_status`,
        "Fictional evidence cannot enter production."
      );
    }

    if (
      item.verification_status === "CONFLICTING"
    ) {
      warn(
        "CONFLICTING_EVIDENCE",
        `${path}.verification_status`,
        "Conflicting evidence requires resolution."
      );
    }

    const source = sourcesById.get(item.source_id);

    if (
      source &&
      source.source_type === "TEST_DATA" &&
      item.verification_status === "VERIFIED"
    ) {
      error(
        "VERIFIED_TEST_EVIDENCE",
        `${path}.verification_status`,
        "Test data cannot be classified as verified evidence."
      );
    }

    if (
      item.verification_status === "VERIFIED" &&
      SUPPORTED_EVIDENCE_FIELDS.includes(
        item.field_path
      )
    ) {
      const field = item.field_path.split(".")[1];

      if (
        company[field] === null ||
        company[field] === undefined
      ) {
        warn(
          "VERIFIED_EVIDENCE_WITHOUT_FIELD_VALUE",
          `${path}.field_path`,
          "Verified evidence references an unknown company value."
        );
      }
    }
  });

  // 06 — Company identity and completeness

  if (
    typeof company.name !== "string" ||
    company.name.trim() === ""
  ) {
    error(
      "MISSING_COMPANY_IDENTITY",
      "company.name",
      "A non-empty company name is required."
    );
  }

  if (isProduction) {
    if (!company.website) {
      warn(
        "MISSING_COMPANY_WEBSITE",
        "company.website",
        "Company website requires further investigation."
      );
    }

    if (!company.country) {
      warn(
        "MISSING_COMPANY_COUNTRY",
        "company.country",
        "Company country requires further investigation."
      );
    }

    if (sources.length === 0) {
      warn(
        "NO_PRODUCTION_SOURCES",
        "sources",
        "Production records require supporting sources."
      );
    }

    if (evidence.length === 0) {
      warn(
        "NO_PRODUCTION_EVIDENCE",
        "evidence",
        "Production records require supporting evidence."
      );
    }
  }

  // 07 — Final business logic classification

  return result();
}

module.exports = {
  validateCompanyBusinessRules,
  BUSINESS_VALIDATOR_VERSION,
  SUPPORTED_EVIDENCE_FIELDS
};
