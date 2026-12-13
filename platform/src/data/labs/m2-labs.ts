import type { PracticeLab } from '../../types/studio';

export const M2_LABS: PracticeLab[] = [
  {
    id: 'lab-03',
    code: 'L03',
    moduleId: 'm2',
    screenId: 'm2-s02',
    title: 'Prompt Craft & Structured Outputs Repair',
    subtitle: 'Replace a bloated 6-pass prompt with System Prompt + XML tags + Few-Shot examples + API JSON Schema constrained decoding.',
    difficulty: 'Intermediate',
    estimatedMin: 12,
    objectives: [
      'Edit `src/ticket_classifier.py` to specify exact allowed labels (`BILLING`, `TECHNICAL`, `ESCALATION`) in the system prompt.',
      'Wrap examples in descriptive XML tags (`<sample_input>` / `<ideal_output>`) and ticket data in `<ticket>`.',
      'Enforce machine-readable JSON at the API layer with `output_config` (`type: "json_schema"`).',
      'Check `stop_reason` for `"refusal"` and `"max_tokens"` before calling `json.loads()`.',
    ],
    brief:
      'Your support classifier suffered the classic "prompt that grew longer instead of better" (M2 S03): verbose paragraphs increased latency and still failed on ambiguous tickets. Refactor it using the 4 structural techniques plus API structured outputs.',
    hints: [
      'Include XML-delimited few-shot examples like `<sample_input>...</sample_input><ideal_output>...</ideal_output>`.',
      'Pass `output_config={"format": {"type": "json_schema", "schema": ...}}` on `client.messages.create(...)`.',
      'Remember M2 S02: even with structured outputs, check `response.stop_reason` for `"refusal"` and `"max_tokens"`!',
    ],
    initialMode: 'acceptEdits',
    initialModel: 'claude-sonnet-4-6',
    initialEffort: 'off',
    cwd: '/workspace/m2-prompt-craft',
    files: [
      {
        path: 'src/ticket_classifier.py',
        language: 'python',
        content: `import json
from anthropic import Anthropic

client = Anthropic()

# Bloated vague prompt that still drifts on ambiguous tickets
SYSTEM_PROMPT = """
You are a helpful support classifier. Please read the ticket very carefully and think
about whether it sounds like billing, technical, or escalation. Be concise and try to
return only one label, and never return two categories if it is ambiguous.
"""

def classify_ticket(ticket_text: str) -> dict:
    response = client.messages.create(
        model="claude-sonnet-4-6",
        max_tokens=200,
        system=SYSTEM_PROMPT,
        messages=[{"role": "user", "content": ticket_text}],
    )
    # Missing stop_reason check before parsing!
    return json.loads(response.content[0].text)
`,
      },
    ],
    suggestedPrompts: [
      { id: 'eval', label: '/eval', prompt: '/eval', description: 'Run 4 edge-case tickets against ticket_classifier.py' },
      { id: 'verify', label: '/verify', prompt: '/verify', description: 'Verify structured output & prompt fixes' },
    ],
    simulatePrompt: (_prompt, state) => {
      const code = state.files['src/ticket_classifier.py'] ?? '';
      const hasXml = code.includes('<sample_input>') && code.includes('<ticket>');
      const hasSchema = code.includes('json_schema') && code.includes('output_config');
      const hasStopCheck = code.includes('refusal') && code.includes('max_tokens');
      return {
        evalResults: [
          {
            caseName: 'Simple duplicate charge',
            grader: 'exact',
            score: 10,
            passed: true,
            reasoning: 'Returned BILLING cleanly.',
          },
          {
            caseName: 'Ambiguous billing + API outage',
            grader: 'code',
            score: hasXml && hasSchema ? 10 : 0,
            passed: hasXml && hasSchema,
            reasoning:
              hasXml && hasSchema
                ? 'Constrained JSON schema + XML few-shot returned valid single label JSON.'
                : 'Drifted to prose / "billing/technical" — add XML few-shot + output_config json_schema.',
          },
          {
            caseName: 'Truncated / safety refusal response',
            grader: 'code',
            score: hasStopCheck ? 10 : 0,
            passed: hasStopCheck,
            reasoning: hasStopCheck
              ? 'Checked stop_reason before json.loads().'
              : 'JSONDecodeError when stop_reason is max_tokens or refusal!',
          },
        ],
        assistantSummary:
          hasXml && hasSchema && hasStopCheck
            ? 'All 3 eval cases passed 10/10! Run `/verify` to complete L03.'
            : 'Eval uncovered format drift and unguarded JSON parsing — inspect failures above.',
      };
    },
    verify: (files) => {
      const code = files['src/ticket_classifier.py'] ?? '';
      return [
        {
          id: 'xml',
          label: 'XML tags separate instructions, examples, and untrusted ticket input',
          passed: code.includes('<ticket>') && (code.includes('<sample_input>') || code.includes('<example>')),
          detail: code.includes('<ticket>') ? 'XML delimiters present.' : 'Wrap ticket in `<ticket>` and examples in `<sample_input>` / `<ideal_output>`.',
        },
        {
          id: 'schema',
          label: 'API-level structured outputs configured (output_config + json_schema)',
          passed: code.includes('output_config') && code.includes('json_schema'),
          detail: code.includes('json_schema') ? 'Constrained decoding enabled.' : 'Add `output_config={"format": {"type": "json_schema", ...}}`.',
        },
        {
          id: 'stop',
          label: 'Guards against refusal and max_tokens before JSON parsing',
          passed: code.includes('stop_reason') && code.includes('refusal') && code.includes('max_tokens'),
          detail: code.includes('refusal') ? 'stop_reason guard verified.' : 'Check `response.stop_reason in ("refusal", "max_tokens")` before `json.loads()`.',
        },
      ];
    },
  },
  {
    id: 'lab-04',
    code: 'L04',
    moduleId: 'm2',
    screenId: 'm2-s05',
    title: 'Extended Thinking & Carry-Back Signature Debugger',
    subtitle: 'Replace deprecated budget_tokens with adaptive thinking + effort, and preserve unchanged thinking blocks in tool loops.',
    difficulty: 'Intermediate',
    estimatedMin: 10,
    objectives: [
      'Replace deprecated `thinking={"type": "enabled", "budget_tokens": 4096}` with adaptive thinking (`thinking={"type": "adaptive"}`) and an `effort` setting.',
      'Fix the carry-back bug where `thinking` / `redacted_thinking` blocks are filtered out before appending the assistant message to `messages[]`.',
      'Test a multi-turn tool loop in the terminal to verify cryptographic signatures stay intact.',
    ],
    brief:
      'In M2 S05, stripping thinking blocks to save context breaks the cryptographic signature check on the very next turn of a tool loop. Repair `src/thinking_loop.py` so both adaptive thinking and carry-back work properly.',
    hints: [
      'Remove `budget_tokens` and use `thinking={"type": "adaptive"}` with `effort="medium"` (or `"high"`).',
      'Change `assistant_blocks = [b for b in response.content if b.type != "thinking"]` to keep `response.content` intact!',
    ],
    initialMode: 'acceptEdits',
    initialModel: 'claude-sonnet-4-6',
    initialEffort: 'medium',
    cwd: '/workspace/m2-thinking',
    files: [
      {
        path: 'src/thinking_loop.py',
        language: 'python',
        content: `def run_reasoning_step(client, messages, tools):
    # BUG 1: Deprecated budget_tokens returns 400 on newest models
    response = client.messages.create(
        model="claude-sonnet-4-6",
        max_tokens=4096,
        thinking={"type": "enabled", "budget_tokens": 4096},
        tools=tools,
        messages=messages,
    )

    # BUG 2: Stripping thinking blocks breaks signature carry-back on next turn!
    cleaned = [b for b in response.content if b.type != "thinking"]
    messages.append({"role": "assistant", "content": cleaned})
    return response
`,
      },
    ],
    suggestedPrompts: [
      { id: 'run', label: 'Simulate 2-turn tool loop', prompt: 'Run a 2-turn tool loop with adaptive thinking', description: 'Check signature validation on turn 2' },
      { id: 'model', label: '/model opus high', prompt: '/model opus high', description: 'Test switching tier & effort independently' },
      { id: 'verify', label: '/verify', prompt: '/verify', description: 'Verify thinking & carry-back fix' },
    ],
    simulatePrompt: (_prompt, state) => {
      const code = state.files['src/thinking_loop.py'] ?? '';
      const hasDeprecated = code.includes('budget_tokens');
      const stripsThinking = /!=\s*["']thinking["']/.test(code);
      return {
        thinking:
          'Evaluating tool loop turn 2: verifying whether turn 1 thinking blocks were carried back untouched with matching signatures.',
        assistantSummary: hasDeprecated
          ? 'Turn 1 FAILED (HTTP 400): `budget_tokens` is deprecated on newest Claude models. Switch to `thinking={"type": "adaptive"}` + `effort`.'
          : stripsThinking
            ? 'Turn 2 FAILED (HTTP 400 invalid_request_error): Thinking block signature mismatch! You stripped thinking blocks from `messages[]`. Carry all thinking & redacted_thinking blocks back unchanged.'
            : 'Turn 1 & Turn 2 SUCCEEDED! Thinking block signature `sig_a84f91e2` verified cleanly across tool_use → tool_result round-trip.',
        wireEvents: [
          {
            id: `w-${Date.now()}`,
            direction: 'response',
            eventType: hasDeprecated || stripsThinking ? 'HTTP 400 Signature/Param Error' : 'HTTP 200 Carry-Back OK',
            summary: hasDeprecated
              ? 'Deprecated budget_tokens rejected'
              : stripsThinking
                ? 'Missing thinking block signature on assistant turn'
                : 'Thinking + redacted_thinking blocks verified unchanged',
            payload: JSON.stringify({ adaptive: !hasDeprecated, thinkingBlocksPreserved: !stripsThinking }, null, 2),
            status: hasDeprecated || stripsThinking ? 'error' : 'ok',
          },
        ],
      };
    },
    verify: (files) => {
      const code = files['src/thinking_loop.py'] ?? '';
      const noBudget = !code.includes('budget_tokens');
      const hasAdaptive = code.includes('adaptive');
      const keepsThinking = !/!=\s*["']thinking["']/.test(code) && code.includes('response.content');
      return [
        {
          id: 'no-budget',
          label: 'Replaced deprecated budget_tokens with adaptive thinking',
          passed: noBudget && hasAdaptive,
          detail: noBudget && hasAdaptive ? 'Adaptive thinking configured.' : 'Replace `budget_tokens` with `thinking={"type": "adaptive"}`.',
        },
        {
          id: 'carry-back',
          label: 'Preserves thinking blocks unchanged in assistant turn',
          passed: keepsThinking,
          detail: keepsThinking ? 'Full response.content carried back untouched.' : 'Do NOT filter out `thinking` blocks before appending to `messages`.',
        },
      ];
    },
  },
  {
    id: 'lab-05',
    code: 'L05',
    moduleId: 'm2',
    screenId: 'm2-s07',
    title: 'Tool Schema Disambiguation & Strict Mode',
    subtitle: 'Fix overlapping vague tool descriptions causing wrong-tool calls and enable strict: true schema validation.',
    difficulty: 'Intermediate',
    estimatedMin: 10,
    objectives: [
      'Edit `src/tools.json` so `get_customer_profile` and `list_customer_orders` have clear, non-overlapping descriptions WITH explicit exclusion conditions ("Do NOT use for...").',
      'Add `"strict": true` and `"additionalProperties": false` on both tool schemas.',
      'Give every input parameter a clear description and enum/format guidance.',
    ],
    brief:
      'In M2 S08 ("The description that sent Claude to the wrong tool"), vague descriptions like `"Gets customer data."` caused Claude to call the wrong endpoint 40% of the time. Fix the schemas in `src/tools.json`.',
    hints: [
      'State BOTH when to call each tool AND when NOT to call it (e.g., `"Do not use for order history; use list_customer_orders instead."`).',
      'Add `"strict": true` at the top level of each tool object and `"additionalProperties": false` inside `input_schema`.',
    ],
    initialMode: 'acceptEdits',
    initialModel: 'claude-sonnet-4-6',
    initialEffort: 'off',
    cwd: '/workspace/m2-tools',
    files: [
      {
        path: 'src/tools.json',
        language: 'json',
        content: `[
  {
    "name": "get_customer_profile",
    "description": "Gets customer data.",
    "input_schema": {
      "type": "object",
      "properties": {
        "id": { "type": "string" }
      },
      "required": ["id"]
    }
  },
  {
    "name": "list_customer_orders",
    "description": "Gets customer information and records.",
    "input_schema": {
      "type": "object",
      "properties": {
        "id": { "type": "string" }
      },
      "required": ["id"]
    }
  }
]
`,
      },
    ],
    suggestedPrompts: [
      { id: 'test', label: 'Test tool routing', prompt: 'Test Claude tool selection on 4 customer queries', description: 'Check if Claude selects the right tool' },
      { id: 'verify', label: '/verify', prompt: '/verify', description: 'Verify schema quality & strict mode' },
    ],
    simulatePrompt: (_prompt, state) => {
      try {
        const tools = JSON.parse(state.files['src/tools.json'] ?? '[]') as Array<{
          name: string;
          description: string;
          strict?: boolean;
          input_schema?: { additionalProperties?: boolean };
        }>;
        const allStrict = tools.every((t) => t.strict === true);
        const allDetailed = tools.every((t) => (t.description?.length ?? 0) >= 55);
        const hasExclusions = tools.some((t) => /not use|instead|only for/i.test(t.description ?? ''));
        return {
          assistantSummary:
            allStrict && allDetailed && hasExclusions
              ? 'Routing test 4/4 PASSED: Claude chose `get_customer_profile` for contact/tier lookups and `list_customer_orders` for invoice/order queries with strict schema validation.'
              : 'Routing test 2/4 FAILED: Descriptions overlap or lack strict schema enforcement. Add clear scope + exclusion boundaries ("Do not use for...") and `"strict": true`.',
        };
      } catch {
        return { assistantSummary: 'Invalid JSON in src/tools.json.' };
      }
    },
    verify: (files) => {
      let tools: Array<{ name: string; description: string; strict?: boolean; input_schema?: { additionalProperties?: boolean } }> = [];
      try {
        tools = JSON.parse(files['src/tools.json'] ?? '[]');
      } catch {
        return [{ id: 'json', label: 'Valid JSON in src/tools.json', passed: false, detail: 'Fix JSON syntax.' }];
      }
      const detailed = tools.length >= 2 && tools.every((t) => (t.description ?? '').length >= 50);
      const hasExclusion = tools.some((t) => /do not|not use|instead of|use list_customer_orders|use get_customer_profile/i.test(t.description ?? ''));
      const strictOn = tools.every((t) => t.strict === true);
      const noExtra = tools.every((t) => t.input_schema?.additionalProperties === false);
      return [
        { id: 'desc', label: 'Specific, distinct tool descriptions (≥ 50 chars each)', passed: detailed, detail: detailed ? 'Both descriptions are detailed.' : 'Expand both descriptions beyond vague one-liners.' },
        { id: 'excl', label: 'Includes explicit exclusion boundary ("Do not use for...")', passed: hasExclusion, detail: hasExclusion ? 'Exclusion guidance present.' : 'State explicitly when NOT to use a tool and which tool to call instead.' },
        { id: 'strict', label: 'Strict tool use enabled ("strict": true)', passed: strictOn, detail: strictOn ? 'Arguments validated before code executes.' : 'Add `"strict": true` to both tools.' },
        { id: 'addp', label: 'additionalProperties: false set on input_schema', passed: noExtra, detail: noExtra ? 'Closed schema verified.' : 'Add `"additionalProperties": false` inside each `input_schema`.' },
      ];
    },
  },
  {
    id: 'lab-06',
    code: 'L06',
    moduleId: 'm2',
    screenId: 'm2-s10',
    title: 'SSE Stream Interruption & Partial-Block Recovery',
    subtitle: 'Stop executing partial tool_use deltas mid-stream and gate history appends on message_stop.',
    difficulty: 'Production',
    estimatedMin: 12,
    objectives: [
      'In `src/stream_handler.py`, remove premature tool execution inside `content_block_delta`.',
      'Wait for `content_block_stop` to finalize each block and `message_stop` (`stop_seen = True`) before appending the assistant turn to `messages[]`.',
      'If the stream drops before `message_stop`, discard the partial turn so history is never corrupted.',
    ],
    brief:
      'In M2 S11 ("The stream that left a half-written tool call in the history"), a dropped network connection appended an unfinished `tool_use` block with no `tool_result`, breaking every subsequent turn in the conversation.',
    hints: [
      'Accumulate `input_json_delta` chunks into a string buffer and parse JSON ONLY when `content_block_stop` fires.',
      'Check `if not stop_seen:` after the stream loop — discard partial blocks and raise/retry instead of appending to `messages`.',
    ],
    initialMode: 'acceptEdits',
    initialModel: 'claude-sonnet-4-6',
    initialEffort: 'off',
    cwd: '/workspace/m2-streaming',
    files: [
      {
        path: 'src/stream_handler.py',
        language: 'python',
        content: `import json

def consume_stream(stream, messages, execute_tool):
    blocks = {}
    stop_seen = False

    for event in stream:
        if event.type == "content_block_start":
            blocks[event.index] = {"type": event.content_block.type, "json_buf": ""}
        elif event.type == "content_block_delta":
            if event.delta.type == "input_json_delta":
                blocks[event.index]["json_buf"] += event.delta.partial_json
                # BUG 1: Acting on partial JSON before content_block_stop!
                execute_tool("lookup", json.loads(blocks[event.index]["json_buf"]))
        elif event.type == "message_stop":
            stop_seen = True

    # BUG 2: Appends to messages even when stream interrupted (stop_seen == False)!
    messages.append({"role": "assistant", "content": list(blocks.values())})
    return blocks
`,
      },
    ],
    suggestedPrompts: [
      { id: 'drop', label: 'Simulate mid-stream disconnect', prompt: 'Simulate an SSE stream dropping right after partial input_json_delta', description: 'Watch partial-block & corrupt history failure' },
      { id: 'verify', label: '/verify', prompt: '/verify', description: 'Verify stream handler safety' },
    ],
    simulatePrompt: (_prompt, state) => {
      const code = state.files['src/stream_handler.py'] ?? '';
      const hasStopBlock = code.includes('content_block_stop');
      const guardsStopSeen = /if\s+not\s+stop_seen|if\s+stop_seen/.test(code);
      return {
        assistantSummary:
          hasStopBlock && guardsStopSeen
            ? 'Mid-stream disconnect handled cleanly! Partial `tool_use` block was discarded without calling `execute_tool` or corrupting `messages[]`.'
            : 'CRASH during simulated disconnect: partial JSON `{"order_id": "OR` triggered JSONDecodeError / corrupted `messages[]` with an orphaned `tool_use` block!',
        wireEvents: [
          { id: 'sse-1', direction: 'sse', eventType: 'message_start', summary: 'Stream opened', payload: '{"type":"message_start"}', status: 'ok' },
          { id: 'sse-2', direction: 'sse', eventType: 'content_block_start', summary: 'Started tool_use block index 0', payload: '{"type":"content_block_start","index":0,"content_block":{"type":"tool_use","name":"lookup"}}', status: 'ok' },
          { id: 'sse-3', direction: 'sse', eventType: 'content_block_delta', summary: 'Partial JSON chunk: {"order_id": "OR', payload: '{"type":"input_json_delta","partial_json":"{\\"order_id\\": \\"OR"}', status: 'warning' },
          { id: 'sse-4', direction: 'sse', eventType: 'CONNECTION_RESET', summary: 'Stream dropped BEFORE content_block_stop & message_stop!', payload: '{"error":"ECONNRESET","stop_seen":false}', status: hasStopBlock && guardsStopSeen ? 'ok' : 'error' },
        ],
      };
    },
    verify: (files) => {
      const code = files['src/stream_handler.py'] ?? '';
      const deltaBlock = code.split('elif event.type == "content_block_delta":')[1]?.split('elif ')[0] ?? '';
      const noPrematureExec = !deltaBlock.includes('execute_tool');
      const waitsForBlockStop = code.includes('content_block_stop');
      const gatesOnStopSeen = /if\s+not\s+stop_seen|if\s+stop_seen/.test(code);
      return [
        { id: 'no-delta-exec', label: 'Does not execute tools inside content_block_delta', passed: noPrematureExec, detail: noPrematureExec ? 'Safe buffering during deltas.' : 'Remove `execute_tool(...)` from inside the `content_block_delta` branch.' },
        { id: 'block-stop', label: 'Waits for content_block_stop before parsing/acting on block', passed: waitsForBlockStop, detail: waitsForBlockStop ? 'content_block_stop handler present.' : 'Handle `elif event.type == "content_block_stop":` before parsing tool arguments.' },
        { id: 'msg-stop', label: 'Gates messages.append() on stop_seen == True', passed: gatesOnStopSeen, detail: gatesOnStopSeen ? 'Incomplete turns discarded on disconnect.' : 'Check `if not stop_seen:` before appending to `messages`.' },
      ];
    },
  },
  {
    id: 'lab-07',
    code: 'L07',
    moduleId: 'm2',
    screenId: 'm2-s13',
    title: 'Context Budget, Prompt Caching & Compaction Lab',
    subtitle: 'Rescue a production session at 93% context capacity with /compact, a preservation summarizer, and prompt caching.',
    difficulty: 'Intermediate',
    estimatedMin: 10,
    objectives: [
      'Run `/context` to diagnose why this session is near the 200k ceiling.',
      'Run `/compact preserve active order IDs and tool error states` to compact history.',
      'Edit `src/context_manager.py` to add `cache_control: {"type": "ephemeral"}` on the stable system prefix AND specify explicit preservation fields in `COMPACTION_PROMPT`.',
    ],
    brief:
      'This session ran fine on 3-turn dev tests, then hit the ceiling in production (M2 S14) because verbose tool results and full transcripts accumulated without compaction or prompt caching.',
    hints: [
      'Type `/context` then `/compact` in the terminal.',
      'In `src/context_manager.py`, add `"cache_control": {"type": "ephemeral"}` to the stable system prompt block.',
      'Update `COMPACTION_PROMPT` to explicitly list what must survive compaction (e.g. open decisions, IDs, constraints, unresolved errors).',
    ],
    initialMode: 'acceptEdits',
    initialModel: 'claude-sonnet-4-6',
    initialEffort: 'off',
    cwd: '/workspace/m2-context',
    files: [
      {
        path: 'src/context_manager.py',
        language: 'python',
        content: `SYSTEM_BLOCKS = [
    {
        "type": "text",
        "text": "You are an enterprise billing resolution agent..."
        # TODO: Enable prompt caching on this stable prefix
    }
]

# TODO: Specify what exact state must be preserved during compaction!
COMPACTION_PROMPT = "Summarize the conversation briefly."
`,
      },
    ],
    suggestedPrompts: [
      { id: 'ctx', label: '/context', prompt: '/context', description: 'See 93% context pressure right now' },
      { id: 'cmp', label: '/compact', prompt: '/compact preserve order IDs, constraints, and error states', description: 'Compact session history' },
      { id: 'cost', label: '/cost', prompt: '/cost', description: 'Check prompt cache savings' },
      { id: 'verify', label: '/verify', prompt: '/verify', description: 'Verify context & caching lab' },
    ],
    simulatePrompt: (_prompt, _state) => ({
      assistantSummary: 'Use `/context` to inspect the ceiling, `/compact` to trim history, and update `src/context_manager.py` with `cache_control` and explicit compaction preservation rules.',
    }),
    verify: (files, runtime) => {
      const code = files['src/context_manager.py'] ?? '';
      const hasCache = code.includes('cache_control') && code.includes('ephemeral');
      const goodPrompt =
        code.includes('COMPACTION_PROMPT') &&
        !code.includes('"Summarize the conversation briefly."') &&
        /(preserve|retain|keep|decision|id|constraint|error)/i.test(code);
      return [
        { id: 'compacted', label: 'Ran /compact to recover context headroom', passed: runtime.compacted, detail: runtime.compacted ? 'Session history compacted cleanly.' : 'Run `/compact` in the terminal.' },
        { id: 'cache', label: 'Enabled prompt caching (cache_control: ephemeral) on stable prefix', passed: hasCache, detail: hasCache ? 'Prompt caching active on stable system prompt.' : 'Add `"cache_control": {"type": "ephemeral"}` in `SYSTEM_BLOCKS`.' },
        { id: 'summarizer', label: 'Wrote state-preserving COMPACTION_PROMPT', passed: goodPrompt, detail: goodPrompt ? 'Compaction prompt names specific state to preserve.' : 'Replace the generic compaction prompt with explicit preservation rules (IDs, constraints, errors).' },
      ];
    },
  },
  {
    id: 'lab-08',
    code: 'L08',
    moduleId: 'm2',
    screenId: 'm2-s22',
    title: 'M2 Cumulative Debug Challenge (4 Planted Bugs)',
    subtitle: 'Interactive live workspace of M2 S22/S23 — find and repair all 4 production defects in agent_loop.py.',
    difficulty: 'Production',
    estimatedMin: 15,
    objectives: [
      'Bug 1 (Tool Schema): Replace the vague `"Gets data."` description with a specific scope & exclusion boundary.',
      'Bug 2 (Streaming): Gate `messages.append(...)` on `stop_seen == True` so dropped streams never corrupt history.',
      'Bug 3 (Extended Thinking): Stop stripping `thinking` blocks before appending the assistant turn (carry-back rule).',
      'Bug 4 (Agent Memory): Replace unbounded concatenation of all prior session transcripts with bounded/summarized or external memory.',
    ],
    brief:
      'This is the exact production-readiness code from Module 2 Cumulative Debug (`S22`/`S23`). Four real production defects are hiding in `src/agent_loop.py`. Patch all four and run `/verify`!',
    hints: [
      'Look at `description: "Gets data."` — what customer data, and when should Claude NOT call it?',
      'Look at `if not stop_seen:` — right now `stop_seen` is set to `True` on `message_stop` but NEVER checked!',
      'Look at `[b for b in assemble(blocks) if b["type"] != "thinking"]` — removing thinking blocks breaks signature validation.',
      'Look at `build_session_history`: concatenating every prior transcript unconditionally guarantees context-window failure by session 4.',
    ],
    initialMode: 'acceptEdits',
    initialModel: 'claude-sonnet-4-6',
    initialEffort: 'medium',
    cwd: '/workspace/m2-cumulative',
    files: [
      {
        path: 'src/agent_loop.py',
        language: 'python',
        content: `# --- TOOL DEFINITIONS ---
tools = [
    {
        "name": "get_customer_data",
        "description": "Gets data.",
        "input_schema": {
            "type": "object",
            "properties": {"id": {"type": "string"}},
            "required": ["id"]
        }
    }
]

# --- AGENT LOOP ---
def run_agent(client, model, user_request, session_history):
    messages = session_history + [{"role": "user", "content": user_request}]
    while True:
        blocks = {}
        stop_seen = False
        with client.messages.stream(
            model=model,
            max_tokens=4096,
            tools=tools,
            messages=messages,
            thinking={"type": "adaptive"},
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
    # Concatenating all prior session transcripts in-context
    full_history = []
    for session in prior_sessions:
        full_history.extend(session["messages"])
    return full_history
`,
      },
    ],
    suggestedPrompts: [
      { id: 'audit', label: 'Run static bug audit', prompt: 'Audit src/agent_loop.py for production defects', description: 'Inspect remaining planted bugs' },
      { id: 'verify', label: '/verify', prompt: '/verify', description: 'Verify all 4 bugs fixed' },
    ],
    simulatePrompt: (_prompt, state) => {
      const code = state.files['src/agent_loop.py'] ?? '';
      const remaining: string[] = [];
      if (code.includes('"Gets data."')) remaining.push('1. Vague tool description "Gets data."');
      if (!/if\s+not\s+stop_seen|if\s+stop_seen/.test(code)) remaining.push('2. Unchecked `stop_seen` after stream loop');
      if (code.includes('!= "thinking"')) remaining.push('3. Stripping `thinking` blocks violates carry-back rule');
      if (code.includes('full_history.extend(session["messages"])')) remaining.push('4. Unbounded concatenation of all prior sessions');
      return {
        thinking: 'Checking tool schema, SSE stream stop_seen gate, thinking carry-back, and cross-session memory bounding.',
        assistantSummary:
          remaining.length === 0
            ? 'Zero planted bugs remain in `src/agent_loop.py`! Run `/verify` to earn the M2 Cumulative Debug badge.'
            : `Still detected ${remaining.length} bug(s):\n${remaining.join('\n')}`,
      };
    },
    verify: (files) => {
      const code = files['src/agent_loop.py'] ?? '';
      const b1 = !code.includes('"Gets data."') && /"description":\s*"[^"]{35,}"/.test(code);
      const b2 = /if\s+not\s+stop_seen|if\s+stop_seen/.test(code);
      const b3 = !code.includes('!= "thinking"') && !code.includes("!= 'thinking'");
      const b4 = !code.includes('full_history.extend(session["messages"])');
      return [
        { id: 'b1', label: 'Bug 1: Specific tool description (not "Gets data.")', passed: b1, detail: b1 ? 'Tool description specifies clear scope.' : 'Replace `"Gets data."` with a detailed description (≥ 35 chars).' },
        { id: 'b2', label: 'Bug 2: Checks stop_seen before appending stream turn', passed: b2, detail: b2 ? 'Stream completion verified before history append.' : 'Add `if not stop_seen:` guard before `messages.append(...)`.' },
        { id: 'b3', label: 'Bug 3: Preserves thinking blocks (carry-back rule)', passed: b3, detail: b3 ? 'Thinking blocks returned untouched.' : 'Stop filtering `b["type"] != "thinking"` out of `assistant_content`.' },
        { id: 'b4', label: 'Bug 4: Bounded / summarized cross-session memory', passed: b4, detail: b4 ? 'Unbounded full transcript concatenation removed.' : 'Replace unbounded `full_history.extend(session["messages"])` with summary/retrieval or bounded window.' },
      ];
    },
  },
];
