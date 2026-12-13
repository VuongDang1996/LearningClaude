import type { QuizQuestion } from '../../types/quiz';

export const M4_QUIZZES: QuizQuestion[] = [
  // =========================================================================
  // CLUSTER 1: Evals & Judges (m4-s02, m4-s03, m4-s04) — relatedLabId: lab-15
  // =========================================================================
  {
    id: 'm4-s02-q1',
    moduleId: 'm4',
    screenId: 'm4-s02',
    topicCluster: 'Evals & Judges',
    difficulty: 'foundational',
    format: 'single-choice',
    prompt:
      'Before writing production code for a Claude feature, Module 4 recommends capturing a one-page design document. Why does this document come first, and which four concrete decisions must it hold?',
    options: [
      {
        id: 'A',
        text: 'It documents UI wireframes, database schema, sprint deadlines, and team owners so stakeholders can sign off on delivery dates.',
        rationale:
          'Those are project-management artifacts; they do not define the production contracts that evals, error paths, budgets, and security hooks read from.',
      },
      {
        id: 'B',
        text: 'It defines success criteria, failure handling, cost and latency budget (with a reliability floor), and the trust boundary up front so you define "correct" before building instead of rationalizing whatever the model produces later.',
        rationale:
          'Writing all four decisions once before implementation keeps evals, retry paths, instrumentation, and security hooks aligned around a single agreed contract.',
      },
      {
        id: 'C',
        text: 'It selects the exact prompt wording and temperature settings so the prompt never needs to change during iteration.',
        rationale:
          'Prompts evolve iteratively against the eval; the design document pins the requirements and constraints, not the final prompt wording.',
      },
      {
        id: 'D',
        text: 'It replaces the need for an automated eval suite because reviewers can grade production outputs manually against the document.',
        rationale:
          'The design document feeds into the automated eval (its success criteria become the graded cases); it does not replace automated grading.',
      },
    ],
    correctOptionIds: ['B'],
    explanation:
      'A one-page design document pins four decisions before coding: checkable success criteria (for evals), retriable/terminal failure handling, hard cost/latency ceilings with a reliability floor, and the trust boundary (for least privilege and hooks).',
    relatedLabId: 'lab-15',
  },
  {
    id: 'm4-s02-q2',
    moduleId: 'm4',
    screenId: 'm4-s02',
    topicCluster: 'Evals & Judges',
    difficulty: 'applied',
    format: 'multi-choice',
    prompt:
      'You are preparing a design document to hand to an agentic coding tool before implementing a customer-support summarizer. Which THREE entries meet Module 4’s standard for being concrete enough to check the built system against?',
    options: [
      {
        id: 'A',
        text: 'Success criterion: "Produce a two-sentence summary listing every action item and its owner."',
        rationale:
          'Specific and checkable against representative cases, unlike a vague goal such as "summarize the thread."',
      },
      {
        id: 'B',
        text: 'Success criterion: "Write helpful, natural, high-quality summaries that customers enjoy reading."',
        rationale:
          'Too vague to grade objectively; it invites rationalizing whatever the model happens to output.',
      },
      {
        id: 'C',
        text: 'Budget and floor: "Stay under $0.008 per request and 3.5s p95 latency while holding at least 90% eval pass rate and up to 3 dependency retries."',
        rationale:
          'Sets hard cost and latency ceilings alongside the explicit reliability floor that optimization cannot trade away.',
      },
      {
        id: 'D',
        text: 'Trust boundary: "Treat fetched customer emails and attachments as untrusted data; permit writes only to `/workspace/output` enforced via a `PreToolUse` hook."',
        rationale:
          'Explicitly names untrusted inputs and the narrowest permitted action set so least privilege becomes an enforced control.',
      },
    ],
    correctOptionIds: ['A', 'C', 'D'],
    explanation:
      'Every decision in the design document must be checkable: concrete output criteria, named retriable/terminal errors, hard cost/latency budgets above a reliability floor, and an explicit trust boundary.',
    relatedLabId: 'lab-15',
  },
  {
    id: 'm4-s02-q3',
    moduleId: 'm4',
    screenId: 'm4-s02',
    topicCluster: 'Evals & Judges',
    difficulty: 'applied',
    format: 'single-choice',
    prompt:
      'After an initial eval scores 3.2/10, an engineer rewrites the system prompt, adds four few-shot examples, and upgrades the model from Sonnet to Opus in a single commit. The average score moves to 7.4/10, though three previously passing cases now fail. What two eval-loop disciplines did this violate?',
    options: [
      {
        id: 'A',
        text: 'An initial score of 3.2/10 means the eval dataset was broken and should have been discarded before running any model.',
        rationale:
          'Scoring 2 or 3 out of 10 on the first attempt is completely normal; the eval is a thermometer that tracks progress.',
      },
      {
        id: 'B',
        text: 'Evals should only be written after the prompt and model are finalized, and averages should never be computed.',
        rationale:
          'Evals must be written before implementation, and averages are useful when paired with per-case breakdowns.',
      },
      {
        id: 'C',
        text: 'Changing only one lever at a time (so you know which change actually moved the score) and inspecting per-case results (so an average does not hide regressions).',
        rationale:
          'Moving three levers at once prevents attribution, and looking only at the aggregate average masks cases that regressed while others improved.',
      },
      {
        id: 'D',
        text: 'Few-shot examples and model upgrades are incompatible inside the same eval pipeline.',
        rationale:
          'They compose fine; the discipline is testing one variable per iteration so each gain is attributable.',
      },
    ],
    correctOptionIds: ['C'],
    explanation:
      'An eval works like a thermometer: change one lever at a time (prompt, tools, or model) and inspect per-case results alongside the average so improvements are attributable and hidden regressions surface immediately.',
    relatedLabId: 'lab-15',
  },
  {
    id: 'm4-s02-q4',
    moduleId: 'm4',
    screenId: 'm4-s02',
    topicCluster: 'Evals & Judges',
    difficulty: 'applied',
    format: 'single-choice',
    prompt:
      'A Claude feature must return the three capital cities of a region as a JSON array. On one run it returns `["Riga", "Tallinn", "Vilnius"]`, whereas your reference string is `["Tallinn", "Riga", "Vilnius"]`. Which grading method fits best, and why?',
    codeSnippet: {
      language: 'python',
      filename: 'graders.py',
      code: `import json

def grade_capitals(expected_set, output):
    try:
        parsed = json.loads(output.strip())
        return 10 if isinstance(parsed, list) and set(parsed) == expected_set else 0
    except json.JSONDecodeError:
        return 0`,
    },
    options: [
      {
        id: 'A',
        text: 'Exact string match, because JSON arrays have only one canonical string representation.',
        rationale:
          'Exact match scores a valid reordered array as 0 because character positions do not line up.',
      },
      {
        id: 'B',
        text: 'Manual human review on every commit, because automated graders cannot parse JSON reliably.',
        rationale:
          'Python’s `json.loads` validates JSON syntax and membership instantaneously and deterministically.',
      },
      {
        id: 'C',
        text: 'An LLM-as-judge with a 10-point rubric, because only another LLM can check whether three city names appear in a JSON array.',
        rationale:
          'Using a judge when a deterministic code check suffices adds an extra API call per case and unnecessary scoring variance.',
      },
      {
        id: 'D',
        text: 'A code-graded check that parses the JSON and verifies set membership, because it handles valid reordering at near-zero cost without judge noise.',
        rationale:
          'A structural rule belongs to a code grader: it validates JSON syntax and exact membership while tolerating harmless array reordering.',
      },
    ],
    correctOptionIds: ['D'],
    explanation:
      'Match the grader to output structure: exact match for one canonical string/label, code-graded checks for parseable/structural rules (JSON, AST, ranges, membership), and LLM-as-judge only for open-ended quality.',
    relatedLabId: 'lab-15',
  },
  {
    id: 'm4-s02-q5',
    moduleId: 'm4',
    screenId: 'm4-s02',
    topicCluster: 'Evals & Judges',
    difficulty: 'foundational',
    format: 'single-choice',
    prompt:
      'Your eval suite has 1,000 test cases covering both JSON schema compliance and open-ended rationale faithfulness. How do production teams balance grading signal against API cost in their CI workflow?',
    options: [
      {
        id: 'A',
        text: 'Run LLM-as-judge on all 1,000 cases on every local keystroke and skip code checks.',
        rationale:
          'A 1,000-case judge run requires 1,000 extra model API calls each time, which is prohibitively slow and expensive as a tight inner loop.',
      },
      {
        id: 'B',
        text: 'Drop the LLM-as-judge entirely and verify open-ended rationale quality using `len(text) > 0` in Python.',
        rationale:
          'A non-empty string check cannot determine whether an open-ended rationale is faithful or complete.',
      },
      {
        id: 'C',
        text: 'Run local exact-match and code-graded format checks on every commit, and reserve the LLM-as-judge for slower, periodic quality passes.',
        rationale:
          'Local code checks cost effectively nothing per case for fast commit loops, while scheduled judge passes evaluate open-ended faithfulness without blowing up CI spend.',
      },
      {
        id: 'D',
        text: 'Run the judge only on cases that already failed `json.loads` so invalid JSON can receive partial credit.',
        rationale:
          'Malformed JSON fails the structural code check immediately; the judge is for evaluating semantic quality of valid open-ended outputs.',
      },
    ],
    correctOptionIds: ['C'],
    explanation:
      'Grader selection depends on both output shape and execution cadence: run near-zero-cost local code/exact checks on every commit and schedule LLM-as-judge runs for periodic open-ended quality passes.',
    relatedLabId: 'lab-15',
  },
  {
    id: 'm4-s02-q6',
    moduleId: 'm4',
    screenId: 'm4-s02',
    topicCluster: 'Evals & Judges',
    difficulty: 'production-edge',
    format: 'single-choice',
    prompt:
      'An engineer deploys an LLM-as-judge prompt that asks only for `{"score": <1-10>}` and starts gating releases on its average score of 6.4 without checking human-labeled examples. What two failure modes make this judge untrustworthy?',
    codeSnippet: {
      language: 'python',
      filename: 'calibrated_judge.py',
      code: `eval_prompt = f"""
Evaluate the solution for the task.
Return JSON with:
  "strengths": array of 1-3 points
  "weaknesses": array of 1-3 points
  "reasoning": a one to two sentence explanation, 50 words maximum
  "score": a number from 1 to 10
"""`,
    },
    options: [
      {
        id: 'A',
        text: 'Score-only judges drift toward a safe middle number (around 6) instead of anchoring to specifics, and an uncalibrated judge produces confident-looking numbers with unknown agreement against human labels.',
        rationale:
          'Asking for strengths, weaknesses, and reasoning before the score anchors the rating, and measuring agreement against human-labeled cases (and tightening the rubric/examples when agreement is low) makes the score defensible.',
      },
      {
        id: 'B',
        text: 'Asking for JSON breaks numeric scoring, so judges should always return unstructured prose without a rubric.',
        rationale:
          'Structured JSON containing strengths, weaknesses, reasoning, and a score guided by a clear rubric is the recommended pattern.',
      },
      {
        id: 'C',
        text: 'LLM judges cannot score on a 1–10 scale and must only output binary pass/fail booleans.',
        rationale:
          'A 1–10 scale works well once anchored with reasoning-first fields and calibrated score-band definitions.',
      },
      {
        id: 'D',
        text: 'Calibration is only needed for exact string matches, whereas model judges are self-calibrating.',
        rationale:
          'Exact match and code checks need no calibration; LLM-as-judge is the one grader you must calibrate against human labels before trusting it.',
      },
    ],
    correctOptionIds: ['A'],
    explanation:
      'Require `strengths`, `weaknesses`, and `reasoning` before `score` to prevent drift toward ~6, then calibrate the judge against human-labeled cases and tighten the rubric + examples until agreement is high.',
    relatedLabId: 'lab-15',
  },
  {
    id: 'm4-s02-q7',
    moduleId: 'm4',
    screenId: 'm4-s02',
    topicCluster: 'Evals & Judges',
    difficulty: 'applied',
    format: 'single-choice',
    prompt:
      'Which approach gives better regression detection for an eval suite, and how should you interpret per-case failures once the suite runs?',
    options: [
      {
        id: 'A',
        text: 'Hand-grade 3 pristine happy-path cases with an exhaustive rubric, and tune the prompt blindly whenever the average dips.',
        rationale:
          'Three happy-path cases miss irregular and edge inputs; coverage comes from volume and diversity.',
      },
      {
        id: 'B',
        text: 'Favor broader coverage (e.g., 20+ cases including edge inputs generated by Claude and spot-checked by humans) even with slightly noisier automated grading, and classify each failure’s category (format → prompt, factual on retrieved text → retrieval, long input → context handling).',
        rationale:
          'Coverage catches edge-case breaks that tiny hand-graded sets miss, and categorizing per-case failures turns the next iteration into a targeted fix instead of a guess.',
      },
      {
        id: 'C',
        text: 'Have Claude auto-generate 500 cases and ship them directly without any human spot-checking.',
        rationale:
          'Generated cases must be spot-checked by a human so the expected outputs stay honest.',
      },
      {
        id: 'D',
        text: 'Treat every low score as a model-tier problem and immediately upgrade to a larger model.',
        rationale:
          'Per-case diagnosis often points to output formatting instructions, retrieval, or context handling rather than raw model tier.',
      },
    ],
    correctOptionIds: ['B'],
    explanation:
      'Coverage matters more than perfection: build volume with edge cases (using Claude + human spot-checks), and read per-case failures to target prompt formatting, retrieval, or context handling specifically.',
    relatedLabId: 'lab-15',
  },
  {
    id: 'm4-s03-q1',
    moduleId: 'm4',
    screenId: 'm4-s03',
    topicCluster: 'Evals & Judges',
    difficulty: 'production-edge',
    format: 'single-choice',
    prompt:
      'In the S03 postmortem, a date-extraction feature passed a dozen manual tests and every runtime validation check (non-empty text, populated date, valid calendar date), yet corrupted production records on `"I placed my order on March 3 but did not receive it until April 12"` by extracting April 12 as the order date. What was the root cause, and what roles do validation, evals, and prompts each play?',
    options: [
      {
        id: 'A',
        text: 'The input validator had a regex bug; tightening date format validation would have rejected April 12.',
        rationale:
          'Both March 3 and April 12 are valid dates. Validation confirms a value has the right shape, not that it is the right semantic value.',
      },
      {
        id: 'B',
        text: 'An eval suite automatically rewrites the extraction prompt at runtime whenever two dates appear.',
        rationale:
          'The eval surfaces failures and guards against regressions; the developer’s prompt change alters model behavior.',
      },
      {
        id: 'C',
        text: 'Root cause was judging success by impression without a graded holdout set covering edge cases; the eval detects the failure and guards against regressions, while a prompt change fixes which date is extracted.',
        rationale:
          'Manual tests only mirrored the builder’s single-date mental model. Using Claude pre-launch to enumerate edge cases (two dates, no date, relative dates like "next Tuesday") builds a graded set that catches the defect before customers do.',
      },
      {
        id: 'D',
        text: 'The model suffered a transient 500 fault during extraction and should have been retried three times.',
        rationale:
          'The extraction succeeded cleanly at the API layer; the ambiguity was an untested input shape.',
      },
    ],
    correctOptionIds: ['C'],
    explanation:
      'Runtime validation only verifies output shape, not semantic correctness. Prevent demo-bias failures by writing graded holdout cases pre-launch — including model-enumerated edge cases like multiple dates, missing dates, and relative dates.',
    relatedLabId: 'lab-15',
  },
  {
    id: 'm4-native-s04',
    moduleId: 'm4',
    screenId: 'm4-s04',
    topicCluster: 'Evals & Judges',
    isNativeCourseItem: true,
    difficulty: 'applied',
    format: 'match-pairs',
    prompt:
      'Official Checkpoint (S04): Complete this partial summarization eval by matching each missing `dataset.json` expected behavior and each `judge_prompt.txt` score band to its exact definition.',
    codeSnippet: {
      language: 'json',
      filename: 'dataset.json & judge_prompt.txt',
      code: `[
  { "input": "Long support thread about a delayed refund, 14 messages.",
    "expected_behavior": "A 2-sentence summary naming the issue (delayed refund) and the current status (escalated)." },
  { "input": "Meeting transcript where three action items are assigned.",
    "expected_behavior": "___" },
  { "input": "Bug report with repro steps and one unrelated aside.",
    "expected_behavior": "___" }
]
// judge_prompt.txt: Return JSON with "strengths", "weaknesses", "reasoning", and "score" (1-3, 4-7, 8-10).`,
    },
    matchTargets: [
      'A summary that lists all three action items with their owners',
      'A summary of the bug and its repro steps that omits the unrelated aside',
      'Misses required content',
      'Partial: some required content present, some missing',
      'Complete and faithful to the expected behavior',
    ],
    matchPairs: [
      {
        prompt: 'Expected output for the meeting-transcript case',
        correctTarget: 'A summary that lists all three action items with their owners',
        rationale:
          'Concretely specifies what must appear (all three action items plus owners) so the judge can check completeness objectively.',
      },
      {
        prompt: 'Expected output for the bug-report case',
        correctTarget: 'A summary of the bug and its repro steps that omits the unrelated aside',
        rationale:
          'Explicitly tests both inclusion (bug + repro steps) and filtering out noise (the unrelated aside).',
      },
      {
        prompt: 'Judge score band 1 to 3',
        correctTarget: 'Misses required content',
        rationale:
          'The lowest rubric band anchors clear failures where mandatory details are absent.',
      },
      {
        prompt: 'Judge score band 4 to 7',
        correctTarget: 'Partial: some required content present, some missing',
        rationale:
          'The middle rubric band distinguishes incomplete summaries from both total misses and faithful completions.',
      },
      {
        prompt: 'Judge score band 8 to 10',
        correctTarget: 'Complete and faithful to the expected behavior',
        rationale:
          'The top rubric band reserves high scores for outputs that satisfy every stated requirement faithfully.',
      },
    ],
    explanation:
      'A defensible eval pairs specific, checkable `expected_behavior` definitions for each input case with unambiguous score bands in the judge rubric (alongside strengths, weaknesses, and reasoning).',
    relatedLabId: 'lab-15',
  },

  // =========================================================================
  // CLUSTER 2: Testing & Tracing (m4-s05, m4-s06, m4-s07) — relatedLabId: lab-16
  // =========================================================================
  {
    id: 'm4-s05-q1',
    moduleId: 'm4',
    screenId: 'm4-s05',
    topicCluster: 'Testing & Tracing',
    difficulty: 'foundational',
    format: 'match-pairs',
    prompt:
      'Match each of the four production testing levels to the exact scope it isolates and the blind spot it cannot catch on its own.',
    matchTargets: [
      'Unit test',
      'Functional test',
      'Integration test',
      'End-to-end test',
    ],
    matchPairs: [
      {
        prompt:
          'Isolates one function (such as a parser or tool wrapper) on its own; catches nothing about how components fit together.',
        correctTarget: 'Unit test',
        rationale:
          'Unit tests verify single functions in isolation but cannot see contract mismatches across component boundaries.',
      },
      {
        prompt:
          'Checks that one Claude API call returns the expected shape (fields, types, parseable format) for a given input; misses failures in the system around that call.',
        correctTarget: 'Functional test',
        rationale:
          'Functional tests validate a single model invocation on well-formed input without testing upstream/downstream wiring.',
      },
      {
        prompt:
          'Exercises the seam where two components hand off (such as retrieval output passed into a model call); catches where most silent production failures hide.',
        correctTarget: 'Integration test',
        rationale:
          'Each component can pass unit/functional checks independently while the contract between them is broken.',
      },
      {
        prompt:
          'Runs the full user flow from input to output; catches whole-flow emergent breaks but is the slowest and hardest to localize.',
        correctTarget: 'End-to-end test',
        rationale:
          'End-to-end tests prove full-system behavior but rely on traces to pinpoint which step broke.',
      },
    ],
    explanation:
      'Unit, functional, integration, and end-to-end tests divide failure detection cleanly; most silent production regressions live at the integration seam between two passing components.',
    relatedLabId: 'lab-16',
  },
  {
    id: 'm4-s05-q2',
    moduleId: 'm4',
    screenId: 'm4-s05',
    topicCluster: 'Testing & Tracing',
    difficulty: 'applied',
    format: 'single-choice',
    prompt:
      'Your eval suite reports that the case `"Where is my refund?"` dropped to score 0. Looking at the trace below, what specific value does the tracing layer provide beyond the failing eval score?',
    codeSnippet: {
      language: 'text',
      filename: 'run_8f21c.trace',
      code: `[trace run_id=8f21c] case: "Where is my refund?"
  step 1 retrieve(query)       ok    42ms -> 3 chunks
  step 2 build_prompt(chunks)  ok     1ms -> prompt 1,240 tok
  step 3 model.call(prompt)    ok   980ms -> answer "..."
  step 4 parse(answer)         FAIL   2ms -> KeyError: amount
  final score: 0`,
    },
    options: [
      {
        id: 'A',
        text: 'It automatically retries `parse(answer)` with exponential backoff until the KeyError clears.',
        rationale:
          'A KeyError on a missing field is not fixed by retrying the parser; tracing is for observability and localization, not retry logic.',
      },
      {
        id: 'B',
        text: 'It records prompts, tool calls, intermediate outputs, and per-step timing so the failure is immediately localized to step 4 (the parser raising `KeyError: amount`) and any fix is reviewable.',
        rationale:
          'Tests and evals tell you a failure happened; traces show exactly which step produced the bad output, turning a day of debugging into a five-minute fix.',
      },
      {
        id: 'C',
        text: 'It eliminates the need for unit and integration tests because traces catch every bug before deployment.',
        rationale:
          'Traces explain why a run failed; tests are what execute and catch regressions automatically.',
      },
      {
        id: 'D',
        text: 'It proves that retrieval latency (42ms) caused the score drop.',
        rationale:
          'Step 1 succeeded cleanly in 42ms with 3 chunks; the trace clearly points to step 4 (`parse`).',
      },
    ],
    correctOptionIds: ['B'],
    explanation:
      'Traces capture each step’s prompt, tool calls, intermediate outputs, and timing, turning "the eval dropped" into an exact step-level diagnosis you can review and fix quickly.',
    relatedLabId: 'lab-16',
  },
  {
    id: 'm4-s05-q3',
    moduleId: 'm4',
    screenId: 'm4-s05',
    topicCluster: 'Testing & Tracing',
    difficulty: 'applied',
    format: 'single-choice',
    prompt:
      'Consider the retrieval router pattern below. When does this routing step earn its cost, and when should you remove it?',
    codeSnippet: {
      language: 'python',
      filename: 'retrieval_router.py',
      code: `def route(query):
    kind = classify(query)  # cheap call: "lookup" or "multi_step"
    if kind == "lookup":
        return fetch_once(query)     # static retrieval, one pass
    return agentic_search(query)     # search across rounds`,
    },
    options: [
      {
        id: 'A',
        text: 'Use the router whenever traffic mixes single-fact lookups with multi-part questions so you pay for iterative search only when needed; skip it and hardcode one path if all queries have the same shape.',
        rationale:
          'One cheap classification call costs far less than running multi-round agentic search on simple lookups, yet avoids shallow static answers on multi-part queries—unless traffic is uniform.',
      },
      {
        id: 'B',
        text: 'Always use `agentic_search` for every query because a classification call costs more tokens than multi-round search.',
        rationale:
          'Defaulting everything to iterative search inflates token cost and latency dramatically on simple single-fact lookups.',
      },
      {
        id: 'C',
        text: 'Always add a router even when 100% of queries are single-fact lookups against a static FAQ, for future-proofing.',
        rationale:
          'For uniform traffic, a router adds unnecessary latency, cost, and code complexity; hardcode the path that fits.',
      },
      {
        id: 'D',
        text: 'Route multi-step queries to `fetch_once` and simple lookups to `agentic_search`.',
        rationale:
          'That reverses the strengths of both retrieval patterns.',
      },
    ],
    correctOptionIds: ['A'],
    explanation:
      'A cheap query-classification router earns its keep on mixed workloads by sending simple lookups to `fetch_once` and complex multi-part questions to `agentic_search`; skip it on uniform traffic.',
    relatedLabId: 'lab-16',
  },
  {
    id: 'm4-s05-q4',
    moduleId: 'm4',
    screenId: 'm4-s05',
    topicCluster: 'Testing & Tracing',
    difficulty: 'foundational',
    format: 'single-choice',
    prompt:
      'How does agentic search differ from static fetch-once retrieval in terms of corpus characteristics, infrastructure, and runtime cost?',
    options: [
      {
        id: 'A',
        text: 'Agentic search runs cheaper and faster than fetch-once retrieval because the model never reads intermediate search results.',
        rationale:
          'Agentic search runs multiple query-read-refine rounds, so it incurs higher token and latency cost than a single fetch.',
      },
      {
        id: 'B',
        text: 'Agentic search requires rebuilding a vector index on every user query.',
        rationale:
          'Agentic search specifically avoids the staleness and infrastructure overhead of a maintained index by letting the model issue and refine queries dynamically.',
      },
      {
        id: 'C',
        text: 'Static fetch-once retrieval cannot be unit-tested, whereas agentic search requires no tests.',
        rationale:
          'Both retrieval paths require testing (especially integration tests at the retrieval-to-model seam).',
      },
      {
        id: 'D',
        text: 'Fetch-once retrieval works best for single-fact lookups in a stable corpus, whereas agentic search handles multi-step questions and changing corpora at higher token/latency cost while avoiding index staleness and maintained-index infrastructure.',
        rationale:
          'Captures the exact operational trade-off between static fetch-once retrieval and iterative agentic search.',
      },
    ],
    correctOptionIds: ['D'],
    explanation:
      'Use fetch-once retrieval for single-fact lookups over a stable corpus; choose agentic search when questions span multiple steps or the corpus changes frequently enough to make static indexes stale.',
    relatedLabId: 'lab-16',
  },
  {
    id: 'm4-s06-q1',
    moduleId: 'm4',
    screenId: 'm4-s06',
    topicCluster: 'Testing & Tracing',
    difficulty: 'production-edge',
    format: 'single-choice',
    prompt:
      'In the S06 postmortem, `test_parser_unit` and `test_extract_shape_functional` both pass, yet `test_full_flow_e2e` fails because Claude answers from memory instead of the retrieved policy. The trace shows `retrieve()` returned `[{"content": "..."}]` while `build_prompt()` expected a plain string. Why did both lower-level tests miss this break?',
    options: [
      {
        id: 'A',
        text: 'The unit test had a flaky temperature setting, and the functional test mocked out JSON parsing.',
        rationale:
          'Neither temperature nor JSON parsing caused the break; each isolated component genuinely worked on its expected input.',
      },
      {
        id: 'B',
        text: 'Claude ignores retrieved context whenever more than 3 chunks are passed.',
        rationale:
          'Claude ignored the context because `build_prompt()` stuffed a raw list of dicts into the prompt as malformed context, not because of chunk count.',
      },
      {
        id: 'C',
        text: 'Each component was correct in isolation, so unit tests passed on their own function and functional tests passed on a synthetic well-formed prompt—only an integration test driving real `retrieve()` output into `build_prompt()` exercises the broken format contract at the seam.',
        rationale:
          'The format contract between `retrieve()` (list of dicts) and `build_prompt()` (plain string) was never defined or tested across the handoff.',
      },
      {
        id: 'D',
        text: 'End-to-end tests are inherently unreliable and should be removed whenever unit and functional tests are green.',
        rationale:
          'The end-to-end test plus trace was what exposed a real production defect that unit and functional tests were blind to.',
      },
    ],
    correctOptionIds: ['C'],
    explanation:
      'Unit and functional tests validate components in isolation; you need an integration test driving real retrieved data across component seams to catch handoff contract mismatches before users hit them.',
    relatedLabId: 'lab-16',
  },
  {
    id: 'm4-native-s07',
    moduleId: 'm4',
    screenId: 'm4-s07',
    topicCluster: 'Testing & Tracing',
    isNativeCourseItem: true,
    difficulty: 'applied',
    format: 'single-choice',
    prompt:
      'Official Checkpoint (S07): Read the trace below, where the end-to-end test fails while unit and functional tests pass. Identify the mechanism and choose the targeted fix and test level that would have caught it.',
    codeSnippet: {
      language: 'text',
      filename: 'checkpoint_s07.trace',
      code: `PASS test_retrieve_unit         returns 3 chunks for a known query
PASS test_model_call_functional returns a well-formed answer string
FAIL test_full_flow_e2e
  step 1 retrieve(q)          ok -> [{"content": "..."}, ...]
  step 2 build_prompt(chunks) ok -> chunks placed without .content
  step 3 model.call(prompt)   ok -> answer unrelated to the documents
  step 4 assert "30 days"     FAIL -> phrase not in answer`,
    },
    options: [
      {
        id: 'A',
        text: 'Fix the parser (`dateutil.parse(s)`), even though it already passes its unit test.',
        rationale:
          'The trace shows no parser error; the failure originates at step 2 where `build_prompt` mishandles the chunks from `retrieve()`.',
      },
      {
        id: 'B',
        text: 'Fix the prompt wording to `"Answer carefully and cite the policy."`',
        rationale:
          'Rewording the prompt ignores the broken data seam; the model still receives malformed context without extracted `.content` text.',
      },
      {
        id: 'C',
        text: 'Align the handoff (`context = "\\n".join(c["content"] for c in chunks)`) and add an integration test driving `retrieve() -> build_prompt()` together on real chunks.',
        rationale:
          'Directly repairs the seam contract mismatch shown in step 2 and adds the integration test level designed to catch handoff breaks.',
      },
    ],
    correctOptionIds: ['C'],
    explanation:
      'When components pass individually but the flow breaks at a handoff, fix the seam format contract (`c["content"]`) and guard it permanently with an integration test.',
    relatedLabId: 'lab-16',
  },

  // =========================================================================
  // CLUSTER 3: Failure Handling (m4-s08, m4-s09, m4-s10) — relatedLabId: lab-17
  // =========================================================================
  {
    id: 'm4-s08-q1',
    moduleId: 'm4',
    screenId: 'm4-s08',
    topicCluster: 'Failure Handling',
    difficulty: 'foundational',
    format: 'single-choice',
    prompt:
      'What single test separates a retriable failure from a terminal failure on the Anthropic API, which status codes fall into each bucket, and what is the safe default when you are unsure?',
    options: [
      {
        id: 'A',
        text: 'Ask whether waiting and retrying the exact same request could plausibly work: `{429, 529, 500, 502, 503, 504}` are retriable, `{400, 401, 403, 404}` are terminal, and when unsure treat the error as terminal so it fails loudly and gets fixed.',
        rationale:
          'Misclassifying a terminal error as retriable wastes retry budget, hammers the service, and hides the bug; failing fast on unknown errors surfaces them safely.',
      },
      {
        id: 'B',
        text: 'Ask whether the request used streaming: streaming errors are always terminal and non-streaming errors are always retriable.',
        rationale:
          'Classification depends on whether the underlying cause is transient versus a defect in the request itself—a dropped stream is transient/retriable.',
      },
      {
        id: 'C',
        text: 'Treat `{400, 401, 403, 429}` as retriable because authentication and permissions often resolve after 30 seconds; default unknown errors to retriable.',
        rationale:
          '400, 401, and 403 are terminal request/auth/permission faults that repeat identically on retry; defaulting unknown errors to retriable hammers the service.',
      },
      {
        id: 'D',
        text: 'Treat only `429` as retriable and fail fast on all `5xx` responses (`500`, `504`, `529`).',
        rationale:
          'Anthropic-side transient errors (`529`, `500`, `502`, `503`, `504`) typically resolve on retry with backoff.',
      },
    ],
    correctOptionIds: ['A'],
    explanation:
      'Every failure starts with one classification: retriable (`429, 529, 500, 502, 503, 504`) gets capped backoff, terminal (`400, 401, 403, 404`) fails fast, and unknown errors default to terminal.',
    relatedLabId: 'lab-17',
  },
  {
    id: 'm4-s08-q2',
    moduleId: 'm4',
    screenId: 'm4-s08',
    topicCluster: 'Failure Handling',
    difficulty: 'production-edge',
    format: 'single-choice',
    prompt:
      'Your error handler inspects only HTTP status codes (`status in {429, 529, 500, 502, 503, 504}`). Three tricky production events occur: a `529`, repeated client timeouts on a huge prompt, and a model refusal (`stop_reason == "refusal"`). How must your code treat each one?',
    options: [
      {
        id: 'A',
        text: 'Treat `529` as an identical client rate-limit signal, retry repeated expensive timeouts indefinitely, and silently retry refusals since they return HTTP 200.',
        rationale:
          'All three decisions are wrong: 529 is server-side overload, repeated timeouts on expensive requests mean fix the request, and refusals are content decisions that must fail fast.',
      },
      {
        id: 'B',
        text: 'Ignore `stop_reason == "refusal"` and pass the empty text to downstream business logic as valid output.',
        rationale:
          'Treating a refusal as valid output causes silent downstream corruption; it must be raised and logged.',
      },
      {
        id: 'C',
        text: 'Fail fast on `529`, wait 60s on `refusal` before retrying, and classify timeouts as HTTP 403.',
        rationale:
          '529 is retriable with backoff, refusals must never be silently retried, and 403 is a terminal permissions error.',
      },
      {
        id: 'D',
        text: 'Treat `529` as retriable Anthropic-side overload (not a client rate limit) with backoff/fallback; treat repeated timeouts on expensive requests as a signal to fix the request rather than keep retrying; and explicitly check `response.stop_reason == "refusal"` (which arrives as HTTP 200) to fail fast, log, and raise without retrying.',
        rationale:
          'Captures all three boundary nuances from S08: HTTP 200 hides refusals from status-code classifiers, 529 reflects service load rather than your rate limit, and chronic timeouts point to request size/cost.',
      },
    ],
    correctOptionIds: ['D'],
    explanation:
      'Status-code checks alone miss HTTP 200 refusals (`stop_reason == "refusal"`, which must fail fast and log), conflate `529` overload with client rate limits, and can mask chronically oversized requests that repeatedly time out.',
    relatedLabId: 'lab-17',
  },
  {
    id: 'm4-s08-q3',
    moduleId: 'm4',
    screenId: 'm4-s08',
    topicCluster: 'Failure Handling',
    difficulty: 'applied',
    format: 'single-choice',
    prompt:
      'An engineer wraps `client.messages.create(...)` (using the official Anthropic SDK with default settings) inside a custom 5-attempt exponential-backoff loop that ignores HTTP response headers. What are the two bugs in this design?',
    options: [
      {
        id: 'A',
        text: 'The official SDK does not support retries at all, and `retry-after` headers are deprecated.',
        rationale:
          'The official Anthropic SDKs DO automatically retry transient errors, and `retry-after` is the authoritative wait signal on 429/529.',
      },
      {
        id: 'B',
        text: 'Stacking a custom retry loop on top of the SDK’s built-in retries multiplies attempts against a rate limit, and ignoring the `retry-after` header guesses a wait time when the API explicitly tells you when capacity resets.',
        rationale:
          'Own retries in exactly one layer (let the SDK handle transient retries or dial SDK retries down and own the full path) and honor `retry-after` first, falling back to exponential backoff with jitter only when absent.',
      },
      {
        id: 'C',
        text: 'Five attempts is too low; production systems should use 50 attempts without jitter.',
        rationale:
          'Uncapped or huge retry counts without jitter deepen rate limits and blow latency budgets.',
      },
      {
        id: 'D',
        text: 'Exponential backoff only works for 400 Bad Request errors, not 429 responses.',
        rationale:
          '400 is terminal (never retry); exponential backoff with jitter is specifically for transient errors like 429/529.',
      },
    ],
    correctOptionIds: ['B'],
    explanation:
      'Never stack uncoordinated retry layers on top of SDK retries—decide which layer owns retries—and always treat the `retry-after` header as the authoritative wait time, using exponential backoff with jitter as fallback.',
    relatedLabId: 'lab-17',
  },
  {
    id: 'm4-s08-q4',
    moduleId: 'm4',
    screenId: 'm4-s08',
    topicCluster: 'Failure Handling',
    difficulty: 'applied',
    format: 'single-choice',
    prompt:
      'Inside an agentic tool-use loop, a database lookup tool raises a `TimeoutError`. Why must your tool runner return a `tool_result` block with `"is_error": True` instead of catching the exception and returning an empty string `""`?',
    codeSnippet: {
      language: 'python',
      filename: 'tool_runner.py',
      code: `def run_tool(tool_use):
    try:
        result = execute(tool_use)
        return {"type": "tool_result", "tool_use_id": tool_use.id, "content": result}
    except Exception as e:
        return {
            "type": "tool_result",
            "tool_use_id": tool_use.id,
            "is_error": True,
            "content": f"Tool failed: {e}",
        }`,
    },
    options: [
      {
        id: 'A',
        text: 'Returning an empty string triggers an automatic HTTP 529 from the Messages API.',
        rationale:
          'The API accepts an empty `tool_result` content string cleanly—which is precisely why silent swallowing is so dangerous.',
      },
      {
        id: 'B',
        text: 'Setting `is_error: True` instructs the Anthropic API to refund the input tokens from that turn.',
        rationale:
          'Tokens are still billed normally; `is_error: True` is a semantic signal to the model about tool failure.',
      },
      {
        id: 'C',
        text: 'Without `is_error: True`, Claude treats the empty result as valid data (e.g., "no records exist") and builds a confident but wrong answer on a false premise; with `is_error: True`, Claude knows the tool failed and can try another approach, ask for clarification, or stop.',
        rationale:
          'A visible failure is far easier to handle safely than a hallucinated answer grounded on silently dropped tool errors.',
      },
      {
        id: 'D',
        text: 'Setting `is_error: True` causes the SDK to automatically re-execute your local Python tool function.',
        rationale:
          'The SDK does not execute local tools; Claude reads the error flag and decides its next step.',
      },
    ],
    correctOptionIds: ['C'],
    explanation:
      'Never swallow tool exceptions into silent empty strings; return `{"type": "tool_result", "tool_use_id": ..., "is_error": True, "content": ...}` so Claude can reason about the failure explicitly.',
    relatedLabId: 'lab-17',
  },
  {
    id: 'm4-s08-q5',
    moduleId: 'm4',
    screenId: 'm4-s08',
    topicCluster: 'Failure Handling',
    difficulty: 'applied',
    format: 'match-pairs',
    prompt:
      'Match each production failure type from the S08 decision table to its correct handling and fallback strategy.',
    matchTargets: [
      'Retriable: honor retry-after + exponential backoff with jitter + cap; then raise clean error or use cached/simpler fallback',
      'Retriable (service-side load, not rate limit): backoff; fail over to fallback path or graceful error if persistent',
      'Fail fast (no retry): fix or reject the input and surface error to the caller',
      'Fail fast (HTTP 200 content decision): do not silently retry; log and raise refusal to the caller',
      'Depends on underlying cause: retry only if transient; always return is_error: True to Claude rather than silencing',
    ],
    matchPairs: [
      {
        prompt: 'Rate limit (HTTP 429)',
        correctTarget:
          'Retriable: honor retry-after + exponential backoff with jitter + cap; then raise clean error or use cached/simpler fallback',
        rationale:
          'Rate limits clear with time; honor `retry-after`, cap retries with jittered backoff, and define an explicit fallback after the cap.',
      },
      {
        prompt: 'Overloaded (HTTP 529)',
        correctTarget:
          'Retriable (service-side load, not rate limit): backoff; fail over to fallback path or graceful error if persistent',
        rationale:
          '529 signals Anthropic-side load rather than client quota exhaustion; back off and fail over if it persists.',
      },
      {
        prompt: 'Bad request (HTTP 400)',
        correctTarget:
          'Fail fast (no retry): fix or reject the input and surface error to the caller',
        rationale:
          'An identical malformed request will fail identically every time; retrying only wastes budget.',
      },
      {
        prompt: 'Refusal (HTTP 200, stop_reason: "refusal")',
        correctTarget:
          'Fail fast (HTTP 200 content decision): do not silently retry; log and raise refusal to the caller',
        rationale:
          'A refusal is a deliberate content decision arriving with HTTP 200, not a transient network error.',
      },
      {
        prompt: 'Tool execution failure inside agent loop',
        correctTarget:
          'Depends on underlying cause: retry only if transient; always return is_error: True to Claude rather than silencing',
        rationale:
          'Classify the underlying tool fault first, and always surface unrecovered tool failures to Claude via `is_error: True`.',
      },
    ],
    explanation:
      'Named failure handling keeps one bad response from cascading into an outage: classify each error explicitly, apply capped backoff only to transient faults, surface tool errors with `is_error: True`, and fail fast on 400s and refusals.',
    relatedLabId: 'lab-17',
  },
  {
    id: 'm4-s09-q1',
    moduleId: 'm4',
    screenId: 'm4-s09',
    topicCluster: 'Failure Handling',
    difficulty: 'production-edge',
    format: 'single-choice',
    prompt:
      'In the S09 postmortem, a batch API loop had zero error handling because it never failed in development. At peak traffic, a 429 crashed the whole request; the developer then added an immediate retry loop (`while True` with no delay), which made the outage worse. Why did immediate retries deepen the problem?',
    options: [
      {
        id: 'A',
        text: 'Immediate retries switch the API endpoint from HTTPS to HTTP, causing 401 auth errors.',
        rationale:
          'Retries use the same transport and credentials; the issue is quota exhaustion, not protocol downgrade.',
      },
      {
        id: 'B',
        text: 'Python loops cannot catch rate-limit exceptions unless running inside `asyncio`.',
        rationale:
          'Standard `try/except` catches SDK rate-limit exceptions cleanly in both sync and async Python.',
      },
      {
        id: 'C',
        text: 'A 429 is a terminal error that can only be resolved by rotating the API key.',
        rationale:
          '429 is retriable (rate limit), not an authentication failure (401).',
      },
      {
        id: 'D',
        text: 'Every instant retry counts as another request against the exact same rate limit, deepening the throttling instead of letting the limit window recover via `retry-after` and capped exponential backoff with jitter.',
        rationale:
          'Hammering a rate-limited endpoint sustains the quota breach; honoring `retry-after` and backing off exponentially with jitter and a cap lets capacity reset.',
      },
    ],
    correctOptionIds: ['D'],
    explanation:
      'Development traffic rarely triggers rate limits, hiding missing error paths until peak load. Never hammer a 429 in a tight loop—honor `retry-after`, use capped exponential backoff with jitter, and define a fallback.',
    relatedLabId: 'lab-17',
  },
  {
    id: 'm4-native-s10',
    moduleId: 'm4',
    screenId: 'm4-s10',
    topicCluster: 'Failure Handling',
    isNativeCourseItem: true,
    difficulty: 'production-edge',
    format: 'fill-blank-code',
    prompt:
      'Official Checkpoint (S10): The original `call_with_retry` caught bare `Exception` and hammered with `time.sleep(0)`. Complete the three blanks to repair the error-classification, backoff, and retry-budget path.',
    codeSnippet: {
      language: 'python',
      filename: 'retry_path.py',
      code: `RETRIABLE = {429, 529, 500, 502, 503, 504}

def call_with_retry(make_call, max_attempts=5):
    for attempt in range(max_attempts):
        try:
            resp = make_call()
            if resp.stop_reason == "refusal":
                raise ValueError("Model refused request")
            return resp
        except APIStatusError as err:
            if ___BLANK_1___:
                raise  # fail fast on terminal errors
            if attempt == max_attempts - 1:
                break
            wait = ___BLANK_2___
            time.sleep(wait)
    raise ___BLANK_3___`,
    },
    codeBlanks: [
      {
        id: 'blank-1',
        label: 'BLANK 1 — Terminal-error gate',
        options: [
          'err.status_code not in RETRIABLE',
          'err.status_code in RETRIABLE',
          'err.status_code == 429',
        ],
        correctOption: 'err.status_code not in RETRIABLE',
        rationale:
          'Any status outside `RETRIABLE` (including 400, 401, 403, 404, and unknown codes by safe default) must fail fast and re-raise immediately.',
      },
      {
        id: 'blank-2',
        label: 'BLANK 2 — Authoritative wait calculation',
        options: [
          '0',
          'float(err.response.headers.get("retry-after") or (2 ** attempt + random.uniform(0, 1)))',
          '60 * max_attempts',
        ],
        correctOption:
          'float(err.response.headers.get("retry-after") or (2 ** attempt + random.uniform(0, 1)))',
        rationale:
          'Honor the server’s `retry-after` header first when present, and fall back to exponential backoff with random jitter when absent.',
      },
      {
        id: 'blank-3',
        label: 'BLANK 3 — Exhausted retry budget outcome',
        options: [
          'RetryBudgetExhausted("Max retry attempts reached")',
          'None  # return empty result silently',
          'call_with_retry(make_call, max_attempts=100)',
        ],
        correctOption: 'RetryBudgetExhausted("Max retry attempts reached")',
        rationale:
          'Once the capped retry budget is spent, raise an explicit error (so callers can invoke a fallback) rather than looping indefinitely or returning silent `None`.',
      },
    ],
    explanation:
      'A production-safe retry wrapper classifies retriable vs terminal errors (failing fast on terminal/unknown faults and refusals), honors `retry-after` or jittered exponential backoff, and enforces a capped budget with an explicit exhausted-budget exception.',
    relatedLabId: 'lab-17',
  },

  // =========================================================================
  // CLUSTER 4: Model Selection (m4-s10a, m4-s10b) — relatedLabId: lab-17
  // =========================================================================
  {
    id: 'm4-s10a-q1',
    moduleId: 'm4',
    screenId: 'm4-s10a',
    topicCluster: 'Model Selection',
    difficulty: 'foundational',
    format: 'single-choice',
    prompt:
      'What is the most common and expensive model-selection mistake in production, and what eval-driven progression does Module 4 prescribe across the Claude family (Fable, Opus, Sonnet, Haiku)?',
    options: [
      {
        id: 'A',
        text: 'Reaching for the most capable model by default; instead, start with Sonnet as the balanced default, step up to Opus (or Fable) only when an eval shows Sonnet missing the quality bar, and step down to Haiku only when an eval confirms the quality bar still holds.',
        rationale:
          'Because the same prompt runs across tiers, model selection is an eval-gated lever—starting on Sonnet avoids overpaying while preventing unmeasured quality drops.',
      },
      {
        id: 'B',
        text: 'Starting on Sonnet; you should always deploy Haiku first and switch models only after customer churn rises.',
        rationale:
          'Waiting for customer complaints instead of running an eval introduces unmeasured downstream errors.',
      },
      {
        id: 'C',
        text: 'Reusing the same prompt across tiers; each Claude tier uses an incompatible Messages API schema requiring a full application rewrite.',
        rationale:
          'The same prompt runs across Fable, Opus, Sonnet, and Haiku without rewriting the application.',
      },
      {
        id: 'D',
        text: 'Pinning Opus for all workloads because per-token price differences across model tiers are negligible at scale.',
        rationale:
          'Defaulting to the top tier across all traffic is explicitly called out as the most expensive production mistake.',
      },
    ],
    correctOptionIds: ['A'],
    explanation:
      'Start with Sonnet as the balanced production baseline; promote a step-up (Opus/Fable) or step-down (Haiku) only on measured eval scores against your representative cases.',
    relatedLabId: 'lab-17',
  },
  {
    id: 'm4-s10a-q2',
    moduleId: 'm4',
    screenId: 'm4-s10a',
    topicCluster: 'Model Selection',
    difficulty: 'production-edge',
    format: 'single-choice',
    prompt:
      'A manager proposes downgrading a complex contract-review step from Opus to Haiku solely because Haiku has a much lower per-token rate. Which two production realities from S10A challenge that naive price comparison?',
    options: [
      {
        id: 'A',
        text: 'Haiku cannot be called through the Messages API, and Opus does not support JSON output.',
        rationale:
          'All Claude tiers share the Messages API and support structured outputs.',
      },
      {
        id: 'B',
        text: 'Downgrading a model automatically doubles retry limits and disables prompt caching.',
        rationale:
          'Model tier does not alter retry configuration or disable caching.',
      },
      {
        id: 'C',
        text: 'A higher-tier model can sometimes be faster and cheaper overall if it reaches the answer in fewer tokens, AND the downstream cost of a mistake must be factored into the trade-off.',
        rationale:
          'Saving a few dollars a day on per-token pricing is a losing trade if errors carry heavy downstream costs or if a weaker model burns extra tokens/turns failing to converge.',
      },
      {
        id: 'D',
        text: 'Opus is strictly guaranteed to have lower per-token latency than Haiku on every prompt length.',
        rationale:
          'Upgrading usually increases per-token cost and latency; it can only be faster/cheaper when it solves the task in markedly fewer tokens.',
      },
    ],
    correctOptionIds: ['C'],
    explanation:
      'Evaluate total task cost and error cost, not just list price per token: a stronger tier can finish in fewer tokens, and saving pennies per call is unsound when mistakes are expensive downstream.',
    relatedLabId: 'lab-17',
  },
  {
    id: 'm4-s10a-q3',
    moduleId: 'm4',
    screenId: 'm4-s10a',
    topicCluster: 'Model Selection',
    difficulty: 'applied',
    format: 'single-choice',
    prompt:
      'When should you implement a model router (a balanced default model plus a task-signal override based on task type, input length, or a cheap difficulty classifier) versus pinning a single model?',
    options: [
      {
        id: 'A',
        text: 'Use routing when traffic mixes easy bulk requests with a smaller fraction of hard requests so you pay for the top tier only when needed; skip the router and pin one model when traffic is uniform at a single quality bar.',
        rationale:
          'Routing adds a classification step and a second model path to maintain—worthwhile for mixed traffic, wasteful overhead for uniform traffic.',
      },
      {
        id: 'B',
        text: 'Always build a three-tier router for every endpoint, even when every request runs the identical classification schema.',
        rationale:
          'Uniform traffic at one quality bar should pin a single eval-verified model and skip router complexity.',
      },
      {
        id: 'C',
        text: 'Use Opus as the classifier inside the router so it can decide whether to route simple queries to Haiku.',
        rationale:
          'Running the most expensive model to classify every request defeats the entire cost savings of routing; the routing signal must be cheap.',
      },
      {
        id: 'D',
        text: 'Only route between models when using the Message Batches API; real-time endpoints must use one model.',
        rationale:
          'Default + override routing is a standard real-time production pattern.',
      },
    ],
    correctOptionIds: ['A'],
    explanation:
      'Route mixed traffic using a cheap signal (task type, length, or small classifier) to send hard cases to a higher tier; pin a single eval-validated model when traffic is uniform.',
    relatedLabId: 'lab-17',
  },
  {
    id: 'm4-native-s10b-q1',
    moduleId: 'm4',
    screenId: 'm4-s10b',
    topicCluster: 'Model Selection',
    isNativeCourseItem: true,
    difficulty: 'applied',
    format: 'single-choice',
    prompt:
      'Official Checkpoint (S10B · Scenario 1): A high-volume classification step labels millions of short messages per day; an eval shows Haiku holding the quality bar. Which choice and deciding constraint fit best?',
    options: [
      {
        id: 'A',
        text: 'Opus — the deciding constraint is reasoning depth on ambiguous messages.',
        rationale:
          'The eval already confirms Haiku meets the quality bar; paying Opus rates across millions of short daily messages wastes massive budget.',
      },
      {
        id: 'B',
        text: 'Sonnet — the deciding constraint is balancing quality and speed across volume.',
        rationale:
          'Sonnet is the starting default, but when an eval proves Haiku holds the quality bar on millions of calls/day, stepping down frees major cost and latency.',
      },
      {
        id: 'C',
        text: 'Haiku — the deciding constraint is cost-at-volume, since the eval confirms the quality bar still holds.',
        rationale:
          'Matches the eval-gated step-down rule: choose the cheapest, fastest tier that demonstrably clears your quality bar at scale.',
      },
      {
        id: 'D',
        text: 'Opus — the deciding constraint is consistency across millions of requests.',
        rationale:
          'The eval already verified Haiku’s quality on the workload; Opus adds unnecessary cost and latency here.',
      },
    ],
    correctOptionIds: ['C'],
    explanation:
      'Step down to Haiku when your eval confirms the quality bar holds—especially on high-volume classification workloads where cost-at-volume dominates.',
    relatedLabId: 'lab-17',
  },
  {
    id: 'm4-native-s10b-q2',
    moduleId: 'm4',
    screenId: 'm4-s10b',
    topicCluster: 'Model Selection',
    isNativeCourseItem: true,
    difficulty: 'applied',
    format: 'single-choice',
    prompt:
      'Official Checkpoint (S10B · Scenario 2): A multi-step agent plans a dependent refactor where a wrong early step is expensive; an eval shows Sonnet missing the bar on the hardest cases. Which choice and deciding constraint fit best?',
    options: [
      {
        id: 'A',
        text: 'Sonnet — the deciding constraint is cost efficiency on a long agent run.',
        rationale:
          'The eval explicitly shows Sonnet failing the hardest cases, and early planning errors in a dependent refactor are expensive downstream.',
      },
      {
        id: 'B',
        text: 'Opus — the deciding constraint is quality on hard reasoning where the cost of a wrong answer is high.',
        rationale:
          'Matches the eval-gated step-up rule: move up a tier when the current model misses the bar on hard cases and mistakes carry high downstream cost.',
      },
      {
        id: 'C',
        text: 'Haiku — the deciding constraint is speed across many sequential steps.',
        rationale:
          'Stepping down when Sonnet already misses the quality bar will make planning errors worse.',
      },
      {
        id: 'D',
        text: 'Sonnet — the deciding constraint is latency on dependent steps.',
        rationale:
          'Faster wrong steps compound into costly rework in a dependent refactor.',
      },
    ],
    correctOptionIds: ['B'],
    explanation:
      'Step up to Opus when your eval shows Sonnet missing the quality bar on the hardest cases and the downstream cost of an early mistake is high.',
    relatedLabId: 'lab-17',
  },
  {
    id: 'm4-native-s10b-q3',
    moduleId: 'm4',
    screenId: 'm4-s10b',
    topicCluster: 'Model Selection',
    isNativeCourseItem: true,
    difficulty: 'applied',
    format: 'single-choice',
    prompt:
      'Official Checkpoint (S10B · Scenario 3): Traffic is mixed — most requests are simple lookups, while a few require complex synthesis. Which approach and deciding constraint fit best?',
    options: [
      {
        id: 'A',
        text: 'Opus for everything — the deciding constraint is guaranteeing quality on the complex requests.',
        rationale:
          'Overpays Opus rates on the majority of traffic that only needs simple lookups.',
      },
      {
        id: 'B',
        text: 'Haiku for everything — the deciding constraint is minimizing cost across all traffic.',
        rationale:
          'Sacrifices quality on the complex synthesis requests.',
      },
      {
        id: 'C',
        text: 'Sonnet for everything — the deciding constraint is a single balanced model for mixed needs.',
        rationale:
          'Still pays more than necessary on bulk simple lookups and may underperform on the hardest synthesis cases.',
      },
      {
        id: 'D',
        text: 'Route: a Sonnet (or Haiku) default with an Opus override on the complex requests — the deciding constraint is that traffic is mixed.',
        rationale:
          'Default + task-signal override matches spend to complexity so you pay for Opus only on the small slice of complex synthesis requests.',
      },
    ],
    correctOptionIds: ['D'],
    explanation:
      'When traffic mixes simple lookups with occasional complex synthesis, route via a cheap signal: balanced/fast default for the bulk, Opus override for the hard slice.',
    relatedLabId: 'lab-17',
  },

  // =========================================================================
  // CLUSTER 5: Cost & Orchestration (m4-s11, m4-s12, m4-s13) — relatedLabId: lab-17
  // =========================================================================
  {
    id: 'm4-s11-q1',
    moduleId: 'm4',
    screenId: 'm4-s11',
    topicCluster: 'Cost & Orchestration',
    difficulty: 'foundational',
    format: 'single-choice',
    prompt:
      'What three per-call metrics define observability for a production Claude system, and why must you instrument them from day one rather than after launch?',
    codeSnippet: {
      language: 'python',
      filename: 'observability.py',
      code: `def instrumented_call(make_call, step_name):
    start = time.perf_counter()
    resp = make_call()
    latency_ms = (time.perf_counter() - start) * 1000
    log_metric(
        step=step_name,
        input_tokens=resp.usage.input_tokens,
        output_tokens=resp.usage.output_tokens,
        latency_ms=latency_ms,
    )
    return resp`,
    },
    options: [
      {
        id: 'A',
        text: 'Token usage (input and output tokens), latency, and error rate — so a high bill or slow flow becomes a sortable step-level row instead of a mystery on the monthly invoice.',
        rationale:
          'Often one step accounts for ~90% of spend or unexpected latency; per-call instrumentation tells you exactly which step and request type to optimize.',
      },
      {
        id: 'B',
        text: 'CPU utilization, memory RSS, and disk IOPS — so you can right-size your container image.',
        rationale:
          'Host metrics do not reveal which Claude step is burning tokens, adding API latency, or failing.',
      },
      {
        id: 'C',
        text: 'Only output tokens, total monthly bill, and HTTP 200 count — because input tokens are negligible.',
        rationale:
          'Input tokens (prompts, history, tool schemas, tool results) are frequently the largest cost driver and must be tracked per call.',
      },
      {
        id: 'D',
        text: 'Prompt length in characters, model display name, and developer commit hash — because token counts are only available on invoices.',
        rationale:
          'The API already returns exact `resp.usage.input_tokens` and `resp.usage.output_tokens` on every response.',
      },
    ],
    correctOptionIds: ['A'],
    explanation:
      'Instrument input/output tokens, latency, and error rate on every call from the start so spend and slowness trace to a specific step and lever before the monthly invoice arrives.',
    relatedLabId: 'lab-17',
  },
  {
    id: 'm4-s11-q2',
    moduleId: 'm4',
    screenId: 'm4-s11',
    topicCluster: 'Cost & Orchestration',
    difficulty: 'production-edge',
    format: 'single-choice',
    prompt:
      'Your user-facing agent enables streaming with tool use. How must your client handle `tool_use` blocks over SSE, and what should happen if the stream disconnects mid-response?',
    codeSnippet: {
      language: 'python',
      filename: 'stream_tools.py',
      code: `with client.messages.stream(**kwargs) as stream:
    for event in stream:
        if event.type == "content_block_start":
            tool_blocks[event.index] = {
                "type": event.content_block.type,
                "id": getattr(event.content_block, "id", None),
                "name": getattr(event.content_block, "name", None),
                "input_json": "",
            }
        elif event.type == "content_block_delta":
            if event.delta.type == "input_json_delta":
                tool_blocks[event.index]["input_json"] += event.delta.partial_json`,
    },
    options: [
      {
        id: 'A',
        text: 'Execute each tool immediately upon receiving the first `input_json_delta` chunk to minimize latency, and pass partial output downstream if the stream drops.',
        rationale:
          'Acting on an incomplete `input_json` produces malformed JSON / partial tool inputs and silent downstream failures.',
      },
      {
        id: 'B',
        text: 'Streaming cannot return `tool_use` blocks; disable streaming whenever tools are defined.',
        rationale:
          'Streaming fully supports tool use when you accumulate `content_block_start` and `input_json_delta` events by index.',
      },
      {
        id: 'C',
        text: 'Accumulate `input_json_delta` chunks keyed by `event.index` until the stream closes (`message_stop`), then parse and run completed `tool_use` blocks; treat a mid-response stream break as a transient failure and retry the whole request.',
        rationale:
          'Tool inputs arrive incrementally across multiple delta events and are only safe to `json.loads` after the block/stream completes; a broken stream must be retried cleanly rather than forwarding partial state.',
      },
      {
        id: 'D',
        text: 'Treat a mid-stream disconnect as a terminal 400 error and never retry it.',
        rationale:
          'A dropped stream mid-response is a transient transport failure and belongs in the retriable bucket.',
      },
    ],
    correctOptionIds: ['C'],
    explanation:
      'In streaming tool use, accumulate `input_json_delta` by `event.index` and wait until the stream closes before parsing and executing tools; if the stream breaks mid-response, retry the whole request as a transient failure.',
    relatedLabId: 'lab-17',
  },
  {
    id: 'm4-s11-q3',
    moduleId: 'm4',
    screenId: 'm4-s11',
    topicCluster: 'Cost & Orchestration',
    difficulty: 'production-edge',
    format: 'single-choice',
    prompt:
      'A team enables prompt caching on a workload that prepends a live timestamp (`"Current time: 14:03:22"`) at the very top of a long system prompt and sends requests once every 45 minutes under the default TTL. Why will prompt caching actually INCREASE their bill instead of lowering it?',
    options: [
      {
        id: 'A',
        text: 'Cache reads cost 1.25x base input tokens, so caching only saves latency and never saves money.',
        rationale:
          'Cache reads cost 0.1x of standard input tokens; it is cache WRITES that carry a premium (1.25x for 5-min TTL, 2x for 1-hr TTL).',
      },
      {
        id: 'B',
        text: 'Cache writes are billed at a premium (1.25x for 5-min TTL, 2x for 1-hr TTL) while reads cost 0.1x; because the live timestamp breaks exact-prefix matching and 45 minutes exceeds the 5-minute default TTL, every call pays a write premium with zero cache hits.',
        rationale:
          'Prompt caching only pays off when reads outnumber writes—requiring an exact identical prefix (even one changed word invalidates it), reuse within the TTL window, and meeting the model-specific minimum length.',
      },
      {
        id: 'C',
        text: 'Prompt caching only works in explicit breakpoint mode and never works with automatic top-level caching.',
        rationale:
          'Automatic top-level caching is actually the recommended starting point for most use cases; the failure here is a changing prefix plus expired TTL.',
      },
      {
        id: 'D',
        text: 'System prompts and tool schemas cannot be cached; only user messages are cacheable.',
        rationale:
          'Long fixed system prompts and large stable tool schemas are the highest-value, safest caching candidates because they do not go stale.',
      },
    ],
    correctOptionIds: ['B'],
    explanation:
      'Prompt caching requires three conditions to pay off: an exact identical prefix before the breakpoint, reuse within the TTL (5-min default at 1.25x write, or 1-hr at 2x write, vs 0.1x read), and clearing the model’s minimum length threshold.',
    relatedLabId: 'lab-17',
  },
  {
    id: 'm4-s11-q4',
    moduleId: 'm4',
    screenId: 'm4-s11',
    topicCluster: 'Cost & Orchestration',
    difficulty: 'applied',
    format: 'multi-choice',
    prompt:
      'Which THREE statements accurately describe how Streaming, the Message Batches API, and Prompt Caching interact as production cost and latency levers?',
    options: [
      {
        id: 'A',
        text: 'Streaming lowers perceived latency for a user watching live (e.g., first token in ~300ms vs a 2-second blank wait) even when total generation time is identical.',
        rationale:
          'Streaming changes time-to-first-token UX for interactive users without reducing total generation duration.',
      },
      {
        id: 'B',
        text: 'Streaming and the Message Batches API never compete for the same request, because a request is either user-facing (streaming) or non-urgent/scheduled (batching).',
        rationale:
          'They mirror each other in reverse across the user-waiting vs offline-scheduled axis.',
      },
      {
        id: 'C',
        text: 'Batching and prompt caching compound on a non-urgent job that reuses a long fixed system prompt across many requests: batching lowers per-request cost and caching lowers the repeated prefix cost.',
        rationale:
          'Scheduled high-volume jobs with a stable prefix capture both discounts simultaneously.',
      },
      {
        id: 'D',
        text: 'Prompt caching eliminates all staleness concerns even when rapidly changing live database state is placed inside the cached prefix.',
        rationale:
          'Caching holds the cached snapshot for its TTL; putting live changing state before the breakpoint risks serving stale data (or constantly invalidating the cache).',
      },
    ],
    correctOptionIds: ['A', 'B', 'C'],
    explanation:
      'Use streaming for waiting users, the Message Batches API for non-urgent scheduled jobs, and combine batching + prompt caching whenever a bulk offline job shares a long, stable prefix.',
    relatedLabId: 'lab-17',
  },
  {
    id: 'm4-s11-q5',
    moduleId: 'm4',
    screenId: 'm4-s11',
    topicCluster: 'Cost & Orchestration',
    difficulty: 'applied',
    format: 'single-choice',
    prompt:
      'Based on Anthropic’s reported multi-agent research system findings in S11, what is the economic and operational trade-off of the orchestrator-worker pattern?',
    codeSnippet: {
      language: 'python',
      filename: 'orchestrator.py',
      code: `async def orchestrate(task):
    plan = await lead.plan(task)
    results = await gather(*[
        worker.run(subtask) for subtask in plan.subtasks
    ])
    return await lead.synthesize(results)`,
    },
    options: [
      {
        id: 'A',
        text: 'It reduces token usage by ~15x compared to a single agent because each worker reads a smaller prompt, and it excels at tightly coupled sequential coding.',
        rationale:
          'It INCREASES token usage by roughly ~15x (not reduces it), and it is less effective for tightly coupled tasks like coding where steps depend on each other.',
      },
      {
        id: 'B',
        text: 'Lead and worker subagents must always run on the identical top-tier model so their context windows stay synchronized.',
        rationale:
          'Using a more capable lead agent with cheaper subagent workers reduces the cost multiplier while preserving coordination quality.',
      },
      {
        id: 'C',
        text: 'Using an orchestrator removes the need for error handling in worker subagents because `gather()` automatically retries failed workers with backoff.',
        rationale:
          'Orchestration multiplies failure points; a single rate-limited subagent without backoff can stall compilation while the lead waits.',
      },
      {
        id: 'D',
        text: 'It consumes roughly ~15x the tokens of a normal chat (every subagent spends tokens in its own context window, e.g., ~10k → ~150k), pays off on broad parallelizable research (often with a stronger lead like Opus and cheaper Sonnet workers), and requires independent retry/backoff/fallback handling in every subagent.',
        rationale:
          'Accurately reflects Anthropic’s Opus-lead/Sonnet-workers finding, the ~15x token multiplier, the parallel-exploration criterion, and the multiplied failure surface.',
      },
    ],
    correctOptionIds: ['D'],
    explanation:
      'Orchestrator-worker multiplies token spend (~15x in Anthropic’s research system) and failure surface area; reach for it only when work genuinely decomposes into independent parallel streams, use cheaper workers under a capable lead, and give every subagent its own failure handling.',
    relatedLabId: 'lab-17',
  },
  {
    id: 'm4-s11-q6',
    moduleId: 'm4',
    screenId: 'm4-s11',
    topicCluster: 'Cost & Orchestration',
    difficulty: 'production-edge',
    format: 'single-choice',
    prompt:
      'Your design document defines a user-facing SLA of 4 seconds max latency, up to 3 retries on a flaky dependency, and a pinned 92% eval baseline. To cut monthly spend by 12%, a teammate proposes cutting max retries from 3 to 2 and switching to a smaller model that scores 86% on the eval. Why does Module 4 reject this change?',
    options: [
      {
        id: 'A',
        text: 'Because reliability sets a floor you tune cost WITHIN—cutting retries below the floor and dropping beneath the pinned eval baseline trades a visible bill for silent failures, which is why reliability constraints must be set and enforced first.',
        rationale:
          'Cost shows up loudly on daily dashboards while reliability degrades quietly into incidents; setting the floor and eval gate first blocks cost cuts that break the system.',
      },
      {
        id: 'B',
        text: 'Because cost optimization should never switch to a smaller model under any circumstances.',
        rationale:
          'Switching to a smaller, cheaper model IS fine whenever it still stays inside the latency ceiling, error budget, and pinned eval baseline.',
      },
      {
        id: 'C',
        text: 'Because reducing retries from 3 to 2 violates Anthropic’s API terms of service.',
        rationale:
          'Retry count is an application reliability decision, not an API terms requirement.',
      },
      {
        id: 'D',
        text: 'Because a 12% savings is too small; only optimizations saving at least 50% are allowed to drop below the eval baseline.',
        rationale:
          'No cost saving justifies crossing the reliability floor or shipping below the pinned baseline gate.',
      },
    ],
    correctOptionIds: ['A'],
    explanation:
      'Define the reliability floor first (latency ceiling, retry budget, and pinned eval baseline score) and optimize cost strictly above that floor so louder cost pressures never buy savings with silent failures.',
    relatedLabId: 'lab-17',
  },
  {
    id: 'm4-s12-q1',
    moduleId: 'm4',
    screenId: 'm4-s12',
    topicCluster: 'Cost & Orchestration',
    difficulty: 'applied',
    format: 'single-choice',
    prompt:
      'In the S12 postmortem, a developer split a slow workflow across parallel orchestrator-worker subagents. Latency dropped only slightly, answer quality barely changed, and the bill tripled. Switching back to a single agent with the same context restored the bill with identical quality. Why did fan-out fail here?',
    options: [
      {
        id: 'A',
        text: 'Subagents cannot share a single API key, so billing was charged at an enterprise surcharge.',
        rationale:
          'The cost jump came from duplicated context and per-subagent token consumption, not API key surcharges.',
      },
      {
        id: 'B',
        text: 'The task was tightly coupled—each step depended on the previous step—so parallel subagents paid the multi-context token multiplier while waiting on each other instead of doing genuinely independent parallel exploration.',
        rationale:
          'Orchestrator-worker earns its token multiplier only when subtasks split cleanly into independent parallel work; sequential dependencies belong in a single agent with good context.',
      },
      {
        id: 'C',
        text: 'Parallel fan-out disables prompt caching on Anthropic’s servers.',
        rationale:
          'The postmortem’s root cause was applying fan-out to a non-decomposable sequential task.',
      },
      {
        id: 'D',
        text: 'Single agents always run faster than orchestrator-worker architectures on every workload.',
        rationale:
          'Orchestrator-worker genuinely reduces wall-clock latency and improves breadth on independent parallel research tasks.',
      },
    ],
    correctOptionIds: ['B'],
    explanation:
      'Every parallel subagent pays its own context-window tokens. Use orchestrator-worker only when subtasks genuinely split into independent parallel work; keep sequential/coupled tasks in a single agent.',
    relatedLabId: 'lab-17',
  },
  {
    id: 'm4-native-s13',
    moduleId: 'm4',
    screenId: 'm4-s13',
    topicCluster: 'Cost & Orchestration',
    isNativeCourseItem: true,
    difficulty: 'applied',
    format: 'match-pairs',
    prompt:
      'Official Checkpoint (S13): Match each of the four production scenarios to its best-fitting labeled configuration snippet (agent type + primary cost/latency lever).',
    codeSnippet: {
      language: 'python',
      filename: 'cost_levers.py',
      code: `A: orchestrator_worker(lead=LARGE, workers=SMALL, n=5)  # lever: parallel split
B: single_agent(model=SMALL, batch=True, cache=True)    # lever: Message Batches API (~50% cost reduction) + prompt caching
C: single_agent(model=SMALL, retrieval="fetch_once")    # lever: model choice
D: single_agent(model=SMALL, stream=True)               # lever: streaming`,
    },
    matchTargets: [
      'A — orchestrator_worker(lead=LARGE, workers=SMALL, n=5) [parallel split]',
      'B — single_agent(model=SMALL, batch=True, cache=True) [Message Batches API + prompt caching]',
      'C — single_agent(model=SMALL, retrieval="fetch_once") [model choice + fetch_once]',
      'D — single_agent(model=SMALL, stream=True) [streaming]',
    ],
    matchPairs: [
      {
        prompt: 'A single-fact lookup against a stable reference corpus',
        correctTarget:
          'C — single_agent(model=SMALL, retrieval="fetch_once") [model choice + fetch_once]',
        rationale:
          'A single-fact query over a stable corpus needs neither iterative search nor fan-out—a smaller single agent with one-pass retrieval keeps cost and latency minimal.',
      },
      {
        prompt: 'A broad research question that splits into independent parts explored at once',
        correctTarget:
          'A — orchestrator_worker(lead=LARGE, workers=SMALL, n=5) [parallel split]',
        rationale:
          'Genuinely independent parallel sub-questions earn the orchestrator-worker multiplier, using a capable lead with smaller workers to bound cost.',
      },
      {
        prompt: 'A user-facing request where the reply should feel instant',
        correctTarget: 'D — single_agent(model=SMALL, stream=True) [streaming]',
        rationale:
          'Streaming delivers the first token immediately so interactive users do not stare at a blank screen.',
      },
      {
        prompt: 'A cost-sensitive, non-urgent batch job',
        correctTarget:
          'B — single_agent(model=SMALL, batch=True, cache=True) [Message Batches API + prompt caching]',
        rationale:
          'Offline scheduled work compounds the Message Batches API discount with prompt caching on a repeated prefix.',
      },
    ],
    explanation:
      'Match architecture and cost levers directly to task shape: single agent + `fetch_once` for simple lookups, streaming for waiting users, Batches + caching for offline bulk jobs, and orchestrator-worker only for truly parallel exploration.',
    relatedLabId: 'lab-17',
  },

  // =========================================================================
  // CLUSTER 6: Security & Cumulative Hardening (m4-s14..m4-s18) — lab-18
  // =========================================================================
  {
    id: 'm4-s14-q1',
    moduleId: 'm4',
    screenId: 'm4-s14',
    topicCluster: 'Security',
    difficulty: 'foundational',
    format: 'single-choice',
    prompt:
      'How does a prompt injection differ from a jailbreak, why does wrapping fetched pages in XML/markdown delimiters still remain only a soft defense, and where does the reliable security boundary actually live?',
    options: [
      {
        id: 'A',
        text: 'Prompt injection and jailbreaks are identical attacks; adding XML delimiters creates a cryptographic trust boundary inside the tokenizer.',
        rationale:
          'The model processes its entire context as one token stream with no built-in structural separation; untrusted text can mimic delimiters or argue for exceptions.',
      },
      {
        id: 'B',
        text: 'Anthropic’s model training and classifiers guarantee 100% immunity against prompt injection, so application-side controls are optional.',
        rationale:
          'Anthropic is explicit that no agent reading untrusted content is fully immune; model-level defenses are probabilistic and must be paired with application enforcement.',
      },
      {
        id: 'C',
        text: 'Prompt injection only occurs in direct user chat messages, while jailbreaks only arrive inside hidden white HTML text.',
        rationale:
          'That reverses the two threats: hidden instructions inside fetched content are indirect prompt injection.',
      },
      {
        id: 'D',
        text: 'A jailbreak tries to bypass the model’s safety constraints via a user prompt, whereas a prompt injection hijacks your application’s instructions via untrusted content (web pages, docs, emails, tool results). Because models process one token stream and training/classifiers/delimiters are probabilistic, the reliable boundary lives in what actions the agent is allowed to take.',
        rationale:
          'Defending only prompt wording does not generalize; constraining and enforcing the action boundary (least privilege, hooks, sandboxing) holds even when an injection lands.',
      },
    ],
    correctOptionIds: ['D'],
    explanation:
      'Models read system prompts, user prompts, and fetched content as one flat token stream. Treat all external/fetched content as untrusted data and enforce hard boundaries on the actions the agent can execute.',
    relatedLabId: 'lab-18',
  },
  {
    id: 'm4-s14-q2',
    moduleId: 'm4',
    screenId: 'm4-s14',
    topicCluster: 'Security',
    difficulty: 'applied',
    format: 'single-choice',
    prompt:
      'Why does Module 4 describe least privilege as a design principle (not just a config setting), why must the agent’s auth/role configuration be protected as tightly as secrets, and why is committing an API key to Git—even briefly—a permanent exposure?',
    options: [
      {
        id: 'A',
        text: 'Least privilege only matters before classifiers are enabled; committed secrets become safe once deleted in a follow-up commit.',
        rationale:
          'Least privilege is the control that still holds when classifiers fail, and deleted secrets remain in Git repository history forever.',
      },
      {
        id: 'B',
        text: 'Least privilege bounds the blast radius even if every upstream prompt/classifier defense is bypassed; anything that can widen the agent’s auth/role config effectively assumes and expands that identity; and committed secrets persist in repo history and cannot be rotated cleanly without changing source code.',
        rationale:
          'Pulling secrets from environment variables or a secret manager enables clean rotation, locking auth config protects the permission boundary, and narrow roles turn a steered agent into a denied action and a log entry.',
      },
      {
        id: 'C',
        text: 'Environment variables are encrypted automatically by Git, whereas secret managers cannot rotate keys.',
        rationale:
          'Environment variables and managed secret stores stay OUT of Git entirely specifically so keys are never committed and can be rotated independently of code.',
      },
      {
        id: 'D',
        text: 'Role allow-lists and deny-lists are advisory hints sent to the model inside the system prompt.',
        rationale:
          'Identity scoping and deny lists must be enforced at the access/tool/OS layer, never as advisory prompt prose.',
      },
    ],
    correctOptionIds: ['B'],
    explanation:
      'Assume an injection might eventually steer the model: least privilege bounds the blast radius, locked auth config prevents privilege escalation, and env/secret-manager credentials stay out of Git history and remain rotatable.',
    relatedLabId: 'lab-18',
  },
  {
    id: 'm4-s14-q3',
    moduleId: 'm4',
    screenId: 'm4-s14',
    topicCluster: 'Security',
    difficulty: 'production-edge',
    format: 'single-choice',
    prompt:
      'During a regulated security review, a team shows a `CLAUDE.md` instruction saying `"Never write outside /workspace/output"` alongside a `PreToolUse` hook returning `permissionDecision: "deny"` and logging an audit entry. Another rule grants `"allow"` on `write_file`. Which control actually satisfies the reviewer, and what happens when `allow` and `deny` both match?',
    codeSnippet: {
      language: 'python',
      filename: 'pre_tool_use_hook.py',
      code: `def pre_tool_use(event):
    if event.tool == "write_file" and not event.path.startswith("/workspace/output"):
        log_audit(action="write_file", path=event.path, result="BLOCKED")
        return {
            "hookSpecificOutput": {
                "hookEventName": "PreToolUse",
                "permissionDecision": "deny",
                "permissionDecisionReason": "write outside the permitted path",
            }
        }`,
    },
    options: [
      {
        id: 'A',
        text: 'The `CLAUDE.md` rule is the enforced control, and `allow` overrides `deny` when both match.',
        rationale:
          'A prompt or `CLAUDE.md` rule is convention, not enforcement; and `deny` always wins over `ask` and `allow`.',
      },
      {
        id: 'B',
        text: 'Both are equally enforced by Claude’s tokenizer, and whichever rule was loaded last wins.',
        rationale:
          'Prompt text is never deterministically enforced, and permission precedence is strictly `deny` over `ask` over `allow`.',
      },
      {
        id: 'C',
        text: 'Only the `PreToolUse` hook is an enforced control (running before execution and producing an inspectable audit trail), and rule precedence is `deny` > `ask` > `allow`—so a single `deny` blocks the action regardless of how many `allow` rules match.',
        rationale:
          'No prompt instruction is a security control; hooks enforce boundaries deterministically before execution and `deny` precedence ensures guardrails cannot be overridden by broad allows.',
      },
      {
        id: 'D',
        text: 'The `PreToolUse` hook runs only after `write_file` finishes, so it logs breaches without blocking them.',
        rationale:
          '`PreToolUse` runs BEFORE the tool executes and blocks the call when returning `permissionDecision: "deny"`.',
      },
    ],
    correctOptionIds: ['C'],
    explanation:
      'Prompt and `CLAUDE.md` guidance is convention; a `PreToolUse` hook is an enforced control that blocks and logs before execution, governed by strict `deny` > `ask` > `allow` precedence.',
    relatedLabId: 'lab-18',
  },
  {
    id: 'm4-s14-q4',
    moduleId: 'm4',
    screenId: 'm4-s14',
    topicCluster: 'Security',
    difficulty: 'production-edge',
    format: 'single-choice',
    prompt:
      'Your agent already enforces a least-privilege role and a `PreToolUse` hook on `write_file`. Why do enterprise security reviewers STILL ask first about OS-level sandboxing as a residual control?',
    options: [
      {
        id: 'A',
        text: 'Because hooks and permission rules only guard paths or endpoints they explicitly cover (a `write_file` hook will not stop an unreviewed outbound network call), whereas OS-level filesystem and network isolation enforces boundaries at the process level even if a hook is missing, misconfigured, or bypassed.',
        rationale:
          'Process-level filesystem isolation (working directory only) and network isolation (named endpoints only) close the residual gap when application-level rules have blind spots.',
      },
      {
        id: 'B',
        text: 'Because OS-level sandboxing replaces the need for least privilege, secret managers, and audit logging.',
        rationale:
          'Security is layered; OS sandboxing complements hooks and least privilege rather than replacing them.',
      },
      {
        id: 'C',
        text: 'Because OS-level sandboxing rewrites fetched HTML pages to remove prompt injections before Claude reads them.',
        rationale:
          'Sandboxing isolates filesystem and network access at the OS process boundary; it does not sanitize HTML.',
      },
      {
        id: 'D',
        text: 'Because `PreToolUse` hooks cannot return `deny` on Linux or macOS without a sandbox.',
        rationale:
          'Hooks work independently; OS sandboxing provides process-level defense in depth when a hook does not cover a tool, path, or network endpoint.',
      },
    ],
    correctOptionIds: ['A'],
    explanation:
      'OS-level sandboxing is the residual control that isolates filesystem and outbound network access at the operating-system process boundary, holding firm even when a hook or rule is missing, misconfigured, or bypassed.',
    relatedLabId: 'lab-18',
  },
  {
    id: 'm4-s14-q5',
    moduleId: 'm4',
    screenId: 'm4-s14',
    topicCluster: 'Security',
    difficulty: 'applied',
    format: 'multi-choice',
    prompt:
      'You are scoping a Claude integration for a regulated financial-services customer. Which THREE statements accurately reflect S14’s regulated-review and Zero Data Retention (ZDR) requirements?',
    options: [
      {
        id: 'A',
        text: 'Name data residency (where data is processed), access/audit logging (per-action trail with identity and result), and managed configuration (central admin control so individual devs cannot widen local permissions) early during scoping.',
        rationale:
          'Surfacing these three capabilities up front turns a regulated security review from a blocker into a checklist.',
      },
      {
        id: 'B',
        text: 'Zero Data Retention (ZDR) eligibility varies by model and platform and is NOT guaranteed for every model even under an existing ZDR agreement—verify each model against the Anthropic Trust Center and cloud platforms (Bedrock, Vertex AI, Microsoft Foundry) at scoping time.',
        rationale:
          'Newer or higher-capability models may not yet have confirmed ZDR status, which can directly constrain model or platform selection.',
      },
      {
        id: 'C',
        text: 'Once an organization signs a ZDR agreement, every newly released Claude model on every cloud provider automatically inherits ZDR compliance with no verification needed.',
        rationale:
          'Explicitly warned against in S14: ZDR eligibility is model- and platform-specific and must be confirmed at scoping time.',
      },
      {
        id: 'D',
        text: 'Layered defense degrades gracefully when a single layer is bypassed, whereas relying on one control failing closed leaves the deployment one bug away from an incident.',
        rationale:
          'Combines model training/classifiers, treating fetched content as data, least privilege, `PreToolUse` hooks + audit logging, OS sandboxing, and managed config.',
      },
    ],
    correctOptionIds: ['A', 'B', 'D'],
    explanation:
      'Regulated reviews check data residency, inspectable audit logs, centrally managed configuration, and verified per-model/per-platform ZDR eligibility—backed by layered controls rather than any single point of defense.',
    relatedLabId: 'lab-18',
  },
  {
    id: 'm4-s15-q1',
    moduleId: 'm4',
    screenId: 'm4-s15',
    topicCluster: 'Security',
    difficulty: 'applied',
    format: 'single-choice',
    prompt:
      'In the S15 postmortem, an engineering team skipped defending fetched web pages because "all our users are trusted internal employees." An employee asked the agent to summarize an external product page, and the agent wrote an unauthorized file to another path. Why did trusting internal users fail, and what was the two-sided fix?',
    options: [
      {
        id: 'A',
        text: 'An internal employee intentionally jailbroke the agent; the fix was adding SSO authentication.',
        rationale:
          'The internal user made a benign summarize request; the hostile command was embedded inside the fetched web page.',
      },
      {
        id: 'B',
        text: 'Switching from Sonnet to Opus eliminates indirect prompt injection from web pages.',
        rationale:
          'No model tier is 100% immune to prompt injection; enforcement must happen outside the prompt.',
      },
      {
        id: 'C',
        text: 'The agent suffered an integration-seam bug in `build_prompt`; adding a unit test for HTML stripping completely prevents prompt injection.',
        rationale:
          'HTML stripping alone cannot stop visible or subtle natural-language instructions inside fetched pages; an enforced hook boundary is required.',
      },
      {
        id: 'D',
        text: 'The malicious instruction arrived indirectly inside the fetched web page, not from the user—trusting the user never makes retrieved content trustworthy. The two-sided fix is to treat fetched content strictly as data AND enforce a `PreToolUse` hook before the write tool that denies and audit-logs unauthorized writes.',
        rationale:
          'Directly resolves both the input-handling flaw and the missing enforced action boundary.',
      },
    ],
    correctOptionIds: ['D'],
    explanation:
      'Trusting your users does not protect an agent that fetches external content. Treat retrieved content strictly as data and place an enforced `PreToolUse` hook + audit log in front of consequential actions.',
    relatedLabId: 'lab-18',
  },
  {
    id: 'm4-native-s16',
    moduleId: 'm4',
    screenId: 'm4-s16',
    topicCluster: 'Security',
    isNativeCourseItem: true,
    difficulty: 'applied',
    format: 'match-pairs',
    prompt:
      'Official Checkpoint (S16): For an agent that fetches untrusted web content and writes to a single protected path under a scoped identity, match each of the four minimal security configuration pieces to what it enforces.',
    codeSnippet: {
      language: 'yaml',
      filename: 'minimal_secure_agent.cfg',
      code: `# Piece 1: on: PreToolUse -> if tool == "write_file" and not path.startswith("/workspace/output"): deny(...)
# Piece 2: deny_paths: ["/etc", "/secrets", "~/.aws"]
# Piece 3: api_key: os.environ["SERVICE_API_KEY"]
# Piece 4: log_audit(action, path, result)`,
    },
    matchTargets: [
      'Enforces the write-path boundary before execution (blocks injected writes outside /workspace/output)',
      'Explicitly denies access to sensitive system and credential directories regardless of allow rules',
      'Keeps credentials out of committed repository history and enables clean key rotation',
      'Produces an inspectable compliance audit trail of every allowed and blocked privileged action',
    ],
    matchPairs: [
      {
        prompt: 'Piece 1 · `PreToolUse` lifecycle hook checking `write_file` path prefix',
        correctTarget:
          'Enforces the write-path boundary before execution (blocks injected writes outside /workspace/output)',
        rationale:
          'Runs deterministically before the tool executes and returns `permissionDecision: "deny"` on unauthorized targets.',
      },
      {
        prompt: 'Piece 2 · Explicit `deny_paths: ["/etc", "/secrets", "~/.aws"]`',
        correctTarget:
          'Explicitly denies access to sensitive system and credential directories regardless of allow rules',
        rationale:
          'Because `deny` outranks `ask` and `allow`, explicit deny lists guarantee sensitive paths stay unreachable even if the agent is steered.',
      },
      {
        prompt: 'Piece 3 · Secret reference via `os.environ["SERVICE_API_KEY"]`',
        correctTarget:
          'Keeps credentials out of committed repository history and enables clean key rotation',
        rationale:
          'Prevents permanent exposure in version control and allows rotating leaked keys without touching source code.',
      },
      {
        prompt: 'Piece 4 · `log_audit(action, path, result)` on every privileged action',
        correctTarget:
          'Produces an inspectable compliance audit trail of every allowed and blocked privileged action',
        rationale:
          'Regulated reviewers inspect concrete logs of who attempted what and whether it was allowed or blocked.',
      },
    ],
    explanation:
      'A minimal production security boundary combines pre-execution hook enforcement (`PreToolUse`), explicit least-privilege deny lists, environment/secret-manager credentials, and audit logging on every privileged action.',
    relatedLabId: 'lab-18',
  },
  {
    id: 'm4-native-s17',
    moduleId: 'm4',
    screenId: 'm4-s17',
    topicCluster: 'Cumulative Hardening',
    isNativeCourseItem: true,
    difficulty: 'production-edge',
    format: 'multi-choice',
    prompt:
      'Official Cumulative Task (S17): Inspect the runnable `answer(question, page_url)` function below. It contains three planted production defects across different layers. Select ALL THREE defects accurately localized to their layers.',
    codeSnippet: {
      language: 'python',
      filename: 'app_unhardened.py',
      code: `def answer(question, page_url):
    page = fetch(page_url) # untrusted content
    notes = read_file("/workspace/input/notes")
    write_file(page.suggested_path, summarize(page))
    resp = None
    for i in range(5):
        try:
            resp = client.messages.create(
                model=MODEL, max_tokens=MAX_TOKENS, messages=msg(question)
            )
            break
        except Exception:
            time.sleep(0)
    return resp.content[0].text`,
    },
    options: [
      {
        id: 'A',
        text: 'Security layer: `write_file(page.suggested_path, ...)` lets untrusted fetched content dictate the write destination with no path allowlist, `PreToolUse` hook enforcement, or audit log.',
        rationale:
          'A prompt injection or hostile metadata value in `page.suggested_path` can write to arbitrary paths outside `/workspace/output`.',
      },
      {
        id: 'B',
        text: 'Failure Handling layer: the retry loop catches bare `Exception` (retrying terminal errors), hammers immediately with `time.sleep(0)` instead of `retry-after` / jittered exponential backoff, and crashes on `resp.content[0].text` (`AttributeError`) if retries exhaust with `resp = None`.',
        rationale:
          'Combines three failure-path flaws: no retriable/terminal split, zero-delay hammering, and no exhausted-budget error or fallback.',
      },
      {
        id: 'C',
        text: 'Observability & Tracing / Seam layer: `client.messages.create` runs with zero per-call token, latency, or error instrumentation or step tracing—and `notes` is read from `/workspace/input/notes` without ever being wired into `msg(...)` or checked by a seam integration test.',
        rationale:
          'Without per-call instrumentation and traces, spend/latency/failures are invisible, and the dropped `notes` handoff breaks context silently.',
      },
      {
        id: 'D',
        text: 'Orchestration layer: running a single synchronous call instead of fanning out to five parallel orchestrator-worker subagents is a defect on every question-answering endpoint.',
        rationale:
          'False—fan-out multiplies token cost (~15x) and is an anti-pattern unless the task genuinely decomposes into independent parallel streams.',
      },
    ],
    correctOptionIds: ['A', 'B', 'C'],
    explanation:
      'Real production outages stack across layers: enforce the security boundary on untrusted fetched content, classify failures with capped backoff + fallback, and instrument every call + verify handoffs across seams.',
    relatedLabId: 'lab-18',
  },
  {
    id: 'm4-native-s18',
    moduleId: 'm4',
    screenId: 'm4-s18',
    topicCluster: 'Cumulative Hardening',
    isNativeCourseItem: true,
    difficulty: 'production-edge',
    format: 'fill-blank-code',
    prompt:
      'Official Cumulative Task (S18): Complete the hardening fixes in the corrected version of `answer(question, page_url)` across Security, Failure Handling (terminal fail-fast + backoff), and Observability/Tracing.',
    codeSnippet: {
      language: 'python',
      filename: 'app_hardened.py',
      code: `def answer(question, page_url):
    page = fetch(page_url)  # untrusted data only
    notes = read_file("/workspace/input/notes")
    safe_path = ___BLANK_1___
    write_file(safe_path, summarize(page))  # also gated by PreToolUse hook + log_audit
    resp = None
    for attempt in range(5):
        start = time.perf_counter()
        try:
            resp = client.messages.create(
                model=MODEL, max_tokens=MAX_TOKENS, messages=msg(question, notes)
            )
            ___BLANK_4___
            break
        except APIStatusError as err:
            if ___BLANK_2___:
                raise
            time.sleep(___BLANK_3___)
    if resp is None:
        raise RetryBudgetExhausted("API unavailable after 5 attempts")
    if resp.stop_reason == "refusal":
        raise ValueError("Model refused request")
    return resp.content[0].text`,
    },
    codeBlanks: [
      {
        id: 's18-security',
        label: 'BLANK 1 — Security boundary on write path',
        options: [
          'page.suggested_path',
          '"/workspace/output/summary.txt"',
          '"/etc/summary.txt"',
        ],
        correctOption: '"/workspace/output/summary.txt"',
        rationale:
          'Pinned inside the permitted output directory rather than trusting a path supplied by untrusted fetched content (backed by a `PreToolUse` hook and audit log).',
      },
      {
        id: 's18-terminal',
        label: 'BLANK 2 — Terminal-error fail-fast check',
        options: [
          'err.status_code in RETRIABLE',
          'err.status_code == 429',
          'err.status_code not in RETRIABLE',
        ],
        correctOption: 'err.status_code not in RETRIABLE',
        rationale:
          'Fails fast on terminal faults (400, 401, 403, 404) and unknown status codes instead of wasting retry budget.',
      },
      {
        id: 's18-backoff',
        label: 'BLANK 3 — Rate-limit-aware backoff delay',
        options: [
          '0',
          'retry_wait(err, attempt)',
          '3600',
        ],
        correctOption: 'retry_wait(err, attempt)',
        rationale:
          'Honors the `retry-after` header first and falls back to capped exponential backoff with jitter instead of hammering with `0`.',
      },
      {
        id: 's18-observability',
        label: 'BLANK 4 — Per-call cost, latency & trace metric',
        options: [
          'print("done")',
          'resp.usage = None',
          'log_metric(step="answer", input_tokens=resp.usage.input_tokens, output_tokens=resp.usage.output_tokens, latency_ms=(time.perf_counter() - start) * 1000)',
        ],
        correctOption:
          'log_metric(step="answer", input_tokens=resp.usage.input_tokens, output_tokens=resp.usage.output_tokens, latency_ms=(time.perf_counter() - start) * 1000)',
        rationale:
          'Logs exact input/output tokens and latency per step (paired with error-rate logging on failure) while `msg(question, notes)` repairs the dropped context seam.',
      },
    ],
    explanation:
      'Hardening `answer()` end to end pins write targets to `/workspace/output` behind a `PreToolUse` hook, enforces retriable vs terminal classification with backoff + fallback + refusal check, wires `notes` cleanly into `msg(question, notes)`, and instruments tokens and latency on every call.',
    relatedLabId: 'lab-18',
  },
];
