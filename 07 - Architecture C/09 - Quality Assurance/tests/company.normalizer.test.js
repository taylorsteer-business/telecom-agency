"use strict";

/**
 * Architecture C
 * Company Normalization Test Suite
 * Version: 1.0.0
 */

const test = require("node:test");
const assert = require("node:assert/strict");

const {
  normalizeCompany,
  NORMALIZER_VERSION
} = require(
  "../../10 - Shared Resources/normalizers/company.normalizer.js"
);

function createInput(overrides = {}) {
  return {
    name: "Precision Industrial Manufacturing",
    website: "example.com",
    industry: "Manufacturing",
    employee_count: 800,
    location_count: 4,
    country: "US",
    ...overrides
  };
}

function hasWarning(result, field, code) {
  return result.warnings.some(
    warning =>
      warning.field === field &&
      warning.code === code
  );
}

// 01 — Valid input

test("Normalizer 01 - Valid input normalizes successfully", () => {
  const result = normalizeCompany(createInput());

  assert.equal(result.company.employee_count, 800);
  assert.equal(result.company.location_count, 4);
  assert.equal(result.company.country, "US");
  assert.equal(result.requires_review, false);
});

// 02 — Whitespace removal

test("Normalizer 02 - Excess whitespace is removed", () => {
  const result = normalizeCompany(
    createInput({
      name: "  Precision   Industrial  ",
      industry: "  Manufacturing  "
    })
  );

  assert.equal(result.company.name, "Precision Industrial");
  assert.equal(result.company.industry, "Manufacturing");
});

// 03 — Numeric strings

test("Normalizer 03 - Numeric strings become integers", () => {
  const result = normalizeCompany(
    createInput({
      employee_count: "800",
      location_count: "4"
    })
  );

  assert.equal(result.company.employee_count, 800);
  assert.equal(result.company.location_count, 4);
});

// 04 — Comma-separated counts

test("Normalizer 04 - Comma-separated counts normalize", () => {
  const result = normalizeCompany(
    createInput({ employee_count: "1,250" })
  );

  assert.equal(result.company.employee_count, 1250);
  assert.equal(result.requires_review, false);
});

// 05 — Negative counts

test("Normalizer 05 - Negative counts require review", () => {
  const result = normalizeCompany(
    createInput({ employee_count: -10 })
  );

  assert.equal(result.company.employee_count, null);
  assert.equal(result.requires_review, true);

  assert.ok(
    hasWarning(
      result,
      "employee_count",
      "INVALID_OR_AMBIGUOUS_COUNT"
    )
  );
});

// 06 — Estimated counts

test("Normalizer 06 - Estimated counts are not invented", () => {
  const result = normalizeCompany(
    createInput({
      employee_count: "approximately 800"
    })
  );

  assert.equal(result.company.employee_count, null);
  assert.equal(result.requires_review, true);
});

// 07 — Count ranges

test("Normalizer 07 - Count ranges require review", () => {
  const result = normalizeCompany(
    createInput({ employee_count: "800-1000" })
  );

  assert.equal(result.company.employee_count, null);
  assert.equal(result.requires_review, true);
});

// 08 — Missing information

test("Normalizer 08 - Unknown information remains unknown", () => {
  const result = normalizeCompany({
    name: "Example Company"
  });

  assert.deepEqual(result.company, {
    name: "Example Company",
    website: null,
    industry: null,
    employee_count: null,
    location_count: null,
    country: null
  });

  assert.equal(result.requires_review, false);
});

// 09 — Country aliases

test("Normalizer 09 - Country aliases normalize", () => {
  const aliases = [
    ["United States", "US"],
    ["usa", "US"],
    ["U.S.A.", "US"],
    ["Canada", "CA"],
    ["United Kingdom", "GB"],
    ["uk", "GB"]
  ];

  for (const [input, expected] of aliases) {
    const result = normalizeCompany(
      createInput({ country: input })
    );

    assert.equal(result.company.country, expected);
  }
});

// 10 — Unrecognized country

test("Normalizer 10 - Unrecognized country requires review", () => {
  const result = normalizeCompany(
    createInput({ country: "Unknown Territory" })
  );

  assert.equal(result.company.country, null);
  assert.equal(result.requires_review, true);

  assert.ok(
    hasWarning(
      result,
      "country",
      "UNRECOGNIZED_COUNTRY"
    )
  );
});

// 11 — Website normalization

test("Normalizer 11 - Website receives HTTPS scheme", () => {
  const result = normalizeCompany(
    createInput({ website: "example.com" })
  );

  assert.equal(
    result.company.website,
    "https://example.com"
  );
});

// 12 — Invalid websites

test("Normalizer 12 - Invalid websites require review", () => {
  const invalidWebsites = [
    "not a website",
    "ftp://example.com",
    "https://localhost",
    "https://user:password@example.com"
  ];

  for (const website of invalidWebsites) {
    const result = normalizeCompany(
      createInput({ website })
    );

    assert.equal(result.company.website, null);
    assert.equal(result.requires_review, true);

    assert.ok(
      hasWarning(
        result,
        "website",
        "INVALID_WEBSITE"
      )
    );
  }
});

// 13 — Missing company name

test("Normalizer 13 - Missing company name requires review", () => {
  const result = normalizeCompany(
    createInput({ name: "   " })
  );

  assert.equal(result.company.name, null);
  assert.equal(result.requires_review, true);

  assert.ok(
    hasWarning(
      result,
      "name",
      "MISSING_COMPANY_NAME"
    )
  );
});

// 14 — Original input preservation

test("Normalizer 14 - Original input remains unchanged", () => {
  const input = createInput({
    name: "  Example Company  ",
    employee_count: "800"
  });

  const snapshot = structuredClone(input);
  const result = normalizeCompany(input);

  assert.deepEqual(input, snapshot);
  assert.deepEqual(result.original, snapshot);
  assert.notStrictEqual(result.original, input);
});

// 15 — Deterministic behavior

test("Normalizer 15 - Identical inputs produce identical results", () => {
  const input = createInput({
    country: "USA",
    employee_count: "800"
  });

  const first = normalizeCompany(input);
  const second = normalizeCompany(input);

  assert.deepEqual(first, second);
});

// 16 — Transformation audit trail

test("Normalizer 16 - Transformations are recorded accurately", () => {
  const result = normalizeCompany(
    createInput({ employee_count: "800" })
  );

  assert.ok(
    result.transformations.some(
      transformation =>
        transformation.field === "employee_count" &&
        transformation.before === "800" &&
        transformation.after === 800
    )
  );
});

// 17 — Invalid input objects

test("Normalizer 17 - Invalid input objects are rejected", () => {
  const invalidInputs = [
    null,
    undefined,
    [],
    "Example Company",
    123
  ];

  for (const input of invalidInputs) {
    assert.throws(
      () => normalizeCompany(input),
      TypeError
    );
  }
});

// 18 — Unsafe integer rejection

test("Normalizer 18 - Unsafe integers require review", () => {
  const result = normalizeCompany(
    createInput({
      employee_count: "9007199254740992"
    })
  );

  assert.equal(result.company.employee_count, null);
  assert.equal(result.requires_review, true);
});

// 19 — Zero remains a valid count

test("Normalizer 19 - Zero is preserved", () => {
  const result = normalizeCompany(
    createInput({
      employee_count: 0,
      location_count: "0"
    })
  );

  assert.equal(result.company.employee_count, 0);
  assert.equal(result.company.location_count, 0);
  assert.equal(result.requires_review, false);
});

// 20 — Version tracking

test("Normalizer 20 - Normalizer version is reported", () => {
  const result = normalizeCompany(createInput());

  assert.equal(NORMALIZER_VERSION, "1.0.0");
  assert.equal(
    result.normalizer_version,
    NORMALIZER_VERSION
  );
});
