"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");

const {
  validateCompanyBusinessRules,
  BUSINESS_VALIDATOR_VERSION
} = require(
  "../../10 - Shared Resources/validators/company.business-validator.js"
);

// 01 — Reusable test fixture

function createRecord() {
  return {
    schema_version: "1.0.0",
    record_id: "test-company-001",
    metadata: {
      environment: "TEST",
      is_fictional: true,
      created_at: "2026-12-15T10:00:00Z",
      updated_at: "2026-12-15T11:00:00Z"
    },
    company: {
      name: "Example Manufacturing",
      website: "https://example.com",
      industry: "Manufacturing",
      employee_count: 250,
      location_count: 3,
      country: "US"
    },
    sources: [
      {
        source_id: "source-001",
        source_type: "MANUAL_INPUT",
        source_url: null,
        collected_at: "2026-12-15T10:00:00Z"
      }
    ],
    evidence: [
      {
        evidence_id: "evidence-001",
        source_id: "source-001",
        field_path: "company.employee_count",
        claim: "Company reports 250 employees.",
        verification_status: "UNVERIFIED"
      }
    ],
    industry_extensions: {}
  };
}

function createProductionRecord() {
  const record = createRecord();

  record.metadata.environment = "PRODUCTION";
  record.metadata.is_fictional = false;

  return record;
}

// 02 — Assertion helpers

function expectError(record, code) {
  const result = validateCompanyBusinessRules(record);

  assert.equal(result.valid, false);
  assert.equal(result.status, "FAIL");
  assert.equal(result.requires_review, true);

  assert.ok(
    result.errors.some(error => error.code === code),
    `Expected error: ${code}`
  );
}

function expectWarning(record, code) {
  const result = validateCompanyBusinessRules(record);

  assert.equal(result.valid, true);
  assert.equal(result.status, "HOLD");
  assert.equal(result.requires_review, true);

  assert.ok(
    result.warnings.some(warning => warning.code === code),
    `Expected warning: ${code}`
  );
}

// 03 — Input protection

test("Business 01 - Null input fails", () => {
  expectError(null, "INVALID_RECORD_STRUCTURE");
});

test("Business 02 - Missing metadata fails", () => {
  const record = createRecord();

  delete record.metadata;

  expectError(record, "INVALID_RECORD_STRUCTURE");
});

test("Business 03 - Invalid evidence array fails", () => {
  const record = createRecord();

  record.evidence = [null];

  expectError(record, "INVALID_RECORD_STRUCTURE");
});

// 04 — Timestamp consistency

test("Business 04 - Invalid timestamp fails", () => {
  const record = createRecord();

  record.metadata.created_at = "invalid-date";

  expectError(record, "INVALID_RECORD_TIMESTAMP");
});

test("Business 05 - Reversed timestamps fail", () => {
  const record = createRecord();

  record.metadata.updated_at =
    "2026-12-14T10:00:00Z";

  expectError(record, "INVALID_TIMESTAMP_ORDER");
});

// 05 — Source integrity

test("Business 06 - Duplicate source IDs fail", () => {
  const record = createRecord();

  record.sources.push({
    ...record.sources[0]
  });

  expectError(record, "DUPLICATE_SOURCE_ID");
});

test("Business 07 - Website source without URL fails", () => {
  const record = createRecord();

  record.sources[0].source_type = "COMPANY_WEBSITE";

  expectError(record, "MISSING_WEBSITE_SOURCE_URL");
});

test("Business 08 - Website source with URL passes", () => {
  const record = createRecord();

  record.sources[0].source_type = "COMPANY_WEBSITE";
  record.sources[0].source_url = "https://example.com";

  const result = validateCompanyBusinessRules(record);

  assert.equal(result.status, "PASS");
});

test("Business 09 - Unique source IDs pass", () => {
  const record = createRecord();

  record.sources.push({
    ...record.sources[0],
    source_id: "source-002"
  });

  const result = validateCompanyBusinessRules(record);

  assert.equal(result.status, "PASS");
});

// 06 — Evidence integrity

test("Business 10 - Duplicate evidence IDs fail", () => {
  const record = createRecord();

  record.evidence.push({
    ...record.evidence[0]
  });

  expectError(record, "DUPLICATE_EVIDENCE_ID");
});

test("Business 11 - Orphaned evidence fails", () => {
  const record = createRecord();

  record.evidence[0].source_id = "missing-source";

  expectError(record, "ORPHANED_EVIDENCE");
});

test("Business 12 - Unsupported evidence field fails", () => {
  const record = createRecord();

  record.evidence[0].field_path = "company.revenue";

  expectError(record, "UNSUPPORTED_EVIDENCE_FIELD");
});

test("Business 13 - Conflicting evidence requires review", () => {
  const record = createRecord();

  record.evidence[0].verification_status = "CONFLICTING";

  expectWarning(record, "CONFLICTING_EVIDENCE");
});

test("Business 14 - Verified test evidence fails", () => {
  const record = createRecord();

  record.sources[0].source_type = "TEST_DATA";
  record.evidence[0].verification_status = "VERIFIED";

  expectError(record, "VERIFIED_TEST_EVIDENCE");
});

test("Business 15 - Verified evidence with unknown value holds", () => {
  const record = createRecord();

  record.company.employee_count = null;
  record.evidence[0].verification_status = "VERIFIED";

  expectWarning(
    record,
    "VERIFIED_EVIDENCE_WITHOUT_FIELD_VALUE"
  );
});

// 07 — Production safeguards

test("Business 16 - Fictional production record fails", () => {
  const record = createProductionRecord();

  record.metadata.is_fictional = true;

  expectError(record, "FICTIONAL_PRODUCTION_RECORD");
});

test("Business 17 - Production test source fails", () => {
  const record = createProductionRecord();

  record.sources[0].source_type = "TEST_DATA";

  expectError(record, "TEST_SOURCE_IN_PRODUCTION");
});

test("Business 18 - Fictional production evidence fails", () => {
  const record = createProductionRecord();

  record.evidence[0].verification_status = "FICTIONAL";

  expectError(record, "FICTIONAL_EVIDENCE_IN_PRODUCTION");
});

test("Business 19 - Missing production identity fields hold", () => {
  const record = createProductionRecord();

  record.company.website = null;
  record.company.country = null;

  expectWarning(record, "MISSING_COMPANY_WEBSITE");
  expectWarning(record, "MISSING_COMPANY_COUNTRY");
});

test("Business 20 - Missing production support holds", () => {
  const record = createProductionRecord();

  record.sources = [];
  record.evidence = [];

  expectWarning(record, "NO_PRODUCTION_SOURCES");
  expectWarning(record, "NO_PRODUCTION_EVIDENCE");
});

// 08 — Classification accuracy

test("Business 21 - Consistent record passes", () => {
  const record = createRecord();

  const result = validateCompanyBusinessRules(record);

  assert.equal(result.valid, true);
  assert.equal(result.status, "PASS");
  assert.equal(result.requires_review, false);
  assert.equal(result.errors.length, 0);
  assert.equal(result.warnings.length, 0);
});

test("Business 22 - Errors take precedence over warnings", () => {
  const record = createProductionRecord();

  record.company.website = null;
  record.evidence[0].source_id = "missing-source";

  const result = validateCompanyBusinessRules(record);

  assert.equal(result.status, "FAIL");
  assert.equal(result.valid, false);
  assert.equal(result.requires_review, true);

  assert.ok(result.errors.length > 0);
  assert.ok(result.warnings.length > 0);
});

// 09 — Determinism and input preservation

test("Business 23 - Validator does not modify input", () => {
  const record = createRecord();
  const original = structuredClone(record);

  validateCompanyBusinessRules(record);

  assert.deepEqual(record, original);
});

test("Business 24 - Identical inputs produce identical results", () => {
  const record = createRecord();

  const first = validateCompanyBusinessRules(record);
  const second = validateCompanyBusinessRules(
    structuredClone(record)
  );

  assert.deepEqual(first, second);
});

// 10 — Version reporting

test("Business 25 - Validator version is reported", () => {
  const result = validateCompanyBusinessRules(
    createRecord()
  );

  assert.equal(
    result.business_validator_version,
    BUSINESS_VALIDATOR_VERSION
  );

  assert.equal(BUSINESS_VALIDATOR_VERSION, "1.0.0");
});
