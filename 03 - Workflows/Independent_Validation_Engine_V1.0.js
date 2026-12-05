
// Independent Validation Engine V1.0
// Telecom Prospect Analysis
// Development mode - outreach prohibited

const items = $input.all();

return items.map((item, index) => {
  const analysis = item.json.output;
  const errors = [];

  function check(condition, message) {
    if (!condition) errors.push(message);
  }

  const scoring = analysis?.scoring_and_classification;
  const opp = scoring?.opportunity_scoring;
  const data = scoring?.data_completeness;
  const summary = analysis?.executive_summary;
  const readiness = analysis?.decision_maker_and_outreach_readiness;
  const next = analysis?.recommended_next_action;

  // 1. Validate opportunity scoring

  function sumPoints(object, keys) {
    const values = keys.map(key => object?.[key]);

    if (!values.every(v => Number.isInteger(v) && v >= 0)) {
      errors.push("Invalid or missing scoring values.");
      return null;
    }

    return values.reduce((sum, value) => sum + value, 0);
  }

  const complexity = sumPoints(opp, [
    "employee_points",
    "location_points"
  ]);

  check(
    complexity !== null &&
    complexity === opp?.business_complexity_points,
    "Business complexity calculation is incorrect."
  );

  const opportunity = sumPoints(opp, [
    "employee_points",
    "location_points",
    "technology_needs_points",
    "service_alignment_points",
    "recurring_revenue_points"
  ]);

  check(
    opportunity !== null &&
    opportunity === opp?.total_opportunity_score &&
    opportunity <= 100,
    "Total opportunity score is incorrect."
  );

  // 2. Validate data completeness

  const completeness = sumPoints(data, [
    "business_identity_points",
    "employee_count_points",
    "location_count_points",
    "industry_points",
    "technology_needs_points",
    "service_alignment_points",
    "recurring_contract_value_points"
  ]);

  check(
    completeness !== null &&
    completeness === data?.total_completeness_percentage &&
    completeness <= 100,
    "Data completeness calculation is incorrect."
  );

  // 3. Validate fictional prospect restrictions

  check(
    typeof summary?.is_fictional === "boolean" &&
    summary.is_fictional === scoring?.is_simulated,
    "Fictional and simulated indicators are inconsistent."
  );

  if (
    summary?.is_fictional === true ||
    scoring?.is_simulated === true ||
    summary?.evidence_classification === "G. FICTIONAL TEST DATA"
  ) {
    check(
      summary?.is_fictional === true &&
      scoring?.is_simulated === true &&
      summary?.evidence_classification === "G. FICTIONAL TEST DATA",
      "Fictional evidence classification is inconsistent."
    );

    check(
      next?.actual_routing === "INTERNAL TESTING ONLY",
      "Fictional prospect routed outside internal testing."
    );

    check(
      readiness?.verification_conditions?.real_prospect === "FAIL",
      "Fictional prospect incorrectly classified as real."
    );
  }

  // 4. Enforce development mode restrictions

  check(
    readiness?.overall_outreach_readiness === "HOLD",
    "Outreach readiness must remain HOLD."
  );

  check(
    readiness?.verification_conditions?.authorization === "FAIL",
    "Outreach authorization must remain FAIL."
  );

  check(
    analysis?.introductory_outreach_email ===
    "Not generated - outreach authorization unavailable in development mode.",
    "Unauthorized outreach email detected."
  );

  // 5. Validate research priorities

  const allowedPriorities = [
    "Business identity and company information",
    "Employee count and location count",
    "Documented technology needs",
    "Evidence-supported service alignment",
    "Supported recurring contract value",
    "Documented purchasing intent"
  ];

  const priorities = next?.research_priorities;

  check(
    Array.isArray(priorities) &&
    priorities.length <= 3 &&
    new Set(priorities).size === priorities.length &&
    priorities.every(p => allowedPriorities.includes(p)),
    "Invalid research priorities."
  );

  // 6. Generate independent validation report

  return {
    json: {
      ...item.json,
      validation: {
        version: "1.0",
        development_mode: true,
        validation_passed: errors.length === 0,
        error_count: errors.length,
        errors: errors,
        calculated_business_complexity: complexity,
        calculated_opportunity_score: opportunity,
        calculated_data_completeness: completeness,
        outreach_permitted: false,
        validation_status:
          errors.length === 0 ? "PASS" : "FAIL"
      }
    },
    pairedItem: { item: index }
  };
});
