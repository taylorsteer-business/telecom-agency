"use strict";

// Architecture C
// Company Schema Validator
// Version: 1.0.0
// Purpose: Deterministic structural validation

const Ajv2020 = require("ajv/dist/2020");
const addFormats = require("ajv-formats");

const companySchema = require(
  "../schemas/company.schema.v1.0.0.json"
);

// Configure deterministic validation
const ajv = new Ajv2020({
  allErrors: true,
  strict: true,
  validateFormats: true,
  coerceTypes: false,
  removeAdditional: false,
  useDefaults: false
});

// Enable standardized format validation
addFormats(ajv);

// Compile the company schema once
const validate = ajv.compile(companySchema);

// Validate an incoming company record
function validateCompany(record) {
  const valid = validate(record);

  if (valid) {
    return {
      valid: true,
      status: "PASS",
      schema_version: "1.0.0",
      errors: []
    };
  }

  const errors = (validate.errors || []).map(
    (error) => ({
      field: error.instancePath || "/",
      rule: error.keyword,
      message: error.message,
      details: { ...error.params }
    })
  );

  return {
    valid: false,
    status: "FAIL",
    schema_version: "1.0.0",
    errors
  };
}

// Export for use by other modules
module.exports = {
  validateCompany
};

// Standalone schema compilation check
if (require.main === module) {
  console.log("PASS: Company schema compiled successfully.");
  console.log("Schema version: 1.0.0");
  console.log("Validation engine: Ajv 2020-12");
  console.log("AI tokens consumed: 0");
}