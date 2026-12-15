"use strict";

// Architecture C
// Company Validator Test Suite
// Version: 1.0.0

const test = require("node:test");
const assert = require("node:assert/strict");

const {
  validateCompany
} = require(
  "../../10 - Shared Resources/validators/company.validator.js"
);

// Generate a fresh fictional test record
function createValidRecord() {
  return {
    schema_version: "1.0.0",
    record_id: "TEST-001",

    metadata: {
      environment: "TEST",
      is_fictional: true,
      created_at: "2026-12-15T00:00:00Z",
      updated_at: "2026-12-15T00:00:00Z"
    },

    company: {
      name: "Precision Industrial Manufacturing",
      website: "https://example.com",
      industry: "Manufacturing",
      employee_count: 800,
      location_count: 4,
      country: "US"
    },

    sources: [
      {
        source_id: "SRC-001",
        source_type: "TEST_DATA",
        source_url: null,
        collected_at: "2026-12-15T00:00:00Z"
      }
    ],

    evidence: [
      {
        evidence_id: "EVD-001",
        source_id: "SRC-001",
        field_path: "company.employee_count",
        claim: "Company has 800 employees",
        verification_status: "FICTIONAL"
      }
    ],

    industry_extensions: {}
  };
}

// Assert that a specific validation rule failed
function expectFailure(record, rule, field) {
  const result = validateCompany(record);

  assert.equal(result.valid, false);
  assert.equal(result.status, "FAIL");

  assert.ok(
    result.errors.some(
      error =>
        error.rule === rule &&
        error.field === field
    ),
    JSON.stringify(result.errors)
  );
}

// TEST 01: Valid fictional test record
test("01 - Valid test record passes", () => {
  const result = validateCompany(createValidRecord());

  assert.equal(result.valid, true);
  assert.equal(result.status, "PASS");
  assert.deepEqual(result.errors, []);
});

// TEST 02: Missing required field
test("02 - Missing company name fails", () => {
  const record = createValidRecord();

  delete record.company.name;

  expectFailure(record, "required", "/company");
});

// TEST 03: Incorrect data type
test("03 - String employee count fails", () => {
  const record = createValidRecord();

  record.company.employee_count = "800";

  expectFailure(
    record,
    "type",
    "/company/employee_count"
  );
});

// TEST 04: Invalid website format
test("04 - Invalid website URI fails", () => {
  const record = createValidRecord();

  record.company.website = "not a valid website";

  expectFailure(record, "format", "/company/website");
});

// TEST 05: Unauthorized additional property
test("05 - Unexpected company property fails", () => {
  const record = createValidRecord();

  record.company.unauthorized_field = true;

  expectFailure(
    record,
    "additionalProperties",
    "/company"
  );
});

// TEST 06: Fictional production record
test("06 - Fictional production record fails", () => {
  const record = createValidRecord();

  record.metadata.environment = "PRODUCTION";

  expectFailure(
    record,
    "const",
    "/metadata/is_fictional"
  );
});

// TEST 07: Structurally valid production record
test("07 - Non-fictional production structure passes", () => {
  const record = createValidRecord();

  record.metadata.environment = "PRODUCTION";
  record.metadata.is_fictional = false;
  record.sources = [];
  record.evidence = [];

  const result = validateCompany(record);

  assert.equal(result.valid, true);
});

// TEST 08: Unknown information
test("08 - Nullable company fields pass", () => {
  const record = createValidRecord();

  record.company.website = null;
  record.company.industry = null;
  record.company.employee_count = null;
  record.company.location_count = null;
  record.company.country = null;

  assert.equal(validateCompany(record).valid, true);
});

// TEST 09: Negative employee count
test("09 - Negative employee count fails", () => {
  const record = createValidRecord();

  record.company.employee_count = -1;

  expectFailure(
    record,
    "minimum",
    "/company/employee_count"
  );
});

// TEST 10: Invalid country format
test("10 - Invalid country format fails", () => {
  const record = createValidRecord();

  record.company.country = "USA";

  expectFailure(record, "pattern", "/company/country");
});

// TEST 11: Invalid evidence status
test("11 - Invalid verification status fails", () => {
  const record = createValidRecord();

  record.evidence[0].verification_status = "PROBABLY";

  expectFailure(
    record,
    "enum",
    "/evidence/0/verification_status"
  );
});

// TEST 12: Data integrity
test("12 - Validator does not modify input", () => {
  const record = createValidRecord();
  const original = structuredClone(record);

  validateCompany(record);

  assert.deepEqual(record, original);
});

// TEST 13: Deterministic behavior
test("13 - Identical inputs produce identical results", () => {
  const record = createValidRecord();

  record.company.employee_count = "800";

  const first = validateCompany(record);
  const second = validateCompany(record);

  assert.equal(first.valid, false);
  assert.deepEqual(first, second);
});

// TEST 14: Unsupported schema version
test("14 - Unsupported schema version fails", () => {
  const record = createValidRecord();

  record.schema_version = "2.0.0";

  expectFailure(record, "const", "/schema_version");
});

// TEST 15: Invalid timestamp
test("15 - Invalid timestamp fails", () => {
  const record = createValidRecord();

  record.metadata.created_at = "yesterday";

  expectFailure(
    record,
    "format",
    "/metadata/created_at"
  );
});