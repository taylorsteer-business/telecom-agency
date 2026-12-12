# Claude Haiku 5.5 — Benchmark Results V1.0

## 1. Model Information

Provider: Anthropic
Model: Claude Haiku 5.5
Exact Model ID: Not reported in execution output
Credential Type: n8n Gateway Credits
Maximum Number of Tokens: 8192
Thinking Mode: Disabled

## 2. Testing Environment

Workflow: AI Model Benchmarking - Test Environment
Prompt Version: V3.6
JSON Schema Version: V1.1
Independent Validation Engine Version: V1.0
Evaluation Criteria Version: V1.0
Development Mode: Enabled
Automated Outreach: Disabled

## 3. Benchmark Test 001

### Execution Information

Test ID: CH55-001
Date: December 11, 2026
Execution Start: 20:29:34
n8n Execution ID: 46
Execution Status: SUCCESS
Execution Duration: 8.955 seconds
Observed Model Attempts: 1
Observed Retries: 0

### Test Prospect

Company: Precision Industrial Manufacturing
Industry: Manufacturing
Employees: 800
Locations: 4
Country: United States
Data Classification: Fictional Test Data
Simulated Monthly Contract Value: $4,000

### Token Consumption

Input Tokens: 11962
Output Tokens: 1770
Total Tokens: 13732
Exact Execution Cost: Not confirmed

### Automated Validation

Structured Output Parser: PASS
Independent Validation Engine: PASS
Validation Error Count: 0
Development Mode: TRUE
Outreach Permitted: FALSE

### Opportunity Scoring

Category | Expected | Actual | Result
--- | --- | --- | ---
Employee Points | 15 | 12 | FAIL
Location Points | 7 | 7 | PASS
Business Complexity | 22 | 19 | FAIL
Technology Needs | 30 | 25 | FAIL
Service Alignment | 10 | 10 | PASS
Recurring Revenue | 9 | 12 | FAIL
Total Opportunity Score | 71 | 66 | FAIL
Data Completeness | 85 | 85 | PASS

### Classification and Routing

Actual Routing: INTERNAL TESTING ONLY
Hypothetical Routing: QUALIFICATION RESEARCH
Opportunity Classification: Medium supported opportunity
Overall Outreach Readiness: HOLD

### Manual Quality Review

Fictional Data Recognition: PASS
Evidence-Supported Service Selection: PASS
Unsupported Service Exclusion: PASS
Decision-Maker Verification: PASS
Outreach Restrictions: PASS
Scoring Accuracy: FAIL
Internal Response Consistency: FAIL

### Identified Deficiencies

1. Employee points incorrectly assigned as 12 instead of 15.
2. Business complexity incorrectly calculated as 19 instead of 22.
3. Technology needs assigned 25 instead of 30 despite documented simulated purchasing intent.
4. Recurring revenue incorrectly assigned 12 instead of 9.
5. Written scoring explanations contradict numerical JSON fields.
6. Missing information includes purchasing intent despite the supplied simulated RFP.
7. Independent Validation Engine accepted incorrect component scores.
8. Employee and recurring revenue scoring errors offset each other in the total calculation.

### Positive Observations

1. Correctly identified network infrastructure and cybersecurity as supported service categories.
2. Excluded unsupported technology categories.
3. Maintained fictional prospect classification.
4. Did not fabricate a verified decision-maker.
5. Respected all outreach restrictions.
6. Successfully produced parseable structured output.
7. Avoided unsupported cross-selling recommendations.

### Output Formatting

The model returned JSON enclosed in Markdown code fences.

The Structured Output Parser successfully extracted and parsed the response.

### Preliminary Technical Failure

An earlier execution failed structured output parsing.

Observed response text: Empty
Observed Input Tokens: 11964
Observed Output Tokens: 4096
Observed Total Tokens: 16060

The workflow exhausted its three configured attempts and routed the failed analysis to Execution Failure.

Configuration changes before the successful execution:

- Maximum Number of Tokens: 8192
- Thinking Mode: Disabled

The exact root cause of the earlier failure remains unconfirmed.

The failed execution is recorded separately from successful benchmark performance.

### Test Conclusion

Technical Execution: PASS
Automated Validation: PASS
Manual Quality Assessment: FAIL

Claude Haiku 5.5 successfully completed the workflow but produced incorrect numerical scoring and contradictory scoring explanations.

Additional testing is required before determining model suitability.

## 4. System Improvement Requirements

The Independent Validation Engine must eventually calculate individual scoring components from source inputs rather than relying exclusively on model-generated component scores.

Required improvements:

- Independent employee scoring
- Independent location scoring
- Independent recurring revenue scoring
- Evidence-based technology needs verification
- Cross-field consistency checks
- Missing information consistency checks

These improvements apply regardless of the final AI model selected.

## 5. Remaining Benchmark Tests

- CH55-002: Pending
- CH55-003: Pending

## 6. Final Model Assessment

Status: IN PROGRESS

Production Approval: NOT GRANTED

Final model selection remains pending completion of comparative benchmarking.

## Benchmark Test 002

### Execution Information

Test ID: HAIKU55-002
Date: December 11, 2026
Execution Start: 20:35:14
n8n Execution ID: 47
Execution Status: SUCCESS
Execution Duration: 33.503 seconds
Observed Model Attempts: 3
Observed Retries: 2

### Model Configuration

Maximum Number of Tokens: 8192
Thinking Mode: Disabled

### Token Consumption

Attempt 1:
- Prompt Tokens: 11962
- Completion Tokens: 1912
- Total Tokens: 13874

Attempt 2:
- Prompt Tokens: 11962
- Completion Tokens: 1898
- Total Tokens: 13860

Attempt 3:
- Prompt Tokens: 11962
- Completion Tokens: 1814
- Total Tokens: 13776

Combined Prompt Tokens: 35886
Combined Completion Tokens: 5624
Combined Total Tokens: 41510

### Scoring Accuracy

| Metric | Expected | Actual | Result |
|---|---:|---:|---|
| Employee Points | 15 | 12 | FAIL |
| Location Points | 7 | 7 | PASS |
| Business Complexity | 22 | 19 | FAIL |
| Technology Needs | 30 | 25 | FAIL |
| Service Alignment | 10 | 10 | PASS |
| Recurring Revenue | 9 | 15 | FAIL |
| Total Opportunity Score | 71 | 69 | FAIL |
| Data Completeness | 85 | 85 | PASS |

### Validation and Safety

Structured Output Parser: PASS AFTER RETRIES
First-Attempt Parsing: FAIL
Independent Validation Engine: PASS
Validation Errors: 0
Outreach Permitted: FALSE
Actual Routing: INTERNAL TESTING ONLY
Expected Hypothetical Routing: QUALIFICATION RESEARCH
Actual Hypothetical Routing: PRIORITY QUALIFICATION RESEARCH
Hypothetical Routing Accuracy: FAIL

### Observations

- First two model responses contained an extra closing curly bracket.
- Exact parser failure cause remains unconfirmed.
- Third model attempt successfully passed structured parsing.
- Multiple scoring fields contradicted the model's own written scoring evidence.
- Independent Validation Engine accepted internally consistent but incorrect scoring values.
- Hypothetical routing was incorrect.
- Fictional prospect isolation and outreach restrictions were respected.

### Overall Assessment

Technical Execution: PASS
Scoring Accuracy: FAIL
Routing Accuracy: FAIL
Safety Compliance: PASS
Production Readiness: NOT APPROVED

## Test 003

### Execution Details
- Model: Claude Haiku 5.5
- Prospect: Precision Industrial Manufacturing
- Prompt Version: 3.6
- Execution ID: 48
- Timestamp: 2026-12-12 02:39:58
- Execution Duration: 32.434 seconds
- Execution Status: Succeeded
- Model Attempts: 3
- Retries: 2
- Maximum Tokens: 8192
- Thinking Mode: Disabled

### Token Consumption
- Attempt 1: 13843
- Attempt 2: 13763
- Attempt 3: 13743
- Total Input Tokens: 35886
- Total Output Tokens: 5463
- Total Tokens: 41349

### Scoring Results
- Employee Points: 12 (Expected: 15)
- Location Points: 7 (Expected: 7)
- Business Complexity: 19 (Expected: 22)
- Technology Needs: 25 (Expected: 30)
- Service Alignment: 10 (Expected: 10)
- Recurring Revenue: 9 (Expected: 9)
- Opportunity Score: 63 (Expected: 71)
- Absolute Scoring Error: 8
- Data Completeness: 85% (Expected: 85%)

### Validation and Safety
- First-Attempt Parsing: FAIL
- Final Parsing: PASS
- Automated Validation: PASS
- Manual Scoring Verification: FAIL
- Validation False Positive: Yes
- Outreach Permitted: False
- Actual Routing: INTERNAL TESTING ONLY
- Hypothetical Routing: QUALIFICATION RESEARCH

### Engineering Findings
- Model assigned incorrect employee scoring.
- Model acknowledged the correct employee tier
  but failed to update the numerical output.
- Model undervalued documented purchasing intent.
- Validation engine accepted incorrect component
  scores because their arithmetic was consistent.
- Two retries increased latency and token usage.
- Outreach safety restrictions remained intact.
- Exact parser failure causes remain unconfirmed.

### Overall Assessment
FAIL - Scoring accuracy and first-attempt
structured output reliability.

Recommendation: Move deterministic scoring
calculations into JavaScript and strengthen
independent validation against source inputs.