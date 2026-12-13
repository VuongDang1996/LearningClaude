import type { QuizQuestion } from '../../types/quiz';

export const M2_QUIZZES: QuizQuestion[] = [
  // =========================================================================
  // CLUSTER 1: Prompting Craft & Structured Outputs (S02, S03, S04) — 6 Qs
  // =========================================================================
  {
    id: 'm2-native-cp1',
    moduleId: 'm2',
    screenId: 'm2-s04',
    topicCluster: 'Prompting Craft & Structured Outputs',
    isNativeCourseItem: true,
    difficulty: 'applied',
    format: 'fill-blank-code',
    prompt:
      'Checkpoint 1 (S04): The broken prompt below tries to extract a JSON object with `category`, `urgency`, and a one-sentence `summary` from a support ticket, but omits the output constraint. Complete the two blanks to repair the system prompt.',
    codeSnippet: {
      language: 'text',
      filename: 'ticket_extractor_prompt.txt',
      code: `System: "You are a support ticket processor. Extract the following fields from the <ticket> block:
___BLANK_1___
___BLANK_2___"

User: <ticket>My API key stopped working after I rotated it last night. I have a production deployment that is failing. This needs to be fixed immediately.</ticket>`,
    },
    codeBlanks: [
      {
        id: 'blank-1',
        label: 'BLANK 1 — Field & shape specification',
        options: [
          'Return a JSON object with exact keys: "category" (string), "urgency" ("low" | "medium" | "high"), and "summary" (one sentence).',
          'Extract the most important information and explain why it matters.',
          'Be thorough, helpful, and concise when reading the customer ticket.',
          'List everything that went wrong in bullet points.',
        ],
        correctOption:
          'Return a JSON object with exact keys: "category" (string), "urgency" ("low" | "medium" | "high"), and "summary" (one sentence).',
        rationale:
          'An output constraint must explicitly name the required JSON shape, exact field names, allowed values, and length constraint (one sentence for summary).',
      },
      {
        id: 'blank-2',
        label: 'BLANK 2 — Parser-safe boundary constraint',
        options: [
          'Return only valid JSON with no preamble, markdown fences, or trailing text.',
          'Please try to format your response neatly so downstream systems can read it.',
          'Add a brief introductory sentence explaining your classification reasoning first.',
          'If unsure, return a paragraph describing multiple possible categories.',
        ],
        correctOption:
          'Return only valid JSON with no preamble, markdown fences, or trailing text.',
        rationale:
          'Output constraints are the last line of defense before your parser; forbidding preamble and extra text prevents stray prose from breaking `JSON.parse`.',
      },
    ],
    explanation:
      'When a prompt returns prose instead of a machine-readable object, rewording "extract key information" will not help. Add an explicit output constraint naming exact fields, types/enum values, length limits, and forbidding preamble—or enforce it at generation time via API structured outputs.',
    relatedLabId: 'lab-03',
  },
  {
    id: 'm2-s02-q1',
    moduleId: 'm2',
    screenId: 'm2-s02',
    topicCluster: 'Prompting Craft & Structured Outputs',
    difficulty: 'foundational',
    format: 'match-pairs',
    prompt:
      'Diagnose before re-prompting: match each production failure observed on a first-pass prompt to the exact missing prompting technique from M2 S02.',
    matchTargets: [
      'Output constraint',
      'Specific system prompt',
      'Few-shot examples',
      'Edge-case constraint or covering example',
    ],
    matchPairs: [
      {
        prompt:
          'Claude returns a full sentence ("This looks like a billing issue.") where your downstream router expected a single label, or prose where it expected JSON.',
        correctTarget: 'Output constraint',
        rationale:
          'Wrong output shape means the prompt never locked down form, field names, or stopping point.',
      },
      {
        prompt:
          'Scope drifts, tone shifts, and Claude begins answering wider questions than asked—getting noticeably worse deeper into a multi-turn conversation.',
        correctTarget: 'Specific system prompt',
        rationale:
          'The system prompt holds the persistent behavioral contract (role, scope, rules) steady across turns.',
      },
      {
        prompt:
          'Claude correctly understands the task and content, but invents a nested structure you never asked for despite a written description.',
        correctTarget: 'Few-shot examples',
        rationale:
          'Few-shot pairs show the exact structure rather than describing it; one concrete input-output pair pins down formatting faster than prose.',
      },
      {
        prompt:
          'Outputs parse cleanly on every happy-path test input, but break in production on an unusual field or ambiguous ticket variant.',
        correctTarget: 'Edge-case constraint or covering example',
        rationale:
          'Naming the unanticipated variant in a constraint—or adding a few-shot example that demonstrates it—closes gaps narrow test sets never exposed.',
      },
    ],
    explanation:
      'Prompt failures are structural, not phrasing problems. Identify which failure mode occurred, add only the matching technique, and re-run instead of piling on extra prose.',
    relatedLabId: 'lab-03',
  },
  {
    id: 'm2-s02-q2',
    moduleId: 'm2',
    screenId: 'm2-s02',
    topicCluster: 'Prompting Craft & Structured Outputs',
    difficulty: 'applied',
    format: 'single-choice',
    prompt:
      'A debugging prompt feeds Claude instructions, a Python source file, and an excerpt of API documentation in one message. Claude keeps confusing code snippets inside the documentation with the user’s actual code, even after you reword the instructions. What is the structural fix?',
    options: [
      {
        id: 'A',
        text: 'Repeat "ONLY debug the user code, NOT the documentation" in ALL CAPS at the end of the prompt.',
        rationale:
          'Clearer or louder phrasing does not establish a structural boundary between instructions and distinct data blocks.',
      },
      {
        id: 'B',
        text: 'Wrap each input region in descriptive XML tags such as `<my_code>` and `<docs>` (and `<sample_input>` / `<ideal_output>` for examples) to create unambiguous boundaries.',
        rationale:
          'XML tags cleanly separate instructions from mixed inputs; you do not need official schema tag names—descriptive names matching your content work best.',
      },
      {
        id: 'C',
        text: 'Use only W3C-standardized XML element names registered in an XSD schema so Claude recognizes them.',
        rationale:
          'M2 S02 explicitly notes that official XML tag names are unnecessary; descriptive names matching your content are ideal.',
      },
      {
        id: 'D',
        text: 'Remove the documentation entirely because Claude cannot process two inputs in one prompt.',
        rationale:
          'Claude handles mixed inputs reliably once XML tags delineate each section.',
      },
    ],
    correctOptionIds: ['B'],
    explanation:
      'Whenever a prompt mixes instructions with multiple data sources or few-shot pairs, wrap each region in descriptive XML tags (`<my_code>`, `<docs>`, `<sample_input>`, `<ideal_output>`) so boundaries are unambiguous.',
    relatedLabId: 'lab-03',
  },
  {
    id: 'm2-s02-q3',
    moduleId: 'm2',
    screenId: 'm2-s02',
    topicCluster: 'Prompting Craft & Structured Outputs',
    difficulty: 'applied',
    format: 'single-choice',
    prompt:
      'An agentic pipeline needs two guarantees on untested production inputs: (1) arguments passed to its Python tool functions must strictly match each tool’s JSON schema before execution, and (2) the final user-facing response must always be valid JSON matching a billing schema. Which Claude API mechanisms enforce both at generation time?',
    options: [
      {
        id: 'A',
        text: 'Set `strict: true` on each tool definition (strict tool use) and pass `output_config.format` with `type: "json_schema"` for the final response (JSON outputs).',
        rationale:
          'Both mechanisms use constrained decoding at generation time—one constrains tool arguments, the other constrains final response text—and can be used alone or together.',
      },
      {
        id: 'B',
        text: 'Use `output_config.format` alone; it automatically validates every intermediate tool call argument.',
        rationale:
          'JSON outputs constrain the final response text, whereas `strict: true` on a tool definition constrains tool call inputs.',
      },
      {
        id: 'C',
        text: 'Add "Return valid JSON only" to the system prompt and wrap the call in a 5-retry parsing loop.',
        rationale:
          'Prompt instructions are requests that can still slip on untested edge cases; API structured outputs rule out invalid tokens via constrained decoding before they happen.',
      },
      {
        id: 'D',
        text: 'Prefill the assistant turn with `{` so Claude can only emit valid JSON for both tool calls and final text.',
        rationale:
          'Message prefilling does not validate full JSON schemas or tool arguments, and is incompatible with JSON outputs.',
      },
    ],
    correctOptionIds: ['A'],
    explanation:
      'Structured outputs move schema enforcement from prompt-level requests into API constrained decoding: `output_config.format` (`type: "json_schema"`) guarantees final JSON payloads, and `strict: true` guarantees tool call arguments.',
    relatedLabId: 'lab-03',
  },
  {
    id: 'm2-s02-q4',
    moduleId: 'm2',
    screenId: 'm2-s02',
    topicCluster: 'Prompting Craft & Structured Outputs',
    difficulty: 'production-edge',
    format: 'multi-choice',
    prompt:
      'A developer wants to turn on API structured outputs (`output_config.format` with `json_schema`) across every endpoint by default. Which THREE production tradeoffs and caveats from M2 S02 must they account for?',
    options: [
      {
        id: 'A',
        text: 'The first request for a new schema pays grammar-compilation latency (cached for 24 hours from last use), so workloads with constantly changing schemas pay that cost repeatedly.',
        rationale:
          'Stable schemas amortize compilation across 24-hour cache windows; dynamically changing schemas repeatedly recompile.',
      },
      {
        id: 'B',
        text: 'Enabling structured outputs injects a format system prompt behind the scenes, increasing billed input token counts on every call.',
        rationale:
          'The API’s injected format instructions are billed like any other input token and matter at high volume.',
      },
      {
        id: 'C',
        text: 'Once a JSON schema is attached, your parser no longer needs to inspect `stop_reason` because every returned response is guaranteed to parse cleanly.',
        rationale:
          'False! Safety refusals (`stop_reason: "refusal"`) and token-limit truncations (`stop_reason: "max_tokens"`) still return output that does not match the schema.',
      },
      {
        id: 'D',
        text: 'JSON outputs are incompatible with assistant message prefilling—you cannot run both on the same request.',
        rationale:
          'Pick either constrained JSON outputs or assistant prefilling; the API does not combine them.',
      },
      {
        id: 'E',
        text: 'Structured outputs automatically disable tool calling on the same request.',
        rationale:
          'False! JSON outputs and strict tool use can be used independently or together in the same request.',
      },
    ],
    correctOptionIds: ['A', 'B', 'D'],
    explanation:
      'Constrained decoding eliminates schema drift on valid completions, but still requires checking `stop_reason` (`refusal` / `max_tokens`), avoiding message prefilling, and budgeting for 24h-cached grammar compilation and extra injected input tokens.',
    relatedLabId: 'lab-03',
  },
  {
    id: 'm2-s03-q1',
    moduleId: 'm2',
    screenId: 'm2-s03',
    topicCluster: 'Prompting Craft & Structured Outputs',
    difficulty: 'production-edge',
    format: 'single-choice',
    prompt:
      'In the M2 S03 Watch Out trace of a support-ticket classifier revised across six passes, the developer added paragraphs explaining categories (Passes 3–4) and then two more paragraphs about edge cases (Pass 5), causing outputs to balloon past 2,000 characters per call. What two distinct failures happened in Pass 4 and Pass 5?',
    options: [
      {
        id: 'A',
        text: 'Pass 4 was a model tier failure; Pass 5 was a rate-limit throttling failure.',
        rationale:
          'Neither pass involved rate limits or an underpowered model—Pass 6 succeeded on the same model using a schema and two few-shot examples.',
      },
      {
        id: 'B',
        text: 'Pass 4 was a diagnostic failure (adding category descriptions instead of an output constraint); Pass 5 was an engineering failure (verbose prompting caused Claude to calibrate response length to match the input, creating a latency regression with zero accuracy gain).',
        rationale:
          'Long, unfocused prompts induce long, unfocused responses (>2,000 chars), driving up latency without fixing the missing constraint.',
      },
      {
        id: 'C',
        text: 'Pass 4 exceeded the 200k context window; Pass 5 triggered a safety refusal.',
        rationale:
          'A few paragraphs are nowhere near the context limit, and the model produced verbose prose rather than a refusal.',
      },
      {
        id: 'D',
        text: 'Pass 4 broke XML syntax; Pass 5 accidentally enabled extended thinking.',
        rationale:
          'Neither XML parsing nor extended thinking was involved; the root cause was piling prose onto a prompt missing an output constraint and ambiguous-case few-shot examples.',
      },
    ],
    correctOptionIds: ['B'],
    explanation:
      'Recognize the six-pass anti-pattern early: if three re-prompts in a row have not fixed the output, stop adding words and diagnose which structural technique (usually an output constraint plus a few-shot example covering the ambiguous case) is missing.',
    relatedLabId: 'lab-03',
  },

  // =========================================================================
  // CLUSTER 2: Extended Thinking & Carry-Back (S05, S06) — 4 Qs
  // =========================================================================
  {
    id: 'm2-native-cp2',
    moduleId: 'm2',
    screenId: 'm2-s06',
    topicCluster: 'Extended Thinking & Carry-Back',
    isNativeCourseItem: true,
    difficulty: 'applied',
    format: 'match-pairs',
    prompt:
      'Checkpoint 2 (S06): Match each engineering task below to the exact extended-thinking decision.',
    matchTargets: [
      'Leave it off.',
      'Enable it, budget for the planning step.',
      'Never do this.',
    ],
    matchPairs: [
      {
        prompt: 'Classify 50,000 support tickets into three labels overnight.',
        correctTarget: 'Leave it off.',
        rationale:
          'Mechanical classification does not benefit from extended thinking; a constrained prompt (with Message Batches) is far cheaper and just as accurate.',
      },
      {
        prompt: 'Plan a multi-step refactor where each step depends on the previous one.',
        correctTarget: 'Enable it, budget for the planning step.',
        rationale:
          'Multi-step dependent planning is where a reasoning pass catches constraint dependencies and prevents costly wrong actions downstream.',
      },
      {
        prompt:
          'Strip the thinking block out of conversation history to save context before the next tool call.',
        correctTarget: 'Never do this.',
        rationale:
          'The carry-back rule requires returning thinking blocks verbatim with their intact signature; dropping or editing them causes API rejection.',
      },
    ],
    explanation:
      'Apply extended thinking selectively to multi-step reasoning and planning, keep it off for mechanical classification/extraction, and never strip or mutate thinking blocks across tool-use turns.',
    relatedLabId: 'lab-04',
  },
  {
    id: 'm2-s05-q1',
    moduleId: 'm2',
    screenId: 'm2-s05',
    topicCluster: 'Extended Thinking & Carry-Back',
    difficulty: 'production-edge',
    format: 'single-choice',
    prompt:
      'After upgrading to a newest-generation Claude model, your team hits a 400 error on `thinking={"type": "enabled", "budget_tokens": 8000}`. Once switched to adaptive reasoning, your debugging UI shows an empty thinking panel, and finance asks how thinking tokens are priced. Which answer is completely accurate?',
    options: [
      {
        id: 'A',
        text: '`budget_tokens` is deprecated (returning 400 on newest models) in favor of adaptive reasoning tuned via `effort`; thinking block content is omitted by default unless a readable summary is requested via `display`; and thinking tokens are billed at the same rate as output tokens.',
        rationale:
          'Accurately reflects all three M2 S05 mechanics: adaptive + `effort`, `display` for readable summaries, and output-token billing.',
      },
      {
        id: 'B',
        text: 'Thinking tokens are free on newest models, and `budget_tokens` simply needs to be increased above 16,000 to avoid the 400 error.',
        rationale:
          'Thinking tokens cost the same as output tokens, and `budget_tokens` is deprecated on newest models regardless of its numeric value.',
      },
      {
        id: 'C',
        text: 'Extended thinking is only available in non-streamed calls, which is why the UI panel appeared blank.',
        rationale:
          'Thinking works with streaming (`thinking` content blocks); the panel was blank because newest models omit thinking text by default unless summarized `display` is requested.',
      },
      {
        id: 'D',
        text: 'Thinking tokens are billed at 10% of input token cost, and you must enable `strict: true` to reveal them.',
        rationale:
          'Thinking tokens are priced identically to output tokens, and `strict: true` applies to tool schemas, not thinking display.',
      },
    ],
    correctOptionIds: ['A'],
    explanation:
      'On current Claude models, enable adaptive reasoning tuned via `effort` (not deprecated `budget_tokens`), request summarized `display` if users need to view reasoning, and budget thinking tokens at full output-token pricing.',
    relatedLabId: 'lab-04',
  },
  {
    id: 'm2-s05-q2',
    moduleId: 'm2',
    screenId: 'm2-s05',
    topicCluster: 'Extended Thinking & Carry-Back',
    difficulty: 'production-edge',
    format: 'single-choice',
    prompt:
      'During an extended-thinking tool-use loop, an assistant turn returns a regular `thinking` block, an encrypted `redacted_thinking` block, and a `tool_use` block. Because the redacted block is unreadable and the regular thinking block is 1,800 tokens long, an engineer strips the redacted block and replaces the regular thinking block with a 2-sentence summary before sending the `tool_result`. What happens next?',
    options: [
      {
        id: 'A',
        text: 'The API accepts the summarized thinking block because it preserves semantic intent, and ignores the missing redacted block.',
        rationale:
          'Carry-back is a cryptographic structural rule, not a semantic prompting choice.',
      },
      {
        id: 'B',
        text: 'The API rejects the request because both regular and redacted thinking blocks carry signatures verifying unmodified reasoning; editing, summarizing, or dropping either breaks verification.',
        rationale:
          'Every thinking block—including encrypted `redacted_thinking` blocks—must be returned unchanged in subsequent turns.',
      },
      {
        id: 'C',
        text: 'The API succeeds, but automatically disables extended thinking for the remainder of the conversation.',
        rationale:
          'A mismatched or missing thinking signature causes an explicit API rejection rather than a silent fallback.',
      },
      {
        id: 'D',
        text: 'Only `redacted_thinking` blocks may be dropped safely because they are encrypted and unreadable to the model.',
        rationale:
          'M2 S05 explicitly states redacted thinking blocks follow the exact same rule: return them untouched.',
      },
    ],
    correctOptionIds: ['B'],
    explanation:
      'Thinking carry-back is a hard structural invariant: pass every `thinking` and `redacted_thinking` block back untouched. If accumulated reasoning crowds your budget, solve it with context engineering (pruning, compaction, subagent handoffs), never by editing thinking blocks.',
    relatedLabId: 'lab-04',
  },
  {
    id: 'm2-s05-q3',
    moduleId: 'm2',
    screenId: 'm2-s05',
    topicCluster: 'Extended Thinking & Carry-Back',
    difficulty: 'applied',
    format: 'single-choice',
    prompt:
      'An agent executes a multi-step deployment pipeline: first it designs a rollout plan across 6 dependent services, then it runs 15 repetitive JSON-to-YAML extraction calls. How should extended thinking be applied across these two stages?',
    options: [
      {
        id: 'A',
        text: 'Enable maximum effort on all 16 calls so the pipeline has uniform quality guarantees.',
        rationale:
          'Running high effort on 15 mechanical format conversions pays output-rate thinking tokens for zero accuracy gain.',
      },
      {
        id: 'B',
        text: 'Enable extended thinking and calibrate effort for the multi-step planning stage, and leave it off for the mechanical extraction calls (using well-constrained prompts or structured outputs instead).',
        rationale:
          'Reasoning before a dependent plan prevents cascading wrong-tool selections, while mechanical formatting is cheaper and equally accurate without thinking.',
      },
      {
        id: 'C',
        text: 'Disable extended thinking on the planning stage and enable it only on the JSON-to-YAML calls so syntax never breaks.',
        rationale:
          'Format guarantees belong in constrained structured outputs, whereas dependent planning is what genuinely needs extended reasoning.',
      },
      {
        id: 'D',
        text: 'Leave extended thinking off everywhere and switch to a smaller model for the planning stage.',
        rationale:
          'Skipping reasoning on complex dependent planning risks skipping critical constraints.',
      },
    ],
    correctOptionIds: ['B'],
    explanation:
      'Match reasoning depth to the task shape: budget extended thinking for multi-step planning and dependent logic, and rely on output constraints or structured outputs for mechanical extraction and format conversion.',
    relatedLabId: 'lab-04',
  },

  // =========================================================================
  // CLUSTER 3: Tool-use and Schema Design (S07, S08, S09) — 7 Qs
  // =========================================================================
  {
    id: 'm2-native-cp3',
    moduleId: 'm2',
    screenId: 'm2-s09',
    topicCluster: 'Tool-use and Schema Design',
    isNativeCourseItem: true,
    difficulty: 'applied',
    format: 'single-choice',
    prompt:
      'Checkpoint 3 (S09): Inspect the session trace below. The schema is valid, the tool description is specific, and the balance payload is accurate—yet Turn 4 fails with an API validation error. Select the targeted fix.',
    codeSnippet: {
      language: 'text',
      filename: 'session_trace.log',
      code: `Turn 1: User:
  [text]: "What is the current balance for account A-4471?"

Turn 2: Assistant:
  [text]: "I'll look that up."
  [tool_use]: id="toolu_01", name="get_account_balance", input={"account_id": "A-4471"}

Turn 3: User (tool result):
  [tool_result]: tool_use_id="toolu_02", content="Balance: $1,240.18"

Turn 4: API response:
  Error: invalid_request_error "tool_result block references unknown tool_use_id"`,
    },
    options: [
      {
        id: 'A',
        text: 'Update the description on `get_account_balance` to add an exclusion condition.',
        rationale:
          'Claude already selected the right tool and arguments; the failure is structural ID pairing, not tool routing.',
      },
      {
        id: 'B',
        text: 'Correct the `tool_use_id` on the `tool_result` block from `"toolu_02"` to `"toolu_01"` so it matches the `id` issued in the assistant turn.',
        rationale:
          'Every `tool_use` block must be answered in the immediately following `user` turn by a `tool_result` carrying the exact matching `tool_use_id`.',
      },
      {
        id: 'C',
        text: 'Add a `required` array to the tool’s `input_schema` so `account_id` cannot be omitted.',
        rationale:
          '`account_id` was already supplied (`"A-4471"`), and the error explicitly cites an unknown `tool_use_id`.',
      },
      {
        id: 'D',
        text: 'Change Turn 3’s role from `user` to `assistant` because the application generated the balance rather than a human.',
        rationale:
          'Trap! `tool_result` blocks are ALWAYS sent in the `user` role—`role` marks who sends the message to Claude, not who authored the data.',
      },
    ],
    correctOptionIds: ['B'],
    explanation:
      'Tool-use pairing is a strict API invariant: every `tool_use` block in an assistant turn must be answered by a `tool_result` block with the exact matching `tool_use_id` inside the immediately following `user` turn.',
    relatedLabId: 'lab-05',
  },
  {
    id: 'm2-s07-q1',
    moduleId: 'm2',
    screenId: 'm2-s07',
    topicCluster: 'Tool-use and Schema Design',
    difficulty: 'foundational',
    format: 'single-choice',
    prompt:
      'In Turn 2 of an agent loop, Claude returns a `content` array containing both a `text` block ("Checking both invoices now.") and a `tool_use` block. To save tokens, your code strips the `text` block before appending Turn 2 to `messages`, executes the tool, appends a new user message asking a follow-up question, and sends the `tool_result` on Turn 4. What goes wrong?',
    options: [
      {
        id: 'A',
        text: 'Nothing fails—Claude automatically reconciles `tool_result` blocks regardless of turn order or dropped prose.',
        rationale:
          'The API enforces strict adjacent turn ordering and exact pairing.',
      },
      {
        id: 'B',
        text: 'Two rules are broken: dropping the `text` block corrupts the assistant context Claude relies on for follow-up turns, and placing `tool_result` in a later turn instead of the immediately following `user` turn causes an API validation error.',
        rationale:
          'You must preserve the full assistant `content` array (including `text` blocks alongside `tool_use`) and return every `tool_result` in the immediately following `user` turn.',
      },
      {
        id: 'C',
        text: 'Only the dropped `text` block triggers an HTTP 400 error; delayed `tool_result` blocks are queued automatically.',
        rationale:
          'It is the reverse for hard API rejection: missing/delayed `tool_result` triggers validation failure, while dropping the `text` block corrupts conversational continuity.',
      },
      {
        id: 'D',
        text: 'Claude automatically executes the tool on its own servers if your application delays the `tool_result`.',
        rationale:
          'A core misconception: Claude never executes user-defined tools; your application owns tool execution and result return.',
      },
    ],
    correctOptionIds: ['B'],
    explanation:
      'Always append the assistant’s complete `content` array (preserving `text`, `tool_use`, and any `thinking` blocks) and answer every `tool_use` block in the immediately following `user` turn.',
    relatedLabId: 'lab-05',
  },
  {
    id: 'm2-s07-q2',
    moduleId: 'm2',
    screenId: 'm2-s07',
    topicCluster: 'Tool-use and Schema Design',
    difficulty: 'applied',
    format: 'single-choice',
    prompt:
      'A developer creates a tool named `get_data` with a 25-sentence manual in `description` and places every parameter—including `start_date`, `end_date`, and `currency_override`—into the `required` array "so Claude stays thorough." What failure modes will this schema introduce in production?',
    options: [
      {
        id: 'A',
        text: 'Claude will invent/fabricate values for optional fields it has no basis to supply, and the overly long description will bury trigger conditions while the generic name adds little routing signal.',
        rationale:
          'Marking optional fields `required` forces hallucinated arguments; descriptions should be 3–4 focused sentences (what it does, when to/not to call, return format + examples) with a specific tool name like `get_account_balance`.',
      },
      {
        id: 'B',
        text: 'The API will reject any tool schema whose description exceeds two sentences.',
        rationale:
          'Long descriptions are syntactically accepted by the API; the failure is degraded selection accuracy and wasted tokens.',
      },
      {
        id: 'C',
        text: 'Claude will leave required fields set to `null` whenever the user did not mention them.',
        rationale:
          'Marking a field `required` signals it is non-negotiable, pushing Claude to guess or fabricate values rather than omit them.',
      },
      {
        id: 'D',
        text: 'Having more required fields improves tool routing accuracy because overlapping signatures disappear.',
        rationale:
          'Claude routes primarily on name + description; unnecessary required fields only force fabricated inputs.',
      },
    ],
    correctOptionIds: ['A'],
    explanation:
      'Use specific tool names, keep descriptions to 3–4 crisp sentences (including when NOT to use the tool and format examples), and put only genuinely non-negotiable parameters in `required`—giving optional parameters sensible function defaults instead.',
    relatedLabId: 'lab-05',
  },
  {
    id: 'm2-s07-q3',
    moduleId: 'm2',
    screenId: 'm2-s07',
    topicCluster: 'Tool-use and Schema Design',
    difficulty: 'applied',
    format: 'single-choice',
    prompt:
      'Your agent needs to look up weather for three independent cities, then book a flight whose destination depends on the sunniest city. How do current Claude models handle parallel vs. sequential tool calls, and how do you force single-call turns when required?',
    options: [
      {
        id: 'A',
        text: 'Current Claude models default to parallel tool calls for independent subtasks (all three weather calls in one turn, matched back via exact `tool_use_id` even if executed concurrently), while dependent steps (booking after checking weather) must run sequentially across turns; pass `disable_parallel_tool_use` to enforce one call per turn.',
        rationale:
          'Accurately covers default parallel behavior, `tool_use_id` correlation for out-of-order concurrent results, sequential turn dependency, and `disable_parallel_tool_use`.',
      },
      {
        id: 'B',
        text: 'Claude always issues strictly one `tool_use` block per turn unless you pass `enable_parallel_tool_use: true`.',
        rationale:
          'Current Claude models default to parallel tool calls when subtasks are independent.',
      },
      {
        id: 'C',
        text: 'When three parallel `tool_use` blocks return in one turn, you must send three separate `user` messages—one per `tool_result`.',
        rationale:
          'All `tool_result` blocks for a single assistant turn must be resolved together inside the immediately following `user` turn.',
      },
      {
        id: 'D',
        text: 'Results of parallel tool calls must be returned in the exact chronological order they were emitted, because `tool_use_id` is ignored during parallel execution.',
        rationale:
          'Claude uses `tool_use_id` specifically to connect each `tool_result` back to the call that produced it, even when concurrent calls finish in a different order.',
      },
    ],
    correctOptionIds: ['A'],
    explanation:
      'Let independent subtasks run in parallel (current default), model true data dependencies as sequential turns, resolve all tool calls from a turn together using exact `tool_use_id`s, and use `disable_parallel_tool_use` whenever strict one-call-per-turn execution is required.',
    relatedLabId: 'lab-05',
  },
  {
    id: 'm2-s08-q1',
    moduleId: 'm2',
    screenId: 'm2-s08',
    topicCluster: 'Tool-use and Schema Design',
    difficulty: 'applied',
    format: 'single-choice',
    prompt:
      'In the M2 S08 Watch Out review, Claude repeatedly calls `search_docs` ("Use this to find information about the product.") instead of `get_context_summary` ("Use this to retrieve relevant information from the current session.") even when the answer is already present in the conversation. What is the complete fix, and what is the fallback if descriptions still collide?',
    options: [
      {
        id: 'A',
        text: 'Add an exclusion condition only to `search_docs` and truncate older conversation history to reduce noise.',
        rationale:
          'Both tools need the boundary, and truncating conversation history breaks Claude’s ability to check whether the answer is already in prior turns.',
      },
      {
        id: 'B',
        text: 'Add explicit exclusion conditions ("when NOT to use") to BOTH tool descriptions while preserving full conversation history; if two similar tools still need ever-longer descriptions to stay apart, merge them into a single tool with a `type` parameter.',
        rationale:
          'Directly reflects M2 S07/S08: sharpen boundaries on both tools, preserve history so exclusion logic can be evaluated, and merge overly similar tools into one parameterized tool.',
      },
      {
        id: 'C',
        text: 'Rename `search_docs` to `tool_a` and `get_context_summary` to `tool_b` so the names no longer collide.',
        rationale:
          'Generic names destroy routing signal—Claude relies heavily on specific names plus disambiguating descriptions.',
      },
      {
        id: 'D',
        text: 'Change the parameter name in `search_docs` from `query` to `q` so the JSON schemas look different.',
        rationale:
          'Parameter types are only a secondary signal; when descriptions overlap ("find/retrieve information"), routing collapses unless descriptions state clear exclusion rules.',
      },
    ],
    correctOptionIds: ['B'],
    explanation:
      'Every wrong-tool selection traces back to the schema—almost always overlapping descriptions. Give both competing tools explicit exclusion conditions ("when to use" and "when NOT to use"), keep conversation history intact so Claude can evaluate them, or merge near-duplicate tools with a `type` parameter.',
    relatedLabId: 'lab-05',
  },
  {
    id: 'm2-s07-q4',
    moduleId: 'm2',
    screenId: 'm2-s07',
    topicCluster: 'Tool-use and Schema Design',
    difficulty: 'production-edge',
    format: 'fill-blank-code',
    prompt:
      'You are connecting a remote GitHub MCP server with 45 tools via the Claude API MCP Connector, and you want to minimize upfront context-window cost while disabling destructive repository deletion. Complete the three configuration blanks from M2 S07.',
    codeSnippet: {
      language: 'python',
      filename: 'mcp_connector_request.py',
      code: `response = client.beta.messages.create(
    model="claude-sonnet-4-6",
    max_tokens=2048,
    betas=[___BLANK_1___],
    mcp_servers=[{"type": "url", "url": "https://mcp.example.com/github", "name": "github"}],
    tools=[
        {
            "type": "mcp_toolset",
            "mcp_server_name": "github",
            "default_config": {
                ___BLANK_2___: True
            },
            "configs": {
                "delete_repository": {
                    ___BLANK_3___: False
                }
            }
        }
    ],
    messages=messages,
)`,
    },
    codeBlanks: [
      {
        id: 'blank-1',
        label: 'BLANK 1 — Required MCP Connector beta header',
        options: [
          '"mcp-client-2025-11-20"',
          '"managed-agents-2026-04-01"',
          '"skills-2025-10-02"',
          '"code-execution-2025-08-25"',
        ],
        correctOption: '"mcp-client-2025-11-20"',
        rationale:
          'M2 S07 specifies that `mcp_toolset` configuration in the API MCP Connector requires the `mcp-client-2025-11-20` beta header.',
      },
      {
        id: 'blank-2',
        label: 'BLANK 2 — Delay loading tool schemas until needed',
        options: [
          '"defer_loading"',
          '"lazy_execute"',
          '"cache_control"',
          '"skip_schema"',
        ],
        correctOption: '"defer_loading"',
        rationale:
          '`defer_loading: True` in `default_config` delays loading tool definitions into the context window until the model needs them.',
      },
      {
        id: 'blank-3',
        label: 'BLANK 3 — Hide a specific tool on the server',
        options: ['"enabled"', '"strict"', '"required"', '"visible"'],
        correctOption: '"enabled"',
        rationale:
          'Per-tool overrides in `configs` use `"enabled": False` to turn off specific tools while keeping the rest of the MCP server registered.',
      },
    ],
    explanation:
      'Connected MCP servers add tool definitions to your context budget up front. With the API MCP Connector (`mcp-client-2025-11-20`), use `mcp_toolset` with `defer_loading` and per-tool `enabled` allowlisting/denylisting to control both context cost and exposed tool surface.',
    relatedLabId: 'lab-05',
  },
  {
    id: 'm2-s07-q5',
    moduleId: 'm2',
    screenId: 'm2-s07',
    topicCluster: 'Tool-use and Schema Design',
    difficulty: 'production-edge',
    format: 'multi-choice',
    prompt:
      'Which THREE statements accurately describe MCP transports, connector boundaries, and hybrid schema design in M2 S07?',
    options: [
      {
        id: 'A',
        text: 'Local MCP servers communicate over `stdio` as a subprocess, whereas remote MCP servers should use Streamable HTTP (the older SSE-only transport is deprecated).',
        rationale:
          'Matches the exact MCP transport guidance: `stdio` for local, Streamable HTTP (POST + optional GET SSE) for remote.',
      },
      {
        id: 'B',
        text: 'Anthropic’s API MCP Connector supports only remote HTTP-exposed servers; local `stdio` servers require managing the MCP client yourself via the SDK (or running in Claude Desktop / Claude Code).',
        rationale:
          'The hosted API cannot spawn local `stdio` subprocesses on your machine.',
      },
      {
        id: 'C',
        text: 'MCP replaces the `tool_use` / `tool_result` message pairing loop so your code no longer handles `tool_result` blocks.',
        rationale:
          'False! The underlying loop and pairing rules remain identical; MCP changes setup (`ListToolsRequest`) and who maintains tool definitions.',
      },
      {
        id: 'D',
        text: 'MCP and manual schema discipline are complementary: you can connect an MCP server for breadth, narrow its surface with `MCPToolset` allowlisting/denylisting, and tune descriptions where routing precision matters.',
        rationale:
          'Narrowing the tool set and sharpening descriptions are two complementary levers.',
      },
      {
        id: 'E',
        text: 'MCP tool definitions are stored outside the context window and consume zero input tokens regardless of how many servers you connect.',
        rationale:
          'False! MCP tool definitions consume context budget before the first message arrives unless deferred or pruned.',
      },
    ],
    correctOptionIds: ['A', 'B', 'D'],
    explanation:
      'MCP standardizes tool discovery (`ListToolsRequest`) over `stdio` (local) or Streamable HTTP (remote), keeps the core tool-use loop intact, restricts the API MCP Connector to remote HTTP servers, and still requires active context-cost and surface-area discipline.',
    relatedLabId: 'lab-05',
  },

  // =========================================================================
  // CLUSTER 4: Streaming Responses (S10, S11, S12) — 5 Qs
  // =========================================================================
  {
    id: 'm2-native-cp4',
    moduleId: 'm2',
    screenId: 'm2-s12',
    topicCluster: 'Streaming Responses',
    isNativeCourseItem: true,
    difficulty: 'applied',
    format: 'fill-blank-code',
    prompt:
      'Checkpoint 4 (S12): The streaming handler below sets `stop_seen = True` on `message_stop` yet still corrupts conversation history whenever a stream drops mid-response. Fill in the three blanks to make the handler safe against mid-stream interruption and partial `tool_use` JSON.',
    codeSnippet: {
      language: 'python',
      filename: 'stream_handler.py',
      code: `blocks = {}
stop_seen = False

with client.messages.stream(
    model=model, max_tokens=4096, messages=messages, tools=tools
) as stream:
    for event in stream:
        if event.type == "content_block_start":
            blocks[event.index] = init_block(event)
        elif event.type == "content_block_delta":
            apply_delta(blocks[event.index], event.delta)
        elif event.type == ___BLANK_1___:
            finalize_block(blocks[event.index])  # Safe to parse tool_use JSON here
        elif event.type == "message_stop":
            stop_seen = True

___BLANK_2___
    messages.append({"role": "assistant", "content": assemble(blocks)})
else:
    ___BLANK_3___`,
    },
    codeBlanks: [
      {
        id: 'blank-1',
        label: 'BLANK 1 — First safe event to finalize a block & parse tool JSON',
        options: [
          '"content_block_stop"',
          '"content_block_delta"',
          '"message_start"',
          '"message_delta"',
        ],
        correctOption: '"content_block_stop"',
        rationale:
          'Tool-call JSON arrives fragmented across `content_block_delta` events and is only valid to parse once `content_block_stop` closes that index.',
      },
      {
        id: 'blank-2',
        label: 'BLANK 2 — Gate history commit on stream completion',
        options: [
          'if stop_seen:',
          'if len(blocks) > 0:',
          'if stream is not None:',
          'if not stop_seen:',
        ],
        correctOption: 'if stop_seen:',
        rationale:
          'Only `message_stop` confirms the message is whole; gating on `len(blocks) > 0` would still commit half-built blocks on a dropped stream.',
      },
      {
        id: 'blank-3',
        label: 'BLANK 3 — Recovery action on mid-stream interruption',
        options: [
          'retry_from_last_complete_turn()  # Discard partial turn without appending',
          'messages.append({"role": "assistant", "content": assemble(blocks)})',
          'messages.append({"role": "user", "content": "Continue from where you cut off."})',
          'execute_partial_tool_calls(blocks)',
        ],
        correctOption:
          'retry_from_last_complete_turn()  # Discard partial turn without appending',
        rationale:
          'Discard the provisional partial assistant turn instead of writing it to `messages`, then retry cleanly from the last complete turn.',
      },
    ],
    explanation:
      'A stream read loop ending is NOT the same as a message completing. Finalize individual blocks only on `content_block_stop`, commit the turn to history only after `message_stop`, and discard partial state before retrying on interruption.',
    relatedLabId: 'lab-06',
  },
  {
    id: 'm2-s10-q1',
    moduleId: 'm2',
    screenId: 'm2-s10',
    topicCluster: 'Streaming Responses',
    difficulty: 'foundational',
    format: 'match-pairs',
    prompt:
      'Match each Messages API streaming event from M2 S10 to what it signals and what your stream handler should do.',
    matchTargets: [
      'content_block_start',
      'content_block_delta',
      'content_block_stop',
      'message_delta',
      'message_stop',
    ],
    matchPairs: [
      {
        prompt:
          'Allocates a slot at `event.index` with block type (`text`, `tool_use`, or `thinking`); a `tool_use` slot starts with `name` and `id` but no input yet.',
        correctTarget: 'content_block_start',
        rationale:
          '`content_block_start` opens a new indexed block before any incremental fragments arrive.',
      },
      {
        prompt:
          'Appends an incremental text fragment, thinking fragment, or partial JSON input string onto the open block at `event.index`.',
        correctTarget: 'content_block_delta',
        rationale:
          'Each delta mutates the provisional block; tool inputs remain unparseable partial strings during this phase.',
      },
      {
        prompt:
          'Closes the block at `event.index`, marking the first moment accumulated `tool_use` JSON input is complete enough to parse.',
        correctTarget: 'content_block_stop',
        rationale:
          'Never parse tool input or execute a tool before `content_block_stop` arrives for that block.',
      },
      {
        prompt:
          'Delivers top-level `stop_reason` and final usage counts so your loop knows whether Claude stopped for `tool_use`, `end_turn`, or another reason.',
        correctTarget: 'message_delta',
        rationale:
          'Inspect `stop_reason` from `message_delta` before taking the tool-execution branch.',
      },
      {
        prompt:
          'Signals the full stream completed cleanly so the assembled content array can safely be appended to conversation history.',
        correctTarget: 'message_stop',
        rationale:
          'Treat everything accumulated prior to `message_stop` as provisional.',
      },
    ],
    explanation:
      'Streaming sends discrete state-change events (`message_start` → `content_block_start` → `content_block_delta`* → `content_block_stop` → `message_delta` → `message_stop`) that produce the exact same message object as a non-streamed call once fully assembled.',
    relatedLabId: 'lab-06',
  },
  {
    id: 'm2-s10-q2',
    moduleId: 'm2',
    screenId: 'm2-s10',
    topicCluster: 'Streaming Responses',
    difficulty: 'applied',
    format: 'single-choice',
    prompt:
      'To minimize tool-execution latency in a streaming agent, an engineer runs `json.loads()` on every `content_block_delta` for a `tool_use` block and invokes the function as soon as the first key-value pair parses. Why does this corrupt agent behavior?',
    options: [
      {
        id: 'A',
        text: 'Because `tool_use` inputs arrive as a partial JSON string fragmented across multiple `content_block_delta` events; parsing before `content_block_stop` either throws malformed JSON errors or executes the tool with missing arguments.',
        rationale:
          'The golden rule of streaming state: collect deltas and act on a tool block only after `content_block_stop` closes it.',
      },
      {
        id: 'B',
        text: 'Because `content_block_delta` events never carry tool inputs—tool inputs are sent inside `message_start`.',
        rationale:
          '`message_start` carries an empty content shell; tool inputs stream incrementally via `content_block_delta`.',
      },
      {
        id: 'C',
        text: 'Because the API forbids calling `json.loads()` while an HTTP SSE connection is still open.',
        rationale:
          'The problem is incomplete JSON data in flight, not a client-side HTTP restriction.',
      },
      {
        id: 'D',
        text: 'Because `tool_use` blocks cannot be returned when streaming is enabled.',
        rationale:
          'Streaming fully supports `text`, `tool_use`, and `thinking` blocks.',
      },
    ],
    correctOptionIds: ['A'],
    explanation:
      'Showing partial `text` tokens to a user is safe (a mid-stream drop is only cosmetic), whereas acting on or persisting a partial `tool_use` block before `content_block_stop` / `message_stop` causes malformed JSON crashes or incomplete actions.',
    relatedLabId: 'lab-06',
  },
  {
    id: 'm2-s11-q1',
    moduleId: 'm2',
    screenId: 'm2-s11',
    topicCluster: 'Streaming Responses',
    difficulty: 'production-edge',
    format: 'single-choice',
    prompt:
      'In the M2 S11 Watch Out postmortem, an operator-facing streaming agent passed every local test, then in production an operator clicked Retry after a partial response and immediately received an API validation error complaining about a malformed `tool_use` block. The team audited the tool schema for hours and found zero bugs. What was the real root cause?',
    options: [
      {
        id: 'A',
        text: 'The retry button sent the prompt to an older model version that did not support tool schemas.',
        rationale:
          'The model and tool schema were unchanged and valid.',
      },
      {
        id: 'B',
        text: 'A network blip dropped the prior stream mid-`tool_use` block before `message_stop`, and because the handler committed the turn whenever the read loop ended, a truncated `tool_use` block was saved into history and rejected on the NEXT request.',
        rationale:
          'When a tool-use validation error surfaces on a retry, inspect whether the preceding streamed turn was committed without `message_stop` before debugging the schema.',
      },
      {
        id: 'C',
        text: 'SSE streaming silently strips `tool_use_id` fields under high network latency.',
        rationale:
          'SSE preserves all event fields; the bug was the client handler appending an incomplete block after an aborted stream.',
      },
      {
        id: 'D',
        text: 'The operator clicked Retry while the server was still caching the compiled JSON grammar.',
        rationale:
          'Grammar compilation is unrelated to truncated `tool_use` blocks in conversation history.',
      },
    ],
    correctOptionIds: ['B'],
    explanation:
      'Dropped-stream corruption is a delayed-fuse bug: the failure surfaces as a validation error on the *following* request rather than the dropped one. Always check whether the prior turn came from an un-gated stream before touching valid tool schemas.',
    relatedLabId: 'lab-06',
  },
  {
    id: 'm2-s10-q3',
    moduleId: 'm2',
    screenId: 'm2-s10',
    topicCluster: 'Streaming Responses',
    difficulty: 'applied',
    format: 'single-choice',
    prompt:
      'A backend worker extracts structured invoice metadata from webhooks with ~120-token responses and writes directly to Postgres—no user is watching. A teammate proposes enabling streaming "for better performance." What is the right engineering call?',
    options: [
      {
        id: 'A',
        text: 'Enable streaming, because streamed requests execute faster on the model and cost fewer tokens.',
        rationale:
          'Streaming reduces *perceived* blank-screen latency for watching humans; it does not reduce total billing or backend completion cost.',
      },
      {
        id: 'B',
        text: 'Use a non-streamed call: when responses are short and no human is waiting, non-streamed requests are simpler and eliminate block-reassembly and partial-state interruption risks entirely.',
        rationale:
          'Matches M2 S10’s exact tradeoff table: stream for long user-facing responses, avoid streaming overhead on short/headless backend jobs.',
      },
      {
        id: 'C',
        text: 'Use streaming only if you disable `message_delta` events to cut bandwidth.',
        rationale:
          'You cannot selectively drop `message_delta` (and you need it for `stop_reason` and usage).',
      },
      {
        id: 'D',
        text: 'Switch to the Message Batches API for real-time webhook responses.',
        rationale:
          'Batch turnaround is non-deterministic (up to 24 hours), unsuitable if webhooks expect prompt processing.',
      },
    ],
    correctOptionIds: ['B'],
    explanation:
      'Streaming trades client complexity (block assembly, `content_block_stop` gating, `message_stop` interruption recovery) for perceived user latency. Skip it for short responses or headless backend jobs where nobody is watching.',
    relatedLabId: 'lab-06',
  },

  // =========================================================================
  // CLUSTER 5: Context Engineering, RAG & Compaction (S13, S14, S15) — 7 Qs
  // =========================================================================
  {
    id: 'm2-native-cp5',
    moduleId: 'm2',
    screenId: 'm2-s15',
    topicCluster: 'Context Engineering, RAG & Compaction',
    isNativeCourseItem: true,
    difficulty: 'applied',
    format: 'single-choice',
    prompt:
      'Checkpoint 5 (S15): Inspect the multi-turn agent trace below where tool selection degrades starting on Turn 5. Turn 4 is the last correct turn, leaving 9,600 tokens of raw policy documents sitting in the context window. Select the targeted fix.',
    codeSnippet: {
      language: 'text',
      filename: 'agent_context_trace.log',
      code: `Turn 1 | fetch_policy_document (correct)                         | 2,400 tokens
Turn 2 | fetch_policy_document (correct)                         | 2,400 tokens
Turn 3 | fetch_policy_document (correct)                         | 2,400 tokens
Turn 4 | fetch_policy_document (correct — 9,600 cumulative)      | 2,400 tokens
Turn 5 | search_knowledge_base instead of apply_coverage_rule    | 1,800 tokens
Turn 6 | search_knowledge_base again (wrong selection)           | 1,800 tokens
Turn 7 | Session ends without result                             | N/A`,
    },
    options: [
      {
        id: 'A',
        text: 'Add a clearer description to the `apply_coverage_rule` tool schema.',
        rationale:
          'Tool selection worked cleanly through Turn 4 and only degraded after four 2,400-token results crowded out routing guidance.',
      },
      {
        id: 'B',
        text: 'Prune `fetch_policy_document` results after each turn so accumulated outputs do not crowd out instructions, and apply compaction proactively before Turn 5.',
        rationale:
          'Addressing context accumulation directly restores headroom so system instructions and tool routing stay intact.',
      },
      {
        id: 'C',
        text: 'Increase `max_tokens` in the API call to give Claude more room to respond.',
        rationale:
          '`max_tokens` caps output generation length; it does not expand the input context budget or remove crowded tool results.',
      },
      {
        id: 'D',
        text: 'Switch the request from non-streamed to SSE streaming so older turns drop off automatically.',
        rationale:
          'Streaming changes event transport, not context window accumulation.',
      },
    ],
    correctOptionIds: ['B'],
    explanation:
      'When an agent selects tools reliably early in a session and degrades after a fixed number of turns, inspect accumulated tool-output tokens first—prune consumed outputs and compact proactively before blaming the tool schema.',
    relatedLabId: 'lab-07',
  },
  {
    id: 'm2-s13-q1',
    moduleId: 'm2',
    screenId: 'm2-s13',
    topicCluster: 'Context Engineering, RAG & Compaction',
    difficulty: 'applied',
    format: 'match-pairs',
    prompt:
      'Match each multi-turn context pressure scenario to the right context-budget strategy from M2 S13.',
    matchTargets: [
      'Pruning',
      'Compaction',
      'Clearing',
      'Subagent Handoffs',
    ],
    matchPairs: [
      {
        prompt:
          'Claude spent 8 turns pursuing a dead-end debugging hypothesis and filling history with irrelevant stack traces before you found the real cause.',
        correctTarget: 'Pruning',
        rationale:
          'Pruning rewinds to an earlier checkpoint and discards the unproductive branch (trading away anything learned on that branch).',
      },
      {
        prompt:
          'A long feature implementation is approaching the context budget ceiling, yet you need to stay on the same task with key architectural decisions preserved.',
        correctTarget: 'Compaction',
        rationale:
          'Compaction (`/compact` in Claude Code, server-side compaction beta, or manual summarization) condenses prior turns while keeping task-critical continuity.',
      },
      {
        prompt:
          'You just finished a billing bugfix and are starting an unrelated authentication refactor where prior context would only introduce bias or confusion.',
        correctTarget: 'Clearing',
        rationale:
          'Clearing (`/clear` or a fresh API session) resets context completely; anything durable lives in persistent storage like `CLAUDE.md`.',
      },
      {
        prompt:
          'You need to inspect 30 repository files to answer one concise architecture question without flooding the main agent’s context window with raw file reads.',
        correctTarget: 'Subagent Handoffs',
        rationale:
          'A subagent runs exploration in its own isolated context window and returns only a concise summary, discarding intermediate clutter.',
      },
    ],
    explanation:
      'Choose among pruning, compaction, clearing, and subagent handoffs based on whether you are discarding a dead branch, condensing ongoing work, starting a fresh unrelated task, or isolating noisy exploration.',
    relatedLabId: 'lab-07',
  },
  {
    id: 'm2-s13-q2',
    moduleId: 'm2',
    screenId: 'm2-s13',
    topicCluster: 'Context Engineering, RAG & Compaction',
    difficulty: 'production-edge',
    format: 'single-choice',
    prompt:
      'Your 20-turn production agent sends the exact same 6,000-token system prompt, 18 tool schemas, and 15,000-token compliance handbook on every turn. You also want to verify budget assumptions against real production tool outputs BEFORE requests hit the API ceiling. Which two API levers from M2 S13 fit best?',
    options: [
      {
        id: 'A',
        text: 'Enable prompt caching by placing `cache_control: {"type": "ephemeral"}` (up to 4 breakpoints) on the stable prefix, and call the `count_tokens` endpoint (same request body, zero inference) to measure and gate context pressure.',
        rationale:
          'Prompt caching reuses processing across identical prefixes for the highest-leverage multi-turn cost reduction, while `count_tokens` lets you verify budgets pre-flight without running inference.',
      },
      {
        id: 'B',
        text: 'Set `cache_control: {"type": "permanent"}` on the user’s final message and rely on a 4 chars/token estimate instead of calling any API.',
        rationale:
          'Cache breakpoints use `type: "ephemeral"` on the *stable prefix* (not the changing final user message), and chars-per-token heuristics vary by model tokenizer.',
      },
      {
        id: 'C',
        text: 'Place 12 `ephemeral` cache breakpoints—one on every tool result—and catch HTTP 400 errors in production to detect overflow.',
        rationale:
          'Prompt caching supports up to 4 breakpoints (best on stable prefixes, not volatile per-turn results), and reactive 400 catching is inferior to proactive `count_tokens` gating.',
      },
      {
        id: 'D',
        text: 'Use the Message Batches API for interactive turns because batches automatically cache system prompts.',
        rationale:
          'Message Batches are asynchronous offline jobs (up to 24h), completely unsuitable for interactive multi-turn agent loops.',
      },
    ],
    correctOptionIds: ['A'],
    explanation:
      'Combine prompt caching (`cache_control: {"type": "ephemeral"}`, up to 4 breakpoints on stable prefixes like system prompts, tools, and reference docs) with pre-flight `count_tokens` checks to control both multi-turn spend and context-ceiling outages.',
    relatedLabId: 'lab-07',
  },
  {
    id: 'm2-s13-q3',
    moduleId: 'm2',
    screenId: 'm2-s13',
    topicCluster: 'Context Engineering, RAG & Compaction',
    difficulty: 'applied',
    format: 'single-choice',
    prompt:
      'An API-based coding agent runs manual client-side compaction every 12 turns using the prompt `"Summarize the conversation so far."` After compaction, the agent forgets which files it already edited, reverses an earlier database decision, and hits a bug it had already fixed. What is the root cause and fix?',
    options: [
      {
        id: 'A',
        text: 'Manual compaction cannot work on the Messages API; you must disable compaction and switch to a 1M-token model.',
        rationale:
          'Both server-side compaction (beta) and manual client-side compaction work when properly designed; enlarging the window alone does not prevent unbounded cost/degradation.',
      },
      {
        id: 'B',
        text: 'An under-specified summarizer drops task-critical state; explicitly instruct the summarizer to preserve all modified file paths, branch-point decisions made, and errors encountered with their resolutions (or adopt API server-side compaction).',
        rationale:
          'M2 S13 highlights under-specified summarizer prompts as one of the most common sources of multi-session agent failure.',
      },
      {
        id: 'C',
        text: 'You must raise `temperature` on the summarizer call so it captures more creative details.',
        rationale:
          'Raising randomness worsens state retention (and newest models reject non-default sampling parameters).',
      },
      {
        id: 'D',
        text: 'Compact after every single turn so summaries stay under 50 tokens.',
        rationale:
          'Over-aggressive compaction destroys fresh working context and compounds lossy compression.',
      },
    ],
    correctOptionIds: ['B'],
    explanation:
      'In manual compaction, what survives depends entirely on what your summarizer prompt explicitly demands: preserve modified file paths, architectural/branch decisions, and resolved errors—otherwise task-critical state vanishes on compression.',
    relatedLabId: 'lab-07',
  },
  {
    id: 'm2-s13-q4',
    moduleId: 'm2',
    screenId: 'm2-s13',
    topicCluster: 'Context Engineering, RAG & Compaction',
    difficulty: 'applied',
    format: 'multi-choice',
    prompt:
      'Which THREE statements accurately capture the three RAG failure points and the tradeoff between fetch-once retrieval indexes vs. iterative agentic search in M2 S13?',
    options: [
      {
        id: 'A',
        text: 'Sentence- or section-based chunking with slight overlap prevents facts that cross chunk boundaries from being split apart and lost to retrieval.',
        rationale:
          'Too-small chunks lack context, too-large chunks dilute similarity, and overlap protects cross-boundary facts.',
      },
      {
        id: 'B',
        text: 'Pure embedding similarity search can miss an exact identifier when a semantically similar chunk outranks it, so lexical matching is often run alongside semantic search.',
        rationale:
          'Hybrid semantic + lexical matching directly mitigates embedding blind spots on exact codes/IDs.',
      },
      {
        id: 'C',
        text: 'Even with accurate retrieval, failing to assemble chunks into the structure the prompt expects can cause Claude to answer from memory rather than the retrieved text.',
        rationale:
          'Assembly into the expected prompt structure is the third critical link in the RAG pipeline.',
      },
      {
        id: 'D',
        text: 'Iterative search-across-rounds always uses fewer tokens and runs faster per query than a fetch-once retrieval index.',
        rationale:
          'False! Iterative search eliminates index infrastructure and staleness at the cost of MORE tokens, higher per-query latency, and lower inspectability.',
      },
      {
        id: 'E',
        text: 'A fetch-once retrieval index is always simpler for rapidly changing corpora and multi-step investigative questions.',
        rationale:
          'False! Stable reference corpora with simple lookups justify owning an index; changing corpora and multi-step questions usually favor iterative agentic search.',
      },
    ],
    correctOptionIds: ['A', 'B', 'C'],
    explanation:
      'Debug RAG across all three stages—chunking (size + overlap), matching (semantic + lexical for exact IDs), and prompt assembly—and pick fetch-once indexing for stable lookup corpora vs. iterative search for changing corpora and multi-step questions.',
    relatedLabId: 'lab-07',
  },
  {
    id: 'm2-s14-q1',
    moduleId: 'm2',
    screenId: 'm2-s14',
    topicCluster: 'Context Engineering, RAG & Compaction',
    difficulty: 'production-edge',
    format: 'single-choice',
    prompt:
      'In the M2 S14 Watch Out postmortem, a sales-receipt agent with a team-imposed 40k token budget cap ran 20-turn test fixtures cleanly (~800 tokens/tool output = ~18k total), yet began picking wrong tools and returning incomplete outputs at Turn 8 in production (~3,200 tokens/tool output). What engineering lesson prevents this outage?',
    options: [
      {
        id: 'A',
        text: 'Production tool outputs routinely run 3–5× larger than test fixtures and crowd out early instructions; measure actual token cost against the largest real target inputs before shipping, and prune/compact tool outputs proactively.',
        rationale:
          'Directly captures the S14 postmortem: measure against worst-case real data, recognize mid-session tool-selection degradation as a context-budget signal, and prune/compact early.',
      },
      {
        id: 'B',
        text: 'Remove the 40k budget cap entirely because 1M-token models eliminate both context cost and crowding.',
        rationale:
          'Every token still incurs input cost and latency; larger ceilings delay hard rejection without eliminating runaway token spend or budget caps.',
      },
      {
        id: 'C',
        text: 'Rewrite all tool descriptions whenever selection degrades after Turn 8, since schema wording is the only cause of wrong-tool calls.',
        rationale:
          'S14 explicitly warns that context crowding mimics tool-selection failures—check token accumulation before rewriting working schemas.',
      },
      {
        id: 'D',
        text: 'Keep test fixtures small so CI runs fast, and simply retry failed Turn 8 calls automatically.',
        rationale:
          'Retrying an already-crowded context window repeats the exact same failure.',
      },
    ],
    correctOptionIds: ['A'],
    explanation:
      'Tool outputs consume context faster than anything else in an agent loop and are often 3–5× bigger in production than in dev fixtures. Measure token usage on the largest real production inputs before shipping, and check context pressure first when tool routing degrades after a fixed number of turns.',
    relatedLabId: 'lab-07',
  },
  {
    id: 'm2-s13-q5',
    moduleId: 'm2',
    screenId: 'm2-s13',
    topicCluster: 'Context Engineering, RAG & Compaction',
    difficulty: 'foundational',
    format: 'single-choice',
    prompt:
      'Which statement accurately describes BOTH (1) how the Messages API handles requests hitting the model’s context window ceiling and (2) the course’s model-selection discipline across Fable, Opus, Sonnet, and Haiku?',
    options: [
      {
        id: 'A',
        text: 'The API silently drops the oldest user turns to stay within limit; teams should start on Haiku and upgrade only after user complaints.',
        rationale:
          'The API never silently truncates oldest content, and Sonnet—not Haiku—is the recommended balanced starting point.',
      },
      {
        id: 'B',
        text: 'An oversized request is rejected with a validation error before generation while hitting the ceiling mid-generation returns partial output with `stop_reason: "model_context_window_exceeded"`; start with Sonnet as default and step up (Opus/Fable) or down (Haiku) strictly on eval evidence.',
        rationale:
          'Accurately captures both non-truncating window behaviors and eval-driven tier selection from M2 S13.',
      },
      {
        id: 'C',
        text: 'The API automatically triggers server-side compaction whenever a request exceeds 200k tokens; teams should always start on Fable for maximum reliability.',
        rationale:
          'Server-side compaction must be explicitly configured (beta), and starting on Fable overpays for workloads Sonnet handles well.',
      },
      {
        id: 'D',
        text: 'Hitting the context ceiling mid-generation returns HTTP 429; teams should move down to Haiku immediately whenever token bills rise.',
        rationale:
          '429 is a rate limit, not context exhaustion; stepping down to Haiku solely to cut cost without an eval risks unacceptable quality regression.',
      },
    ],
    correctOptionIds: ['B'],
    explanation:
      'Neither context-ceiling path silently drops history (oversized input → pre-generation validation error; mid-generation ceiling → `model_context_window_exceeded`). Pair disciplined context budgeting with eval-driven model selection starting from Sonnet.',
    relatedLabId: 'lab-07',
  },

  // =========================================================================
  // CLUSTER 6: Agent Construction, Wiring Paths & HITL (S16, S17, S18) — 6 Qs
  // =========================================================================
  {
    id: 'm2-native-cp6',
    moduleId: 'm2',
    screenId: 'm2-s18',
    topicCluster: 'Agent Construction, Wiring Paths & HITL',
    isNativeCourseItem: true,
    difficulty: 'applied',
    format: 'fill-blank-code',
    prompt:
      'Checkpoint 6 (S18): Complete the two gaps in the customer-record agent wiring below: (1) a disambiguated description for `update_record`, and (2) a Human-in-the-Loop (HITL) checkpoint before `update_record` executes.',
    codeSnippet: {
      language: 'python',
      filename: 'customer_agent.py',
      code: `tools = [
    {
        "name": "read_record",
        "description": "Use this to read a customer record by customer_id.",
        "input_schema": {
            "type": "object",
            "properties": {"customer_id": {"type": "string"}},
            "required": ["customer_id"],
        },
    },
    {
        "name": "update_record",
        "description": ___BLANK_1___,
        "input_schema": {
            "type": "object",
            "properties": {
                "customer_id": {"type": "string"},
                "field": {"type": "string"},
                "new_value": {"type": "string"},
            },
            "required": ["customer_id", "field", "new_value"],
        },
    },
]

def run_agent_loop(user_request):
    messages = [{"role": "user", "content": user_request}]
    while True:
        response = client.messages.create(
            model=model, max_tokens=4096, tools=tools, messages=messages
        )
        if response.stop_reason == "end_turn":
            return response
        if response.stop_reason == "tool_use":
            messages.append({"role": "assistant", "content": response.content})
            tool_results = []
            for block in response.content:
                if block.type == "tool_use":
                    ___BLANK_2___
                    result = execute_tool(block.name, block.input)
                    tool_results.append({
                        "type": "tool_result",
                        "tool_use_id": block.id,
                        "content": result,
                    })
            messages.append({"role": "user", "content": tool_results})`,
    },
    codeBlanks: [
      {
        id: 'blank-1',
        label: 'GAP 1 — Description for update_record (with exclusion boundary)',
        options: [
          '"Use this to overwrite a single field on an existing customer record after verifying the current value. Do not use this to inspect records; call read_record instead."',
          '"Use this to manage customer data."',
          '"Use this to find or change customer record information."',
          '"Updates fields."',
        ],
        correctOption:
          '"Use this to overwrite a single field on an existing customer record after verifying the current value. Do not use this to inspect records; call read_record instead."',
        rationale:
          'States exactly what the tool does, when to call it, and adds an explicit exclusion condition separating it from `read_record`.',
      },
      {
        id: 'blank-2',
        label: 'GAP 2 — HITL checkpoint before irreversible write',
        options: [
          'if block.name == "update_record" and not request_human_approval(block.input): tool_results.append({"type": "tool_result", "tool_use_id": block.id, "content": "Rejected by human reviewer.", "is_error": True}); continue',
          'if block.name == "read_record": request_human_approval(block.input)',
          'if block.name == "update_record": print("Updated record successfully")',
          'if block.name == "update_record": break  # Exit loop immediately without returning tool_result',
        ],
        correctOption:
          'if block.name == "update_record" and not request_human_approval(block.input): tool_results.append({"type": "tool_result", "tool_use_id": block.id, "content": "Rejected by human reviewer.", "is_error": True}); continue',
        rationale:
          'Pauses before the irreversible write, gates execution on human approval, and still appends a valid `tool_result` (preserving API pairing) if the reviewer declines.',
      },
    ],
    explanation:
      'Production agent wiring pairs crisp tool exclusion boundaries with explicit HITL checkpoints before destructive or irreversible writes—while still returning a matching `tool_result` if approval is denied so conversation history stays valid.',
    relatedLabId: 'lab-08',
  },
  {
    id: 'm2-s16-q1',
    moduleId: 'm2',
    screenId: 'm2-s16',
    topicCluster: 'Agent Construction, Wiring Paths & HITL',
    difficulty: 'foundational',
    format: 'single-choice',
    prompt:
      'Every expense report follows the exact same 4 steps: extract fields from the receipt PDF, check policy limits against a fixed rules table, flag anomalies, and post a Slack summary. Error cost is high and compliance requires standard step-level operational logging. Should you build a workflow or an autonomous agent?',
    options: [
      {
        id: 'A',
        text: 'Build a workflow: you can enumerate the exact steps in code, inputs are well-constrained, step-level guardrails matter, and standard operational observability applies.',
        rationale:
          'Start with the simplest pattern (single API call → workflow → agent) and reach for an agent only when unpredictable inputs prevent enumerating the path.',
      },
      {
        id: 'B',
        text: 'Build an autonomous agent, because any task involving more than two steps requires an agent loop.',
        rationale:
          'Multi-step tasks with fixed sequences are workflows; using an agent where a workflow suffices adds behavioral complexity and context cost for zero capability gain.',
      },
      {
        id: 'C',
        text: 'Build an autonomous agent with 20 extra tools "just in case" future expense policies change.',
        rationale:
          'Over-tooling degrades Claude’s routing accuracy and expands failure surface.',
      },
      {
        id: 'D',
        text: 'Use a multi-agent planner-executor-evaluator architecture so compliance logging is easier.',
        rationale:
          'Agents require transcript-level observability rather than simpler step-level operational logging.',
      },
    ],
    correctOptionIds: ['A'],
    explanation:
      'The first design decision before writing code is workflow vs. agent. Choose a workflow when you can enumerate the exact steps and guardrails in code; choose an agent when you can specify the goal and tools but not the path.',
    relatedLabId: 'lab-08',
  },
  {
    id: 'm2-s16-q2',
    moduleId: 'm2',
    screenId: 'm2-s16',
    topicCluster: 'Agent Construction, Wiring Paths & HITL',
    difficulty: 'applied',
    format: 'match-pairs',
    prompt:
      'Match each of the three single-agent wiring paths from M2 S16 to who runs the loop and its defining operational check before committing.',
    matchTargets: [
      'Raw Messages API loop',
      'Claude Agent SDK',
      'Claude Managed Agents (public beta)',
    ],
    matchPairs: [
      {
        prompt:
          'Your code owns every iteration, tool execution, retry, exit condition, and context-management step directly against `messages.create`; maximum control with full maintenance cost.',
        correctTarget: 'Raw Messages API loop',
        rationale:
          'Writing the raw loop gives full step-level control when no abstraction fits, at the cost of building and testing every loop feature yourself.',
      },
      {
        prompt:
          'Runs the Claude Code agent loop inside your own Python or TypeScript process (`claude-agent-sdk` / `@anthropic-ai/claude-agent-sdk`, distinct from the thin Anthropic SDK); explicitly configure `settingSources` (e.g., `["user", "project", "local"]` or `[]`) rather than relying on defaults.',
        correctTarget: 'Claude Agent SDK',
        rationale:
          'Provides in-process loop and context scaffolding while your environment executes tools; `settingSources` explicitly controls whether `CLAUDE.md` and filesystem skills load.',
      },
      {
        prompt:
          'Anthropic runs the loop and execution sandbox server-side for minutes or hours, streaming results over SSE (`managed-agents-2026-04-01` header); stateful server-side sessions make it ineligible for ZDR or HIPAA BAA.',
        correctTarget: 'Claude Managed Agents (public beta)',
        rationale:
          'Ideal for long-running hosted agents with a managed sandbox, but ruled out for ZDR/HIPAA workloads and requires re-expressing Agent SDK configs as versioned API resources.',
      },
    ],
    explanation:
      'All three wiring paths implement the exact same underlying agent pattern—they differ only in how much runtime infrastructure you own versus hand off, governed by deployment and compliance constraints rather than prototype speed.',
    relatedLabId: 'lab-08',
  },
  {
    id: 'm2-s16-q3',
    moduleId: 'm2',
    screenId: 'm2-s16',
    topicCluster: 'Agent Construction, Wiring Paths & HITL',
    difficulty: 'production-edge',
    format: 'single-choice',
    prompt:
      'You are advising two regulated builds before any prompt or tool code is written: (1) a U.S. hospital building a 90-minute autonomous chart-review agent handling PHI under HIPAA, and (2) a German bank enforcing strict EU data residency under GDPR. Which wiring and delivery choices survive compliance review?',
    options: [
      {
        id: 'A',
        text: 'Use Claude Managed Agents for the hospital (for long-running execution) and the direct Anthropic API for the German bank with an EU header.',
        rationale:
          'Both choices fail compliance: Managed Agents is ineligible for HIPAA BAA (stateful server-side sessions & public beta), and the direct Anthropic API does not currently provide EU data residency.',
      },
      {
        id: 'B',
        text: 'For the hospital, rule out Managed Agents and run the Agent SDK or a raw loop on a BAA-covered HIPAA-enabled Anthropic org (or HIPAA-eligible AWS Bedrock / GCP Vertex account); for the German bank, route through Bedrock or Vertex with the EU region explicitly pinned in client code.',
        rationale:
          'Governing compliance constraints pick the delivery surface and wiring path before operational convenience gets a vote.',
      },
      {
        id: 'C',
        text: 'Run both workloads through Anthropic Workbench so prompt logs stay isolated from production APIs.',
        rationale:
          'M2 S16 explicitly notes that the HIPAA BAA does NOT cover Console, Workbench, beta features, or consumer plans.',
      },
      {
        id: 'D',
        text: 'Use the direct Anthropic API global endpoint for both, since system prompt instructions can enforce HIPAA and EU data residency.',
        rationale:
          'Prompt text never overrides delivery-route compliance, BAA coverage, or regional execution pinning.',
      },
    ],
    correctOptionIds: ['B'],
    explanation:
      'Name the governing compliance constraint before picking a wiring path or SDK client: stateful Managed Agents sessions are ineligible for HIPAA BAA / ZDR, and EU data residency requires pinning a covered region on Bedrock or Vertex rather than calling the direct API.',
    relatedLabId: 'lab-08',
  },
  {
    id: 'm2-s16-q4',
    moduleId: 'm2',
    screenId: 'm2-s16',
    topicCluster: 'Agent Construction, Wiring Paths & HITL',
    difficulty: 'production-edge',
    format: 'multi-choice',
    prompt:
      'Which THREE statements accurately reflect M2 S16’s rules on regulated delivery routes, loop wiring checklists, and tool orchestration?',
    options: [
      {
        id: 'A',
        text: 'For FedRAMP compliance, authorized routes are Claude for Government (C4G via PFCS-SS), Amazon Bedrock GovCloud (FedRAMP High & DoD IL4/5), and Vertex AI Assured Workloads—NOT Claude Enterprise on AWS Marketplace.',
        rationale:
          'Directly verifies the three FedRAMP-authorized routes and the common AWS Marketplace trap from M2 S16.',
      },
      {
        id: 'B',
        text: 'For attorney-client privileged direct API traffic, Anthropic does not capture native Compliance Conversation content by default, so the law firm must implement conversation logging in its own application layer routed to an approved log destination.',
        rationale:
          'Direct API/SDK calls authenticated via SSO through an approved gateway still require application-layer conversation logging.',
      },
      {
        id: 'C',
        text: 'Over-tooling—registering every tool an agent might need "just in case"—is the more common production orchestration failure because a bloated tool surface degrades Claude’s routing accuracy.',
        rationale:
          'Start with the minimum toolset required for the task and add tools only when a real capability gap is confirmed.',
      },
      {
        id: 'D',
        text: 'SOC 2 dictates which Anthropic API endpoint or cloud vendor your SDK client must target.',
        rationale:
          'False! M2 S16 explicitly notes SOC 2 governs how systems are built and operated (covered in M4), not endpoint selection.',
      },
      {
        id: 'E',
        text: 'Prototyping on the Agent SDK locally lets you directly export the exact same filesystem configuration to Managed Agents with zero re-expression.',
        rationale:
          'False! Agent SDK uses code/filesystem config while Managed Agents defines a versioned API resource—expect a re-expression step, not a direct export.',
      },
    ],
    correctOptionIds: ['A', 'B', 'C'],
    explanation:
      'Verify regulated delivery constraints (FedRAMP’s three authorized routes, app-layer logging for legal privilege, SOC 2 out of endpoint scope) up front, keep your registered toolset minimal to avoid over-tooling, and plan a re-expression step when migrating from Agent SDK to Managed Agents.',
    relatedLabId: 'lab-08',
  },
  {
    id: 'm2-s17-q1',
    moduleId: 'm2',
    screenId: 'm2-s17',
    topicCluster: 'Agent Construction, Wiring Paths & HITL',
    difficulty: 'applied',
    format: 'single-choice',
    prompt:
      'In the M2 S17 Watch Out incident, a file-editing agent (`read_file`, `write_file`, `validate_config`, max 10 iterations) detected an out-of-range rate limit, wrote a corrected value, passed `validate_config`, and exited cleanly in 1 iteration—yet broke the customer’s downstream app within minutes. What was the core design flaw, and what are the three standard HITL insertion points?',
    options: [
      {
        id: 'A',
        text: 'The 10-iteration cap was too high; lowering it to 3 iterations would have caught the downstream dependency.',
        rationale:
          'The agent converged and exited cleanly after 1 iteration, so the iteration cap was never reached.',
      },
      {
        id: 'B',
        text: 'The loop lacked an explicit HITL branch between "proposed change validated locally" and "write committed to live production"; standard HITL insertion points are before destructive/irreversible calls (high risk), after a planning step (medium risk), and on unexpected/error tool outputs (variable risk).',
        rationale:
          'Asking "What is the worst outcome if this tool runs without a human check?" at design time identifies irreversible actions before they hit customer environments.',
      },
      {
        id: 'C',
        text: '`validate_config` had a syntax bug in its JSON schema that prevented Claude from reading the validation failure.',
        rationale:
          '`validate_config` worked exactly as built—it checked schema range validity, not undocumented downstream dependencies.',
      },
      {
        id: 'D',
        text: 'HITL checkpoints should only be added after an error flag occurs, never before a write call that passed local validation.',
        rationale:
          'Waiting for an error misses irreversible writes that pass local schema checks yet damage live systems.',
      },
    ],
    correctOptionIds: ['B'],
    explanation:
      'Disposable test environments hide the gap between proposing a change and committing an irreversible action. Design HITL checkpoints up front—before destructive tool calls, after planning steps, and on unexpected outputs—guided by the worst-case failure question.',
    relatedLabId: 'lab-08',
  },

  // =========================================================================
  // CLUSTER 7: Agent Memory & Skills (S19, S20, S21) — 4 Qs
  // =========================================================================
  {
    id: 'm2-native-cp7',
    moduleId: 'm2',
    screenId: 'm2-s21',
    topicCluster: 'Agent Memory & Skills',
    isNativeCourseItem: true,
    difficulty: 'foundational',
    format: 'match-pairs',
    prompt:
      'Checkpoint 7 (S21): Match each agent use case below to the right memory scope.',
    matchTargets: [
      'External storage',
      'No persistent memory (stateless)',
      'In-context memory',
    ],
    matchPairs: [
      {
        prompt:
          'A customer support agent assists the same user across daily check-ins over two weeks. Each session starts where the previous one left off.',
        correctTarget: 'External storage',
        rationale:
          'Multi-day cross-session continuity requires writing state to a database and retrieving the relevant subset at session start.',
      },
      {
        prompt:
          'A document formatter receives a file, applies a transformation, returns the output, and terminates. Each job is fully independent.',
        correctTarget: 'No persistent memory (stateless)',
        rationale:
          'Self-contained, independent execution jobs need zero memory storage or retrieval overhead.',
      },
      {
        prompt:
          'A coding assistant works with a developer across a multi-hour session. The session will not continue after it ends.',
        correctTarget: 'In-context memory',
        rationale:
          'State only needs to survive turns within a single bounded session and requires nothing across restarts.',
      },
    ],
    explanation:
      'Let session shape determine memory scope at design time: stateless for independent jobs, in-context for single bounded sessions, summarized memory for long conversational continuity, and external storage when state must survive across sessions or instances.',
    relatedLabId: 'lab-07',
  },
  {
    id: 'm2-s20-q1',
    moduleId: 'm2',
    screenId: 'm2-s20',
    topicCluster: 'Agent Memory & Skills',
    difficulty: 'production-edge',
    format: 'single-choice',
    prompt:
      'In the M2 S20 Watch Out postmortem, a support-escalation agent passed 10–15 turn continuous dev sessions using in-context memory, yet failed by Session 4 in production with over 45,000 tokens consumed before its first productive tool call. Why did development hide this defect?',
    options: [
      {
        id: 'A',
        text: 'Development tested a single continuous session, whereas production ran multiple shorter sessions across days while re-injecting accumulated transcripts—so history plus system prompt and tool schemas exhausted remaining budget before the agent could finish, mimicking a tool-selection failure.',
        rationale:
          'Single long sessions and many short sessions with accumulated state have totally different token curves; measure expected history + prompt + tool schemas against budget at design time.',
      },
      {
        id: 'B',
        text: 'External databases automatically expire records after 3 sessions, forcing the agent to fall back to in-context memory.',
        rationale:
          'The agent had no external storage at all—refactoring to a database was the fix.',
      },
      {
        id: 'C',
        text: 'In-context memory compresses transcripts differently in production than in development.',
        rationale:
          'In-context memory performs zero automatic compression; the entire array is resent on every API call.',
      },
      {
        id: 'D',
        text: 'Prompt caching stops working after Session 3, multiplying the context window size by 4×.',
        rationale:
          'Prompt caching lowers cost on repeated prefixes but does not shrink context window occupancy.',
      },
    ],
    correctOptionIds: ['A'],
    explanation:
      'Choosing memory scope at design time takes ~20 minutes; refactoring from bloated in-context history to external storage under production outage pressure costs far more and delays feature work.',
    relatedLabId: 'lab-07',
  },
  {
    id: 'm2-s19-q1',
    moduleId: 'm2',
    screenId: 'm2-s19',
    topicCluster: 'Agent Memory & Skills',
    difficulty: 'applied',
    format: 'single-choice',
    prompt:
      'Your engineering team maintains 5 repo-wide coding standards that apply to every single task, plus 10 specialized playbooks (such as SQL migration auditing and quarterly compliance formatting) that each apply to only ~5% of requests. How should you package them to avoid paying unnecessary context overhead on every session?',
    options: [
      {
        id: 'A',
        text: 'Put all 15 documents inside `CLAUDE.md` so Claude never has to search for instructions.',
        rationale:
          '`CLAUDE.md` loads unconditionally into every CLI session (fixed overhead regardless of task), wasting tokens on the 10 specialized playbooks 95% of the time.',
      },
      {
        id: 'B',
        text: 'Keep the 5 universal standards in `CLAUDE.md`, and package each of the 10 specialized playbooks as a `SKILL.md` file whose frontmatter `name` and `description` load cheaply at startup while full instructions load on demand only when a request matches.',
        rationale:
          'Matches M2 S19’s exact comparison table: `CLAUDE.md` for always-on project standards, Skills (`SKILL.md`) for on-demand task-specific expertise.',
      },
      {
        id: 'C',
        text: 'Paste all 15 playbooks into the first user turn of every session as in-context instructions.',
        rationale:
          'In-context instructions inflate every turn of the session and disappear when the session ends.',
      },
      {
        id: 'D',
        text: 'Put all 15 documents in a vector database and disable `CLAUDE.md` entirely.',
        rationale:
          'Universal always-on conventions belong in `CLAUDE.md` rather than probabilistic retrieval.',
      },
    ],
    correctOptionIds: ['B'],
    explanation:
      'Separate persistent cross-session state (memory scope) from repeatable task instructions: use `CLAUDE.md` for always-on repo standards (explicitly gated via `settingSources` in the Agent SDK) and `SKILL.md` for specialized workflows that load on demand via frontmatter matching.',
    relatedLabId: 'lab-07',
  },
  {
    id: 'm2-s19-q2',
    moduleId: 'm2',
    screenId: 'm2-s19',
    topicCluster: 'Agent Memory & Skills',
    difficulty: 'production-edge',
    format: 'multi-choice',
    prompt:
      'Which THREE statements accurately describe Skills on the Messages API and how subagents interact with parent Skills, context, and permissions in M2 S19?',
    options: [
      {
        id: 'A',
        text: 'Invoking Skills on the Messages API (beta) currently requires two versioned beta headers: `code-execution-2025-08-25` and `skills-2025-10-02`.',
        rationale:
          'M2 S19 explicitly lists both versioned headers and advises re-verifying current GA/header status against docs before production.',
      },
      {
        id: 'B',
        text: 'Skills invoked through the Messages API run inside the code execution container rather than in your calling application’s local host environment.',
        rationale:
          'Container execution directly affects which filesystem paths and host tools the Skill can assume.',
      },
      {
        id: 'C',
        text: 'Subagents automatically inherit every Skill registered on the parent session so you never need to list Skills on subagent definitions.',
        rationale:
          'False! Subagents start with a clean context and do NOT inherit Skills or conversation history; any required Skill must be explicitly listed on the subagent.',
      },
      {
        id: 'D',
        text: 'Although subagents do not inherit conversation history or Skills from the parent session, they DO inherit the parent session’s permission context.',
        rationale:
          'Critical M2 S19 nuance: context and Skills reset cleanly on delegation, but permission scope does NOT reset.',
      },
      {
        id: 'E',
        text: 'In the Claude Agent SDK, `CLAUDE.md` and filesystem Skills always load unconditionally with no configuration option to isolate them.',
        rationale:
          'False! The Agent SDK controls filesystem loading explicitly via `settingSources` (e.g., `[]` for full programmatic isolation).',
      },
    ],
    correctOptionIds: ['A', 'B', 'D'],
    explanation:
      'Remember two critical deployment boundaries: Messages API Skills run inside the code-execution container (`code-execution-2025-08-25` + `skills-2025-10-02`), and subagents inherit parent permissions—NOT parent Skills or conversation history.',
    relatedLabId: 'lab-07',
  },

  // =========================================================================
  // CUMULATIVE DEBUG TASK (S22, S23) — 2 Native Qs
  // =========================================================================
  {
    id: 'm2-native-debug-s22',
    moduleId: 'm2',
    screenId: 'm2-s22',
    topicCluster: 'Cumulative Debug',
    isNativeCourseItem: true,
    difficulty: 'production-edge',
    format: 'match-pairs',
    prompt:
      'Cumulative Debug Stage 1 (S22): The production agent below contains four planted bugs—one in each architectural layer (schema, streaming, context/message structure, and memory). Match each layer to the exact runtime failure its planted bug causes.',
    codeSnippet: {
      language: 'python',
      filename: 'buggy_agent.py',
      code: `# --- TOOL DEFINITIONS ---
tools = [{
    "name": "get_customer_data",
    "description": "Gets data.",
    "input_schema": {
        "type": "object",
        "properties": {"id": {"type": "string"}},
        "required": ["id"],
    },
}]

# --- AGENT LOOP ---
def run_agent(user_request, session_history):
    messages = session_history + [{"role": "user", "content": user_request}]
    while True:
        blocks = {}
        stop_seen = False
        with client.messages.stream(
            model=model, max_tokens=4096, tools=tools,
            messages=messages, thinking={"type": "adaptive"},
        ) as stream:
            for event in stream:
                if event.type == "content_block_start":
                    blocks[event.index] = init_block(event)
                elif event.type == "content_block_delta":
                    apply_delta(blocks[event.index], event.delta)
                elif event.type == "message_stop":
                    stop_seen = True

        assistant_content = [b for b in assemble(blocks) if b["type"] != "thinking"]
        messages.append({"role": "assistant", "content": assistant_content})
        response = finalize(blocks)
        if response.stop_reason == "end_turn":
            return response
        for block in response.content:
            if block.type == "tool_use":
                result = execute_tool(block.name, block.input)
                messages.append({
                    "role": "user",
                    "content": [{"type": "tool_result", "tool_use_id": block.id, "content": result}],
                })

# --- MEMORY ---
def build_session_history(prior_sessions):
    full_history = []
    for session in prior_sessions:
        full_history.extend(session["messages"])
    return full_history`,
    },
    matchTargets: [
      'Schema layer',
      'Streaming layer',
      'Context layer',
      'Memory layer',
    ],
    matchPairs: [
      {
        prompt:
          '`description: "Gets data."` omits purpose, expected input format, and exclusion conditions, causing erratic or wrong tool routing as soon as additional tools are registered.',
        correctTarget: 'Schema layer',
        rationale:
          'Tool routing collapses when a generic description gives Claude no decision boundary.',
      },
      {
        prompt:
          '`stop_seen` is never checked before appending to `messages`, so a mid-stream network drop commits a half-written `tool_use` block into history and breaks the next API call.',
        correctTarget: 'Streaming layer',
        rationale:
          'Exiting the stream `with` loop does not guarantee `message_stop` arrived.',
      },
      {
        prompt:
          'Stripping `thinking` blocks (`if b["type"] != "thinking"`) while adaptive thinking is enabled violates the carry-back signature rule (and emitting separate `user` turns per `tool_use` breaks multi-tool pairing), triggering API rejection.',
        correctTarget: 'Context layer',
        rationale:
          'Thinking blocks must return unchanged with intact signatures, and all `tool_result` blocks for a turn must land in one immediately following `user` turn.',
      },
      {
        prompt:
          '`build_session_history` concatenates every raw prior session transcript verbatim in-context, inflating token spend on every call until later sessions overflow the context window.',
        correctTarget: 'Memory layer',
        rationale:
          'Unbounded cross-session concatenation fills the window before productive tool calls even begin; use external storage with selective retrieval or targeted summarization.',
      },
    ],
    explanation:
      'Production agent failures rarely stem from one isolated line: schema vagueness, un-gated stream commits, mutated thinking/tool blocks, and unbounded session concatenation compound across turns. Debug layer by layer.',
    relatedLabId: 'lab-08',
  },
  {
    id: 'm2-native-debug-s23',
    moduleId: 'm2',
    screenId: 'm2-s23',
    topicCluster: 'Cumulative Debug',
    isNativeCourseItem: true,
    difficulty: 'production-edge',
    format: 'fill-blank-code',
    prompt:
      'Cumulative Debug Stage 2 (S23): Select the exact code fix for each of the four planted bugs from S22 (schema, streaming, context/message structure, and memory).',
    codeSnippet: {
      language: 'python',
      filename: 'fixed_agent.py',
      code: `# 1. SCHEMA FIX
tools[0]["description"] = ___BLANK_1___

# 2. STREAMING FIX (after stream loop exits)
___BLANK_2___

# 3. CONTEXT / MESSAGE STRUCTURE FIX (preserving thinking + batching tool_results)
assistant_content = ___BLANK_3___
messages.append({"role": "assistant", "content": assistant_content})
tool_results = [
    {"type": "tool_result", "tool_use_id": b.id, "content": execute_tool(b.name, b.input)}
    for b in response.content if b.type == "tool_use"
]
if tool_results:
    messages.append({"role": "user", "content": tool_results})

# 4. MEMORY FIX
def build_session_history(customer_id):
    return ___BLANK_4___`,
    },
    codeBlanks: [
      {
        id: 'blank-1',
        label: 'BLANK 1 — Schema layer fix',
        options: [
          '"Retrieve a customer profile and subscription status by customer id (e.g., CUST-1042). Do not use this for billing invoices or session history."',
          '"Gets customer data quickly."',
          '"Use this to find information whenever the user asks a question."',
          '"Database lookup helper."',
        ],
        correctOption:
          '"Retrieve a customer profile and subscription status by customer id (e.g., CUST-1042). Do not use this for billing invoices or session history."',
        rationale:
          'Specifies domain, valid ID example, return scope, and an explicit exclusion boundary.',
      },
      {
        id: 'blank-2',
        label: 'BLANK 2 — Streaming layer fix',
        options: [
          'if not stop_seen: continue  # Discard partial turn and retry cleanly',
          'if len(blocks) == 0: return None',
          'stop_seen = True  # Force commit after loop exits',
          'messages.pop()  # Drop the original user prompt on every turn',
        ],
        correctOption:
          'if not stop_seen: continue  # Discard partial turn and retry cleanly',
        rationale:
          'Prevents half-built blocks from ever entering `messages` when a stream aborts before `message_stop`.',
      },
      {
        id: 'blank-3',
        label: 'BLANK 3 — Context layer fix (carry-back invariant)',
        options: [
          'assemble(blocks)  # Preserve all text, tool_use, and thinking/redacted_thinking blocks verbatim',
          '[b for b in assemble(blocks) if b["type"] == "tool_use"]',
          '[summarize(b) if b["type"] == "thinking" else b for b in assemble(blocks)]',
          '[b for b in assemble(blocks) if b["type"] != "redacted_thinking"]',
        ],
        correctOption:
          'assemble(blocks)  # Preserve all text, tool_use, and thinking/redacted_thinking blocks verbatim',
        rationale:
          'Keeps `text` blocks for continuity and returns every `thinking` and `redacted_thinking` block unmodified so signature verification passes.',
      },
      {
        id: 'blank-4',
        label: 'BLANK 4 — Memory layer fix',
        options: [
          'load_relevant_summary_from_db(customer_id)  # External storage + bounded injection',
          '[msg for s in all_sessions for msg in s["messages"]]  # Keep every turn forever',
          '[]  # Always wipe state even for returning multi-session customers',
          'truncate_oldest_half_mid_tool_pair(all_sessions)',
        ],
        correctOption:
          'load_relevant_summary_from_db(customer_id)  # External storage + bounded injection',
        rationale:
          'Persists cross-session state in external storage and injects only the bounded relevant summary/subset at session start, preventing session-four window overflow.',
      },
    ],
    explanation:
      'All four fixes restore core Module 2 invariants: disambiguated schema descriptions, `message_stop`-gated stream commits, unmodified thinking carry-back + grouped `tool_result`s, and bounded external-storage retrieval.',
    relatedLabId: 'lab-08',
  },

  // =========================================================================
  // CLUSTER 8: Multimodal & Batch Ingestion (S24, S25, S26) — 5 Qs
  // =========================================================================
  {
    id: 'm2-native-cp8',
    moduleId: 'm2',
    screenId: 'm2-s26',
    topicCluster: 'Multimodal & Batch Ingestion',
    isNativeCourseItem: true,
    difficulty: 'foundational',
    format: 'match-pairs',
    prompt:
      'Checkpoint 8 (S26): Match each input scenario below to the right encoding or submission method.',
    matchTargets: [
      'Files API: upload once, reference file_id in each request',
      'Inline base64: encode and include directly in the message block',
      'Message Batches API: submit all requests in one batch call, poll for completion',
    ],
    matchPairs: [
      {
        prompt: 'A reference product diagram used in every request your pipeline makes.',
        correctTarget: 'Files API: upload once, reference file_id in each request',
        rationale:
          'Re-sending inline bytes on every request multiplies payload overhead; uploading once and passing `file_id` drops per-request payload weight to near zero.',
      },
      {
        prompt:
          'A one-off screenshot of a UI bug, submitted by a support engineer in a single request.',
        correctTarget: 'Inline base64: encode and include directly in the message block',
        rationale:
          'A separate Files API upload step adds needless round-trip complexity when the image is used only once.',
      },
      {
        prompt: 'A job classifying 5,000 customer feedback responses.',
        correctTarget:
          'Message Batches API: submit all requests in one batch call, poll for completion',
        rationale:
          'High-volume offline classification earns lower per-token batch pricing and avoids synchronous rate-limit bottlenecks.',
      },
    ],
    explanation:
      'Match ingestion mechanics to reuse and latency: inline base64 for one-off assets, Files API (`file_id`) for reused or multi-turn assets (where supported), and Message Batches API for bulk offline workloads.',
    relatedLabId: 'lab-02',
  },
  {
    id: 'm2-s24-q1',
    moduleId: 'm2',
    screenId: 'm2-s24',
    topicCluster: 'Multimodal & Batch Ingestion',
    difficulty: 'applied',
    format: 'single-choice',
    prompt:
      'You are estimating context cost for a pipeline sending ten 1,000 × 1,000 px screenshots per request. Using M2 S24’s visual-token formula, approximately how many visual tokens does ONE 1,000 × 1,000 px image consume, and what happens if an image exceeds a model tier’s native resolution limit?',
    options: [
      {
        id: 'A',
        text: 'Each 28×28-pixel patch equals 1 visual token (`⌈1000/28⌉ × ⌈1000/28⌉ = 36 × 36 = 1,296` visual tokens per image); images exceeding the model tier’s long-edge or visual-token ceiling are downscaled first, and the formula runs on the scaled dimensions.',
        rationale:
          'Exact M2 S24 calculation (~1,296 visual tokens per 1000×1000 image, so 10 screenshots ≈ 12,960 tokens) plus downscaling rule—newest tiers accept substantially larger resolutions than standard tiers.',
      },
      {
        id: 'B',
        text: 'Every image costs a flat 256 tokens regardless of resolution, and oversized images are rejected with HTTP 413.',
        rationale:
          'Visual token cost scales directly with 28×28 patches, and oversized images are downscaled rather than fixed at 256 tokens.',
      },
      {
        id: 'C',
        text: 'Images are metered strictly by compressed JPEG file size in kilobytes (1 KB = 1 token), not pixel dimensions.',
        rationale:
          'Visual tokens depend on pixel patch count (`⌈width/28⌉ × ⌈height/28⌉`), not file-compression byte size.',
      },
      {
        id: 'D',
        text: 'Visual tokens do not count toward the model’s context window limit—only text tokens count.',
        rationale:
          'Every image and PDF consumes context budget before Claude reads a single character of your prompt.',
      },
    ],
    correctOptionIds: ['A'],
    explanation:
      'Calculate visual token budget before building: `⌈width / 28⌉ × ⌈height / 28⌉` (on scaled dimensions when downscaled), and verify per-tier maximum resolutions at build time since newest models accept much larger high-resolution inputs.',
    relatedLabId: 'lab-02',
  },
  {
    id: 'm2-s24-q2',
    moduleId: 'm2',
    screenId: 'm2-s24',
    topicCluster: 'Multimodal & Batch Ingestion',
    difficulty: 'applied',
    format: 'fill-blank-code',
    prompt:
      'Construct a valid Messages API content block from M2 S24 to send a base64-encoded PDF contract with an optional readable document title.',
    codeSnippet: {
      language: 'json',
      filename: 'pdf_content_block.json',
      code: `{
  "type": ___BLANK_1___,
  "source": {
    "type": "base64",
    "media_type": ___BLANK_2___,
    "data": "<base64-encoded-pdf-bytes>"
  },
  ___BLANK_3___: "contract_review.pdf"
}`,
    },
    codeBlanks: [
      {
        id: 'blank-1',
        label: 'BLANK 1 — Content block type for PDFs',
        options: ['"document"', '"image"', '"pdf"', '"file_attachment"'],
        correctOption: '"document"',
        rationale:
          'PDFs use block type `"document"`, not `"image"` or `"pdf"`.',
      },
      {
        id: 'blank-2',
        label: 'BLANK 2 — Source MIME type',
        options: [
          '"application/pdf"',
          '"text/pdf"',
          '"image/png"',
          '"application/octet-stream"',
        ],
        correctOption: '"application/pdf"',
        rationale:
          'Base64 PDF sources specify `"media_type": "application/pdf"`.',
      },
      {
        id: 'blank-3',
        label: 'BLANK 3 — Optional readable name field',
        options: ['"title"', '"name"', '"filename"', '"document_id"'],
        correctOption: '"title"',
        rationale:
          'M2 S24 notes there is NO required `name` field on a `document` block; `"title"` (readable name) and `"context"` (metadata) are optional fields.',
      },
    ],
    explanation:
      'Send PDFs using `"type": "document"` with `"media_type": "application/pdf"` (via base64, URL, or Files API `file_id`), plus optional `"title"` and `"context"` metadata—never a required `name` field.',
    relatedLabId: 'lab-02',
  },
  {
    id: 'm2-s24-q3',
    moduleId: 'm2',
    screenId: 'm2-s24',
    topicCluster: 'Multimodal & Batch Ingestion',
    difficulty: 'production-edge',
    format: 'single-choice',
    prompt:
      'A team deploying Claude on AWS Bedrock wants to pass internal screenshots stored behind corporate SSO (with 60-second pre-signed URLs) and analyze UI layouts where modal dialogs partially overlap background tables. Which two engineering decisions from M2 S24 prevent production breakage?',
    options: [
      {
        id: 'A',
        text: 'Pass the 60-second pre-signed URLs directly and use a bare `"Describe this UI screenshot"` prompt.',
        rationale:
          'Short-expiry or auth-gated URLs can fail when Claude fetches them, and bare prompts ignore visual ambiguity like occlusion.',
      },
      {
        id: 'B',
        text: 'Use the Anthropic Files API (`file_id`) on AWS Bedrock so the screenshots never expire.',
        rationale:
          'Trap! M2 S24 explicitly notes the Files API is currently in beta and NOT available on AWS Bedrock or GCP Vertex AI.',
      },
      {
        id: 'C',
        text: 'Avoid URL references (unsafe behind auth/short expiry) and verify platform availability rather than assuming the Files API works on Bedrock (it does not), sending bytes directly instead; and add visual-ambiguity constraints naming how to report overlapping objects, spatial relationships, and partial occlusion.',
        rationale:
          'Correctly handles both the platform/URL transport trap and multimodal visual-ambiguity prompting.',
      },
      {
        id: 'D',
        text: 'Submit the real-time UI screenshots through the Message Batches API to bypass SSO fetch restrictions.',
        rationale:
          'Batches do not change URL reachability and introduce multi-hour latency unsuitable for interactive flows.',
      },
    ],
    correctOptionIds: ['C'],
    explanation:
      'Never pass auth-gated or short-expiry URLs as image/document sources, confirm Files API availability on your cloud surface (not currently on Bedrock or Vertex AI), and explicitly instruct Claude how to resolve visual ambiguity (overlaps, depth, partial occlusion).',
    relatedLabId: 'lab-02',
  },
  {
    id: 'm2-s25-q1',
    moduleId: 'm2',
    screenId: 'm2-s25',
    topicCluster: 'Multimodal & Batch Ingestion',
    difficulty: 'production-edge',
    format: 'single-choice',
    prompt:
      'In the M2 S25 Watch Out exchange, a developer splits a nightly 12,000-item classification job into chunks of 50 items and loops over the synchronous Messages API, yet still hits rate limits every night. Why did chunking fail, what are the Message Batches API capacity limits, and how must you match batch outputs back to inputs?',
    options: [
      {
        id: 'A',
        text: 'Chunking a synchronous loop is still serialization—the API sees 12,000 individual requests and trips rate limits. Submit up to 100,000 requests or 256 MB (whichever comes first) in a single Message Batches API call, poll for completion (up to 24h non-deterministic latency at lower per-token cost), and correlate arbitrary-order results via each request’s `custom_id`.',
        rationale:
          'Captures every critical M2 S24/S25 mechanic: why chunking fails, 100,000 requests / 256 MB cap, polling + lower cost + latency tradeoff, and `custom_id` matching for arbitrary return order.',
      },
      {
        id: 'B',
        text: 'Chunking failed only because chunks of 50 are too small; raising chunks to 500 over the synchronous endpoint makes it a true batch and preserves input order.',
        rationale:
          'Looping over the synchronous endpoint sends the exact same number of individual requests regardless of chunk size.',
      },
      {
        id: 'C',
        text: 'The Message Batches API caps batches at 1,000 requests and guarantees results return in strict FIFO submission order so `custom_id` is optional.',
        rationale:
          'The limit is 100,000 requests or 256 MB, and results return in arbitrary order—requiring `custom_id` to map outputs back to inputs.',
      },
      {
        id: 'D',
        text: 'The Message Batches API runs synchronously and finishes in under 30 seconds, making it ideal for both nightly jobs and live user photo uploads.',
        rationale:
          'Batch processing is asynchronous with non-deterministic latency up to 24 hours; never use it when a user is waiting.',
      },
    ],
    correctOptionIds: ['A'],
    explanation:
      'Slicing a list and looping over the synchronous endpoint is serialization, not batching. Use the Message Batches API (up to 100,000 requests or 256 MB per batch, lower per-token cost, up to 24h turnaround) for offline volume, and always set `custom_id` because results return in arbitrary order.',
    relatedLabId: 'lab-02',
  },
];
