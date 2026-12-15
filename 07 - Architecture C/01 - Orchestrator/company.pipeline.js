"use strict";

/**
 * Architecture C
 * Integrated Company Processing Pipeline
 * Version: 1.0.0
 *
 * Deterministic execution.
 * Fail-closed architecture.
 * No AI dependencies.
 * No external API calls.
 * No fabricated evidence.
 */

const {
  normalizeCompany
} = require(
  "../10 - Shared Resources/normalizers/company.normalizer.js"
);

const {
  validateCompany
} = require(
  "../10 - Shared Resources/validators/company.validator.js"
);

const {
  validateCompanyBusinessRules
} = require(
  "../10 - Shared Resources/validators/company.business-validator.js"
);

const PIPELINE_VERSION = "1.0.0";
const SCHEMA_VERSION = "1.0.0";

// 01 — Shared utilities

function isObject(value) {
  return (
    value !== null &&
    typeof value === "object" &&
    !Array.isArray(value)
  );
}

function createResult() {
  return {
    pipeline_version: PIPELINE_VERSION,
    status: "FAIL",
    valid: false,
    requires_review: true,
    eligible_for_next_stage: false,
    completed_stages: [],
    failed_stage: null,
    record: null,
    diagnostics: {
      normalization: null,
      structural_validation: null,
      business_validation: null
    },
    errors: [],
    warnings: []
  };
}

// 02 — Record assembly

function assembleCompanyRecord(input, company) {
  return {
    schema_version: SCHEMA_VERSION,
    record_id: input.record_id,
    metadata: structuredClone(input.metadata),
    company: structuredClone(company),
    sources: structuredClone(
      input.sources === undefined
        ? []
        : input.sources
    ),
    evidence: structuredClone(
      input.evidence === undefined
        ? []
        : input.evidence
    ),
    industry_extensions: structuredClone(
      input.industry_extensions === undefined
        ? {}
        : input.industry_extensions
    )
  };
}

// 03 — Integrated processing

function processCompany(input) {
  const result = createResult();
  let currentStage = "INPUT_VALIDATION";

  function fail(code, message) {
    result.status = "FAIL";
    result.valid = false;
    result.requires_review = true;
    result.eligible_for_next_stage = false;
    result.failed_stage = currentStage;

    result.errors.push({
      stage: currentStage,
      code,
      message
    });

    return result;
  }

  try {
    // Stage 01 — Input protection

    if (!isObject(input)) {
      return fail(
        "INVALID_PIPELINE_INPUT",
        "Pipeline input must be an object."
      );
    }

    if (!isObject(input.company)) {
      return fail(
        "INVALID_COMPANY_INPUT",
        "Company input must be an object."
      );
    }

    if (!isObject(input.metadata)) {
      return fail(
        "INVALID_METADATA",
        "Explicit record metadata is required."
      );
    }

    if (
      typeof input.record_id !== "string" ||
      input.record_id.trim() === ""
    ) {
      return fail(
        "INVALID_RECORD_ID",
        "An explicit record ID is required."
      );
    }

    result.completed_stages.push(currentStage);

    // Stage 02 — Normalization

    currentStage = "NORMALIZATION";

    const normalized = normalizeCompany(
      input.company
    );

    if (
      !isObject(normalized) ||
      !isObject(normalized.company) ||
      !Array.isArray(normalized.warnings) ||
      !Array.isArray(normalized.transformations) ||
      typeof normalized.requires_review !== "boolean" ||
      normalized.requires_review !==
        (normalized.warnings.length > 0)
    ) {
      return fail(
        "INVALID_NORMALIZER_RESPONSE",
        "Normalizer returned an unexpected result."
      );
    }

    result.diagnostics.normalization = {
      normalizer_version:
        normalized.normalizer_version,
      transformations:
        normalized.transformations,
      warnings:
        normalized.warnings,
      requires_review:
        normalized.requires_review
    };

    result.warnings.push(
      ...normalized.warnings.map(warning => ({
        ...warning,
        stage: currentStage
      }))
    );

    result.completed_stages.push(currentStage);

    // Stage 03 — Record assembly

    currentStage = "RECORD_ASSEMBLY";

    result.record = assembleCompanyRecord(
      input,
      normalized.company
    );

    result.completed_stages.push(currentStage);

    // Stage 04 — Structural validation

    currentStage = "STRUCTURAL_VALIDATION";

    const structural = validateCompany(
      result.record
    );

    if (
      !isObject(structural) ||
      typeof structural.valid !== "boolean" ||
      !["PASS", "FAIL"].includes(
        structural.status
      ) ||
      !Array.isArray(structural.errors) ||
      structural.valid !==
        (structural.status === "PASS") ||
      structural.valid !==
        (structural.errors.length === 0)
    ) {
      return fail(
        "INVALID_STRUCTURAL_RESPONSE",
        "Structural validator returned an unexpected result."
      );
    }

    result.diagnostics.structural_validation =
      structural;

    if (structural.status === "FAIL") {
      result.errors.push(
        ...structural.errors.map(error => ({
          ...error,
          stage: currentStage
        }))
      );

      return fail(
        "STRUCTURAL_VALIDATION_FAILED",
        "Company record does not satisfy the data contract."
      );
    }

    result.completed_stages.push(currentStage);

    // Stage 05 — Business logic validation

    currentStage = "BUSINESS_VALIDATION";

    const business = validateCompanyBusinessRules(
      result.record
    );

    if (
      !isObject(business) ||
      typeof business.valid !== "boolean" ||
      typeof business.requires_review !== "boolean" ||
      !["PASS", "HOLD", "FAIL"].includes(
        business.status
      ) ||
      !Array.isArray(business.errors) ||
      !Array.isArray(business.warnings)
    ) {
      return fail(
        "INVALID_BUSINESS_RESPONSE",
        "Business validator returned an unexpected result."
      );
    }

    const expectedBusinessStatus =
      business.errors.length > 0
        ? "FAIL"
        : business.warnings.length > 0
          ? "HOLD"
          : "PASS";

    if (
      business.status !== expectedBusinessStatus ||
      business.valid !==
        (business.errors.length === 0) ||
      business.requires_review !==
        (expectedBusinessStatus !== "PASS")
    ) {
      return fail(
        "INCONSISTENT_BUSINESS_RESPONSE",
        "Business validator returned inconsistent results."
      );
    }

    result.diagnostics.business_validation =
      business;

    result.errors.push(
      ...business.errors.map(error => ({
        ...error,
        stage: currentStage
      }))
    );

    result.warnings.push(
      ...business.warnings.map(warning => ({
        ...warning,
        stage: currentStage
      }))
    );

    if (business.status === "FAIL") {
      return fail(
        "BUSINESS_VALIDATION_FAILED",
        "Company record violates operational rules."
      );
    }

    result.completed_stages.push(currentStage);

    // Stage 06 — Final classification

    currentStage = "FINAL_CLASSIFICATION";

    const requiresReview =
      normalized.requires_review ||
      business.requires_review ||
      business.status === "HOLD" ||
      result.warnings.length > 0;

    result.valid = true;
    result.requires_review = requiresReview;

    result.status = requiresReview
      ? "HOLD"
      : "PASS";

    result.eligible_for_next_stage =
      result.status === "PASS";

    result.completed_stages.push(currentStage);

    return result;

  } catch {
    return fail(
      "UNEXPECTED_PIPELINE_ERROR",
      "An unexpected processing error blocked progression."
    );
  }
}

// 04 — Module exports

module.exports = {
  processCompany,
  PIPELINE_VERSION
};
