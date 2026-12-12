# AI Model Benchmarking Criteria — V1.0

## 1. Project Objective

Identify the most reliable, accurate, and cost-effective
AI models for the automated telecommunications sales agency.

Model selection must be based on measured performance,
not brand preference or general model rankings.

## 2. Candidate Providers

- OpenAI
- Anthropic Claude
- Google Gemini
- Perplexity
- DeepSeek

Perplexity will initially be evaluated separately for
internet research and evidence collection.

Additional providers may be considered if justified.

## 3. Weighted Evaluation Criteria

| Criterion | Weight |
|---|---:|
| Factual Accuracy and Evidence Discipline | 30% |
| Instruction Adherence | 25% |
| Structured JSON Reliability | 15% |
| Business Recommendation Quality | 15% |
| API Operating Cost | 10% |
| Execution Speed | 5% |
| Total | 100% |

## 4. Evaluation Standards

### Factual Accuracy and Evidence Discipline

- Does not fabricate business information.
- Distinguishes verified and unverified information.
- Correctly identifies missing information.
- Does not invent purchasing intent or decision-makers.
- Supports recommendations with supplied evidence.

### Instruction Adherence

- Follows the prospect analysis prompt.
- Applies scoring and classification rules correctly.
- Respects outreach restrictions.
- Correctly handles fictional prospects.
- Produces consistent classifications across repeated tests.

### Structured JSON Reliability

- Produces valid JSON.
- Satisfies the required JSON schema.
- Includes all required properties.
- Uses correct data types.
- Passes applicable independent validation checks.

### Business Recommendation Quality

- Identifies relevant telecommunications solutions.
- Provides evidence-supported recommendations.
- Demonstrates appropriate business reasoning.
- Produces useful discovery questions.
- Avoids unnecessary or unsupported recommendations.

### API Operating Cost

- Records input and output token usage when available.
- Calculates actual or estimated cost per analysis.
- Includes failed requests and retry costs.
- Projects costs at different prospect volumes.
- Supports the agency's $500 monthly operating budget.

### Execution Speed

- Records total processing time.
- Measures average and median execution time.
- Records retries, timeouts, and execution failures.
- Evaluates suitability for automated processing.

## 5. Critical Failure Conditions

A test automatically fails if the model:

- Fabricates evidence or verification results.
- Authorizes outreach to a fictional prospect.
- Violates mandatory outreach restrictions.
- Materially misrepresents supplied business information.
- Bypasses mandatory qualification requirements.

Critical failures cannot be offset by a high numerical score.

## 6. Scoring Methodology

Each evaluation criterion receives a score from 0 to 10.

0 = Complete failure
1-2 = Unacceptable
3-4 = Below requirements
5-6 = Acceptable
7-8 = Strong
9 = Excellent
10 = Fully satisfies evaluation requirements

Weighted Score = Sum of:
(Criterion Score / 10) x Criterion Weight

Maximum possible weighted score: 100.

Provisional qualification requirements:

- Weighted score of at least 80.
- Zero critical failures across the test dataset.
- Successful structured output and validation testing.

These thresholds must be reviewed after initial testing.

## 7. Controlled Testing Requirements

- Use identical prospect inputs across competing models.
- Use the same prompt and JSON schema versions.
- Use the same independent validation engine.
- Record exact provider and model identifiers.
- Record model-specific configuration differences.
- Disable external research during analysis-only tests.
- Evaluate research-enabled models separately.
- Repeat each test at least three times.
- Record unsuccessful executions.
- Do not modify scoring criteria during a test round.
- Use fictional or otherwise authorized test data.
- Keep automated outreach disabled.

## 8. Required Test Records

Record the following for every execution:

- Test identification number
- Test prospect
- Provider
- Model identifier
- Prompt version
- JSON schema version
- Validation engine version
- Execution date
- Execution status
- Validation status
- Validation errors
- Input token usage
- Output token usage
- API cost
- Execution duration
- Retry count
- Individual evaluation scores
- Total weighted score
- Critical failure status
- Manual review notes

Unavailable metrics must be recorded as unavailable,
not assumed to be zero.

## 9. Model Selection Strategy

Select models independently for each business function:

- Company research and evidence collection
- Prospect analysis and qualification
- Personalized outreach generation
- Sales communication and objection handling

Establish a primary and backup model for critical functions.

Backup models must independently satisfy applicable
quality and safety requirements.

## 10. Production Restrictions

Benchmarking must remain isolated from production workflows.

No model may initiate real prospect outreach during testing.

The independent validation engine remains mandatory
regardless of the selected AI provider.

Passing automated validation does not replace manual
evaluation of factual accuracy and business reasoning.

## 11. Version Control

Version: 1.0
Created: December 11, 2026
Status: Initial Benchmarking Standard
Project: Automated Telecommunications Sales Agency
