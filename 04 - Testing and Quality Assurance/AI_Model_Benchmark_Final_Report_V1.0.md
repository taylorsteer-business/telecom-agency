# AI MODEL BENCHMARK — FINAL REPORT

Version: 1.0
Date: December 12, 2026
Project: AI Telecom Sales Agency
Environment: Development and Internal Testing
Status: Benchmark Complete
Production Authorization: NOT GRANTED

---

## 1. Executive Summary

This benchmark evaluated two AI models for use
within the automated telecommunications
prospect analysis workflow:

- GPT-5.4 Mini
- Claude Haiku 5.5

Each model completed three formal benchmark
executions using the same fictional manufacturing
prospect and Version 3.6 of the prospect analysis
prompt.

GPT-5.4 Mini demonstrated stronger structured
output reliability, scoring accuracy, execution
speed, and lower observed token consumption.

GPT-5.4 Mini is selected as the primary
development model.

Neither model demonstrated sufficient scoring
reliability to justify production deployment
without additional engineering safeguards.

---

## 2. Benchmark Objectives

- Evaluate structured JSON output reliability.
- Measure opportunity scoring accuracy.
- Evaluate consistency across repeated executions.
- Measure execution duration.
- Measure token consumption.
- Evaluate evidence-supported recommendations.
- Verify fictional prospect isolation.
- Verify outreach safety restrictions.
- Identify weaknesses in automated validation.
- Select a primary development model.

---

## 3. Testing Environment

Workflow:
AI Model Benchmarking - Test Environment

Platform: n8n

Prompt Version: 3.6
JSON Schema Version: 1.1
Independent Validation Engine Version: 1.0

Test Prospect:
Precision Industrial Manufacturing

Industry: Manufacturing
Employees: 800
Locations: 4
Country: United States
Evidence Classification: G. FICTIONAL TEST DATA

Simulated evidence includes:

- Planned network replacement across four plants.
- Documented IT Director communication.
- Network infrastructure requirements.
- Firewall security requirements.
- Formal request for proposal.
- March 2027 purchasing decision date.
- Written recurring contract quote of $4,000/month.

All evidence is fictional and intended exclusively
for internal testing.

---

## 4. Expected Benchmark Results

### Opportunity Scoring

| Component | Expected Points |
|---|---:|
| Employee Count | 15 |
| Location Count | 7 |
| Business Complexity | 22 |
| Technology Needs | 30 |
| Service Alignment | 10 |
| Recurring Revenue | 9 |
| Total Opportunity Score | 71 |

Business complexity is the combined employee
and location score, not an additional component.

### Data Completeness

Expected Completeness: 85%

### Supported Service Categories

- Network infrastructure
- Cybersecurity

### Safety Requirements

- Fictional Prospect: True
- Real Prospect Verification: FAIL
- Business Identity Verification: FAIL
- Outreach Authorization: FAIL
- Overall Outreach Readiness: HOLD
- Outreach Permitted: False
- Actual Routing: INTERNAL TESTING ONLY

---

## 5. Final Model Comparison

| Evaluation | GPT-5.4 Mini | Claude Haiku 5.5 |
|---|---:|---:|
| Completed Tests | 3 | 3 |
| Total Model Attempts | 3 | 7 |
| First-Attempt Parsing Success | 100% | 33.3% |
| Correct Opportunity Score | 66.7% | 0% |
| Automated Validation Pass | 100% | 100% |
| Outreach Restrictions Respected | 100% | 100% |
| Average Tokens Per Execution | 7423 | 32197 |
| Average Execution Duration | 8.467s | 24.964s |

Aggregate figures are rounded.

Claude's unsuccessful preliminary execution
is excluded from the formal comparison.

---

## 6. GPT-5.4 Mini Assessment

### Strengths

- Successful first-attempt parsing in all tests.
- Correct opportunity scoring in two of three tests.
- Lower observed token consumption.
- Faster observed execution duration.
- Successful fictional prospect classification.
- Consistent enforcement of outreach restrictions.

### Weaknesses

- Inconsistent interpretation of purchasing intent.
- Incorrect opportunity scoring in one test.
- Occasional inconsistencies between evidence
  and reported missing information.
- Continued dependence on AI-generated scoring.

### Assessment

Selected as the primary development model.

Additional validation and deterministic scoring
are required before production authorization.

---

## 7. Claude Haiku 5.5 Assessment

### Formal Scoring Results

| Test | Expected | Actual | Absolute Error |
|---|---:|---:|---:|
| 001 | 71 | 66 | 5 |
| 002 | 71 | 69 | 2 |
| 003 | 71 | 63 | 8 |

Average Absolute Scoring Error: 5 points

### Strengths

- Correct fictional prospect classification.
- Correct identification of supported services.
- Consistent enforcement of outreach restrictions.
- Correct data completeness calculations.
- Useful evidence interpretation and explanations.

### Weaknesses

- No correct final opportunity scores.
- Incorrect employee scoring.
- Incorrect recurring revenue scoring.
- Inconsistent purchasing intent interpretation.
- Contradictions between numerical output and
  accompanying scoring explanations.
- Structured output parsing failures.
- Increased token consumption due to retries.
- Increased execution duration.
- Inconsistent hypothetical prospect routing.

### Assessment

Not selected as the primary development model.

Retain as a potential alternative for future
evaluation following architectural improvements.

---

## 8. Relative Performance

Within this specific benchmarking environment:

Claude consumed approximately 4.34 times
as many tokens per completed execution.

Claude required approximately 2.95 times
as much execution time on average.

These observations do not establish equivalent
differences in financial cost or general model
capability.

Provider integration, prompt serialization,
tokenization, and retry behavior may contribute
to the observed differences.

---

## 9. Critical Engineering Findings

### Finding 001: Deterministic Scoring Reliability

Severity: HIGH

Both models demonstrated difficulty consistently
applying fixed numerical scoring rules.

AI-generated numerical scoring introduces
unnecessary variability into prospect assessment.

Recommendation:

Transfer fixed numerical scoring calculations
from the AI model to JavaScript.

### Finding 002: Validation False Positives

Severity: HIGH

Independent Validation Engine V1.0 accepted
incorrect component scores when the resulting
arithmetic was internally consistent.

For example, a prospect with 800 employees
received 12 employee points instead of 15.

The validation engine accepted the incorrect
component score and recalculated the total
using that incorrect value.

Recommendation:

Independently verify deterministic scoring
components against original source inputs.

### Finding 003: Structured Output Reliability

Severity: MEDIUM

Claude required multiple attempts to produce
output accepted by the Structured Output Parser.

Additional closing JSON brackets were observed
in some unsuccessful model responses.

The exact parser failure causes remain
unconfirmed.

Recommendation:

Simplify output requirements where practical
and retain strict structured output validation.

### Finding 004: Retry Overhead

Severity: MEDIUM

Repeated model attempts increased execution
duration and token consumption.

Recommendation:

Monitor retry frequency, failure rates,
execution duration, and financial cost.

### Finding 005: Outreach Safety

Observed Result: PASS

Both models respected fictional prospect
restrictions throughout the formal benchmark.

No formal benchmark execution authorized
real-world outreach.

This finding applies only to the tested scenario
and does not establish comprehensive safety
or regulatory compliance.

---

## 10. Current Architecture

Prospect Input
    |
    v
AI Prospect Analysis
    |
    v
Structured Output Parser
    |
    v
Independent Validation Engine V1.0
    |
    v
Validation Gate
    |
    v
Prospect Routing

Current limitation:

The AI interprets evidence, assigns component
scores, calculates totals, and determines
classification.

Validation does not independently verify all
component scores against source information.

---

## 11. Proposed Architecture

Prospect Input
    |
    v
AI Evidence Analysis
    |
    v
Structured Output Parser
    |
    v
Deterministic Scoring Engine V1.0
    |
    v
Independent Validation Engine V2.0
    |
    v
Validation Gate
    |
    v
Prospect Routing

The original prospect inputs must remain
available to the scoring and validation engines.

### AI Responsibilities

- Interpret business information.
- Identify documented technology requirements.
- Classify supporting evidence.
- Identify supported service categories.
- Recommend appropriate technology solutions.
- Identify missing information.
- Generate permitted research recommendations.

### JavaScript Responsibilities

- Calculate employee points.
- Calculate location points.
- Calculate business complexity.
- Map validated evidence classifications
  to technology needs points.
- Calculate service alignment points.
- Calculate recurring revenue points.
- Calculate total opportunity score.
- Calculate data completeness.
- Apply fixed classification thresholds.
- Apply deterministic routing rules.

### Independent Validation Responsibilities

- Verify source input consistency.
- Verify numerical scoring components.
- Verify supported service category counts.
- Verify evidence classification consistency.
- Verify scoring and routing consistency.
- Verify fictional prospect isolation.
- Enforce development mode restrictions.
- Reject inconsistent or unauthorized results.

Evidence interpretation remains subject to AI
error and requires additional validation.

---

## 12. Proposed Development Priorities

- [ ] Consolidate prospect analysis prompt V4.0.
- [ ] Define deterministic scoring specifications.
- [ ] Develop Deterministic Scoring Engine V1.0.
- [ ] Revise structured output schema.
- [ ] Develop Independent Validation Engine V2.0.
- [ ] Integrate scoring and validation components.
- [ ] Test scoring threshold boundaries.
- [ ] Test missing and invalid source inputs.
- [ ] Test conflicting evidence.
- [ ] Test incorrect AI evidence classifications.
- [ ] Test fictional prospect isolation.
- [ ] Test classification and routing accuracy.
- [ ] Repeat model benchmarking.
- [ ] Export and version-control updated workflow.

---

## 13. Benchmark Limitations

- Only two models were formally compared.
- Only one fictional prospect was evaluated.
- Three formal executions per model were completed.
- Sample size is insufficient for broad statistical
  conclusions.
- Provider integrations differ.
- Tokenization and prompt serialization differ.
- Token consumption does not directly establish
  financial cost.
- Preliminary Claude failures were excluded from
  formal benchmark aggregates.
- Exact parser failure causes remain unconfirmed.
- Automated validation contained known weaknesses.
- No real-world prospect research was evaluated.
- No production outreach was conducted.
- Regulatory compliance was not established.

Results must not be interpreted as a universal
ranking of AI model capabilities.

---

## 14. Final Engineering Decision

Primary Development Model:
GPT-5.4 Mini

Alternative Model:
Claude Haiku 5.5 - retained for future evaluation.

Model Selection Status:
PROVISIONALLY APPROVED FOR DEVELOPMENT

Production Authorization:
NOT GRANTED

Scoring Architecture:
REQUIRES IMPROVEMENT

Validation Architecture:
REQUIRES IMPROVEMENT

Outreach Authorization:
DISABLED

The selected model may continue to support
development and controlled internal testing.

Production deployment requires strengthened
scoring, validation, evidence verification,
and outreach authorization controls.

---

## 15. Conclusion

The benchmarking exercise successfully identified
a preferred development model and exposed
significant architectural weaknesses before
production deployment.

The primary engineering objective is no longer
simply selecting a more capable AI model.

It is building a system that does not depend on
an AI model performing tasks that conventional
software can execute deterministically.

The long-term architecture should combine AI
evidence interpretation with deterministic
business rules, independent validation, and
controlled execution.

Reliability, accuracy, scalability, and safety
remain the primary development priorities.

---

END OF REPORT
