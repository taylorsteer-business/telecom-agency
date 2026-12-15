"use strict";

/**
 * Architecture C
 * Integrated Company Pipeline Tests
 * Version: 1.0.0
 *
 * No AI dependencies.
 * No external API calls.
 * Fictional test fixtures only.
 */

const test = require("node:test");
const assert = require("node:assert/strict");

const {
  processCompany,
  PIPELINE_VERSION
} = require(
  "../../01 - Orchestrator/company.pipeline.js"
);

const {
  validateCompanyBusinessRules
} = require(
  "../../10 - Shared Resources/validators/company.business-validator.js"
);

// 01 — Test fixtures

function createInput() {
  return {
    record_id: "test-company-001",
    metadata: {
      environment: "TEST",
      is_fictional: true,
      created_at: "2026-12-15T00:00:00Z",
      updated_at: "2026-12-15T00:00:00Z"
    },
    company: {
      name: "Example Manufacturing",
      website: "https://example.com",
      industry: "Manufacturing",
      employee_count: 800,
      location_count: 4,
      country: "US"
    },
    sources: [
      {
        source_id: "source-001",
        source_type: "MANUAL_INPUT",
        source_url: null,
        collected_at: "2026-12-15T00:00:00Z"
      }
    ],
    evidence: [
      {
        evidence_id: "evidence-001",
        source_id: "source-001",
        field_path: "company.employee_count",
        claim: "Company reports 800 employees.",
        verification_status: "UNVERIFIED"
      }
    ],
    industry_extensions: {}
  };
}

function assertBlocked(result) {
  assert.equal(
    result.eligible_for_next_stage,
    false
  );

  assert.equal(
    result.requires_review,
    true
  );
}

function assertFailed(result, stage) {
  assert.equal(result.status, "FAIL");
  assert.equal(result.valid, false);
  assert.equal(result.failed_stage, stage);
  assert.ok(result.errors.length > 0);

  assertBlocked(result);
}

// 02 — Input protection

test("Pipeline 01 - Invalid input is rejected", () => {
  for (const input of [null, undefined, [], "invalid", 42]) {
    assertFailed(
      processCompany(input),
      "INPUT_VALIDATION"
    );
  }
});

test("Pipeline 02 - Missing company is rejected", () => {
  const input = createInput();
  delete input.company;

  assertFailed(
    processCompany(input),
    "INPUT_VALIDATION"
  );
});

test("Pipeline 03 - Missing metadata is rejected", () => {
  const input = createInput();
  delete input.metadata;

  assertFailed(
    processCompany(input),
    "INPUT_VALIDATION"
  );
});

test("Pipeline 04 - Missing record ID is rejected", () => {
  const input = createInput();
  delete input.record_id;

  assertFailed(
    processCompany(input),
    "INPUT_VALIDATION"
  );
});

test("Pipeline 05 - Blank record ID is rejected", () => {
  const input = createInput();
  input.record_id = "   ";

  assertFailed(
    processCompany(input),
    "INPUT_VALIDATION"
  );
});

// 03 — Normalization and assembly

test("Pipeline 06 - Company name is normalized", () => {
  const input = createInput();
  input.company.name = "  Example   Manufacturing  ";

  const result = processCompany(input);

  assert.equal(
    result.record.company.name,
    "Example Manufacturing"
  );

  assert.ok(
    result.completed_stages.includes("NORMALIZATION")
  );
});

test("Pipeline 07 - Numeric strings are normalized", () => {
  const input = createInput();
  input.company.employee_count = "800";
  input.company.location_count = "4";

  const result = processCompany(input);

  assert.equal(
    result.record.company.employee_count,
    800
  );

  assert.equal(
    result.record.company.location_count,
    4
  );
});

test("Pipeline 08 - Country and website are normalized", () => {
  const input = createInput();
  input.company.country = "United States";
  input.company.website = "example.com";

  const result = processCompany(input);

  assert.equal(result.record.company.country, "US");

  assert.equal(
    result.record.company.website,
    "https://example.com"
  );
});

test("Pipeline 09 - Normalization warnings block progression", () => {
  const input = createInput();
  input.company.employee_count = "500-1000";
  input.evidence = [];

  const result = processCompany(input);

  assert.equal(
    result.record.company.employee_count,
    null
  );

  assert.ok(
    result.warnings.some(
      warning => warning.stage === "NORMALIZATION"
    )
  );

  assertBlocked(result);
});

test("Pipeline 10 - Unknown values remain unknown", () => {
  const input = createInput();

  input.company.employee_count = "unknown";
  input.company.website = "N/A";
  input.evidence = [];

  const result = processCompany(input);

  assert.equal(
    result.record.company.employee_count,
    null
  );

  assert.equal(
    result.record.company.website,
    null
  );
});

test("Pipeline 11 - Record assembly preserves supplied information", () => {
  const input = createInput();
  const result = processCompany(input);

  assert.equal(
    result.record.schema_version,
    "1.0.0"
  );

  assert.equal(
    result.record.record_id,
    input.record_id
  );

  assert.deepEqual(
    result.record.metadata,
    input.metadata
  );

  assert.deepEqual(
    result.record.sources,
    input.sources
  );

  assert.deepEqual(
    result.record.evidence,
    input.evidence
  );

  assert.deepEqual(
    result.record.industry_extensions,
    input.industry_extensions
  );
});

test("Pipeline 12 - Optional collections receive empty defaults", () => {
  const input = createInput();

  delete input.sources;
  delete input.evidence;
  delete input.industry_extensions;

  const result = processCompany(input);

  assert.deepEqual(result.record.sources, []);
  assert.deepEqual(result.record.evidence, []);
  assert.deepEqual(result.record.industry_extensions, {});
});

// 04 — Structural safeguards

test("Pipeline 13 - Missing company name fails validation", () => {
  const input = createInput();
  input.company.name = "";

  assertFailed(
    processCompany(input),
    "STRUCTURAL_VALIDATION"
  );
});

test("Pipeline 14 - Invalid timestamp fails validation", () => {
  const input = createInput();
  input.metadata.created_at = "invalid-date";

  assertFailed(
    processCompany(input),
    "STRUCTURAL_VALIDATION"
  );
});

test("Pipeline 15 - Fictional production record is blocked", () => {
  const input = createInput();
  input.metadata.environment = "PRODUCTION";

  assertFailed(
    processCompany(input),
    "STRUCTURAL_VALIDATION"
  );
});

test("Pipeline 16 - Invalid source collection is rejected", () => {
  const input = createInput();
  input.sources = "invalid";

  assertFailed(
    processCompany(input),
    "STRUCTURAL_VALIDATION"
  );
});

test("Pipeline 17 - Structural failure prevents business validation", () => {
  const input = createInput();
  input.metadata.environment = "INVALID";

  const result = processCompany(input);

  assertFailed(result, "STRUCTURAL_VALIDATION");

  assert.equal(
    result.diagnostics.business_validation,
    null
  );

  assert.equal(
    result.completed_stages.includes("BUSINESS_VALIDATION"),
    false
  );
});

// 05 — Business logic safeguards

test("Pipeline 18 - Orphaned evidence blocks progression", () => {
  const input = createInput();

  input.evidence[0].source_id = "missing-source";

  assertFailed(
    processCompany(input),
    "BUSINESS_VALIDATION"
  );
});

test("Pipeline 19 - Duplicate source IDs block progression", () => {
  const input = createInput();

  input.sources.push(
    structuredClone(input.sources[0])
  );

  assertFailed(
    processCompany(input),
    "BUSINESS_VALIDATION"
  );
});

test("Pipeline 20 - Duplicate evidence IDs block progression", () => {
  const input = createInput();

  input.evidence.push(
    structuredClone(input.evidence[0])
  );

  assertFailed(
    processCompany(input),
    "BUSINESS_VALIDATION"
  );
});

test("Pipeline 21 - Reversed record timestamps are rejected", () => {
  const input = createInput();

  input.metadata.updated_at =
    "2026-12-14T00:00:00Z";

  assertFailed(
    processCompany(input),
    "BUSINESS_VALIDATION"
  );
});

test("Pipeline 22 - Production without evidence cannot progress", () => {
  const input = createInput();

  input.metadata.environment = "PRODUCTION";
  input.metadata.is_fictional = false;
  input.sources = [];
  input.evidence = [];

  const result = processCompany(input);

  assertBlocked(result);

  assert.ok(
    ["HOLD", "FAIL"].includes(result.status)
  );
});

test("Pipeline 23 - Conflicting evidence cannot progress", () => {
  const input = createInput();

  input.evidence[0].verification_status =
    "CONFLICTING";

  const result = processCompany(input);

  assertBlocked(result);

  assert.ok(
    ["HOLD", "FAIL"].includes(result.status)
  );
});

// 06 — Integrated classification

test("Pipeline 24 - Clean test record completes every stage", () => {
  const input = createInput();

  input.sources = [];
  input.evidence = [];

  const result = processCompany(input);

  assert.equal(result.status, "PASS");
  assert.equal(result.valid, true);
  assert.equal(result.requires_review, false);
  assert.equal(result.eligible_for_next_stage, true);
  assert.equal(result.failed_stage, null);

  assert.deepEqual(result.completed_stages, [
    "INPUT_VALIDATION",
    "NORMALIZATION",
    "RECORD_ASSEMBLY",
    "STRUCTURAL_VALIDATION",
    "BUSINESS_VALIDATION",
    "FINAL_CLASSIFICATION"
  ]);
});

test("Pipeline 25 - Normalization warning produces HOLD", () => {
  const input = createInput();

  input.sources = [];
  input.evidence = [];
  input.company.location_count = "approximately 4";

  const result = processCompany(input);

  assert.equal(result.status, "HOLD");
  assert.equal(result.valid, true);
  assert.equal(result.errors.length, 0);

  assertBlocked(result);
});

test("Pipeline 26 - Business results are preserved accurately", () => {
  const input = createInput();
  const result = processCompany(input);

  const expected =
    validateCompanyBusinessRules(result.record);

  assert.deepEqual(
    result.diagnostics.business_validation,
    expected
  );

  assert.equal(result.status, expected.status);

  assert.equal(
    result.eligible_for_next_stage,
    expected.status === "PASS"
  );
});

test("Pipeline 27 - Diagnostics preserve engine results", () => {
  const input = createInput();
  const result = processCompany(input);

  assert.ok(result.diagnostics.normalization);
  assert.ok(result.diagnostics.structural_validation);
  assert.ok(result.diagnostics.business_validation);

  assert.equal(
    result.diagnostics.structural_validation.status,
    "PASS"
  );
});

// 07 — Determinism and data integrity

test("Pipeline 28 - Original input remains unchanged", () => {
  const input = createInput();
  const original = structuredClone(input);

  processCompany(input);

  assert.deepEqual(input, original);
});

test("Pipeline 29 - Identical inputs produce identical results", () => {
  const input = createInput();

  assert.deepEqual(
    processCompany(input),
    processCompany(input)
  );
});

test("Pipeline 30 - Output record does not share mutable input data", () => {
  const input = createInput();
  const result = processCompany(input);

  result.record.metadata.environment = "DEVELOPMENT";
  result.record.sources[0].source_id = "modified";
  result.record.evidence[0].claim = "modified";

  assert.equal(input.metadata.environment, "TEST");

  assert.equal(
    input.sources[0].source_id,
    "source-001"
  );

  assert.equal(
    input.evidence[0].claim,
    "Company reports 800 employees."
  );
});

test("Pipeline 31 - Unexpected processing exception fails closed", () => {
  const input = createInput();

  input.company.unsupported_function = () => {};

  const result = processCompany(input);

  assertFailed(result, "NORMALIZATION");

  assert.ok(
    result.errors.some(
      error => error.code === "UNEXPECTED_PIPELINE_ERROR"
    )
  );
});

test("Pipeline 32 - Pipeline version is reported", () => {
  const result = processCompany(createInput());

  assert.equal(PIPELINE_VERSION, "1.0.0");

  assert.equal(
    result.pipeline_version,
    PIPELINE_VERSION
  );
});
