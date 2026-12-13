import type { PracticeLab } from '../../types/studio';

export const M1_LABS: PracticeLab[] = [
  {
    id: 'lab-01',
    code: 'L01',
    moduleId: 'm1',
    screenId: 'm1-s02',
    title: 'Token Budget, Context Ceiling & Non-Determinism Lab',
    subtitle: 'Fix a brittle exact-string test, remove deprecated sampling params, and handle model_context_window_exceeded.',
    difficulty: 'Beginner',
    estimatedMin: 10,
    objectives: [
      'Remove the non-default `temperature` parameter from `classifier_test.py` (which causes a 400 error on newest Claude models).',
      'Replace the brittle exact-string equality assertion with a structural property check.',
      'Handle `stop_reason == "model_context_window_exceeded"` in `handle_response()`.',
      'Run `/context` in the terminal to inspect token budget allocation.',
    ],
    brief:
      'A prototype ticket classifier breaks on two Module 1 foundations: it passes a deprecated sampling parameter to a newest Claude model, asserts exact prose equality against non-deterministic output, and ignores mid-generation context truncation.',
    hints: [
      'Open `src/classifier_test.py` and remove `temperature=0.2` from the API call.',
      'Replace `assert text == "Your refund of $42.00 is approved."` with a property check such as `"42.00" in text` or `json.loads(text)["amount"] == 42.0`.',
      'In `handle_response(resp)`, check `if resp.stop_reason == "model_context_window_exceeded":` and trigger history summarization/trimming.',
    ],
    initialMode: 'default',
    initialModel: 'claude-sonnet-4-6',
    initialEffort: 'off',
    cwd: '/workspace/m1-foundations',
    files: [
      {
        path: 'src/classifier_test.py',
        language: 'python',
        content: `import json
from anthropic import Anthropic

client = Anthropic()

def classify_ticket(ticket_text: str):
    # BUG 1: Newest Claude models reject non-default sampling params with HTTP 400
    response = client.messages.create(
        model="claude-sonnet-4-6",
        max_tokens=256,
        temperature=0.2,
        messages=[{"role": "user", "content": f"Extract refund amount as JSON: {ticket_text}"}],
    )
    return handle_response(response)

def handle_response(resp):
    # BUG 3: Does not check for mid-generation context ceiling truncation
    return resp.content[0].text

def test_refund_classifier():
    output = classify_ticket("Please refund $42.00 for duplicate invoice.")
    # BUG 2: Brittle exact-string test fails under sampling non-determinism
    assert output == "Your refund of $42.00 is approved."
`,
      },
      {
        path: 'CLAUDE.md',
        language: 'markdown',
        content: `# M1 Foundations Lab
- Budget in tokens, not words.
- Assert on structural properties, never exact non-deterministic prose.
`,
      },
    ],
    suggestedPrompts: [
      { id: 'ctx', label: '/context', prompt: '/context', description: 'Inspect live token counts and context ceiling' },
      { id: 'run', label: 'Run classifier test', prompt: 'Run the classifier test suite and show API wire events', description: 'Simulate running classifier_test.py' },
      { id: 'verify', label: '/verify', prompt: '/verify', description: 'Verify all 3 fixes' },
    ],
    simulatePrompt: (prompt, state) => {
      const code = state.files['src/classifier_test.py'] ?? '';
      const hasTemp = /temperature\s*=/.test(code);
      const hasExactAssert = code.includes('== "Your refund of $42.00 is approved."');
      const hasCeiling = code.includes('model_context_window_exceeded');
      return {
        assistantSummary: hasTemp
          ? 'API returned HTTP 400 Bad Request: non-default sampling parameter `temperature` is rejected by this model generation. Remove `temperature` and steer behavior via prompting.'
          : hasExactAssert
            ? 'Run 1 returned: {"amount": 42.0, "status": "approved"}. Exact-string assertion failed because wording varies under sampling! Assert structural properties instead.'
            : hasCeiling
              ? 'All simulated test runs passed cleanly! Token budget check and context-ceiling handler are in place. Run `/verify` to complete the lab.'
              : 'Test passed on short input, but a long multi-turn input hit the ceiling mid-generation. Add a check for `model_context_window_exceeded` in `handle_response`.',
        wireEvents: [
          {
            id: `w-${Date.now()}`,
            direction: 'response',
            eventType: hasTemp ? 'HTTP 400 invalid_request_error' : 'HTTP 200 messages.create',
            summary: hasTemp
              ? 'Rejected non-default temperature parameter'
              : `Returned non-deterministic JSON payload (stop_reason=${hasCeiling ? 'end_turn' : 'model_context_window_exceeded'})`,
            payload: JSON.stringify(
              hasTemp
                ? { type: 'error', error: { type: 'invalid_request_error', message: 'temperature is not supported on this model' } }
                : { id: 'msg_01m1', stop_reason: 'end_turn', usage: { input_tokens: 142, output_tokens: 28 } },
              null,
              2
            ),
            status: hasTemp ? 'error' : 'ok',
          },
        ],
      };
    },
    verify: (files, runtime) => {
      const code = files['src/classifier_test.py'] ?? '';
      const noTemp = !/^\s*temperature\s*=/m.test(code) && !/,\s*temperature\s*=/.test(code);
      const noExact = !code.includes('== "Your refund of $42.00 is approved."');
      const handlesCeiling = code.includes('model_context_window_exceeded');
      const ranCtx = runtime.commandsRun.some((c) => c.trim().startsWith('/context'));
      return [
        {
          id: 'no-temp',
          label: 'Removed deprecated temperature parameter',
          passed: noTemp,
          detail: noTemp ? 'Sampling parameter cleanly removed.' : 'Remove `temperature=0.2` from `client.messages.create(...)`.',
        },
        {
          id: 'prop-assert',
          label: 'Replaced exact-string assertion with property assertion',
          passed: noExact && /assert\s+/.test(code),
          detail: noExact ? 'Property assertion in place.' : 'Replace the exact-text equality assert in `test_refund_classifier()`.',
        },
        {
          id: 'ctx-ceiling',
          label: 'Handled model_context_window_exceeded stop_reason',
          passed: handlesCeiling,
          detail: handlesCeiling
            ? 'Context ceiling stop_reason explicitly handled.'
            : 'Check `resp.stop_reason == "model_context_window_exceeded"` in `handle_response()`.',
        },
        {
          id: 'ran-context',
          label: 'Inspected token budget with /context',
          passed: ranCtx,
          detail: ranCtx ? 'Token breakdown inspected via /context.' : 'Run `/context` in the terminal.',
        },
      ];
    },
  },
  {
    id: 'lab-02',
    code: 'L02',
    moduleId: 'm1',
    screenId: 'm1-s05',
    title: 'Request Shape & Batch Transport Router',
    subtitle: 'Map real-time interactive, concurrent backend, and 50k overnight workloads to Sync, SSE Stream, AsyncAnthropic, and Message Batches API.',
    difficulty: 'Beginner',
    estimatedMin: 8,
    objectives: [
      'Edit `config/routing.json` to assign the optimal Claude request shape for each of the 4 workloads.',
      'Ensure the 50,000-document overnight job uses `"batches"` (never a synchronous loop).',
      'Ensure the live customer chat uses `"streaming"` (SSE) and high-concurrency API uses `"async"`.',
    ],
    brief:
      'Every workload in `config/routing.json` is currently hardcoded to `"sync"`, causing blank-screen delays in live chat, blocked worker threads under traffic spikes, and excessive cost on the 50,000-document nightly pipeline.',
    hints: [
      'Live chat where a human watches long responses -> `"streaming"`.',
      '50 concurrent real-time webhook calls in Python -> `"async"` (`AsyncAnthropic`).',
      '50,000 offline overnight documents -> `"batches"` (Message Batches API).',
      'Single short backend webhook classification -> `"sync"`.',
    ],
    initialMode: 'acceptEdits',
    initialModel: 'claude-sonnet-4-6',
    initialEffort: 'off',
    cwd: '/workspace/m1-transport',
    files: [
      {
        path: 'config/routing.json',
        language: 'json',
        content: `{
  "workloads": {
    "live_support_chat": "sync",
    "concurrent_realtime_webhooks_python": "sync",
    "nightly_50k_document_eval": "sync",
    "single_short_background_label": "sync"
  }
}
`,
      },
    ],
    suggestedPrompts: [
      { id: 'sim', label: 'Simulate workload traffic', prompt: 'Simulate all 4 workloads under current routing.json', description: 'Check latency, rate limits & cost' },
      { id: 'verify', label: '/verify', prompt: '/verify', description: 'Verify routing configuration' },
    ],
    simulatePrompt: (_prompt, state) => {
      try {
        const cfg = JSON.parse(state.files['config/routing.json'] ?? '{}').workloads ?? {};
        const issues: string[] = [];
        if (cfg.live_support_chat !== 'streaming') issues.push('- live_support_chat: users wait 11s on blank screen without SSE "streaming".');
        if (cfg.concurrent_realtime_webhooks_python !== 'async') issues.push('- concurrent_realtime_webhooks_python: blocking threads; use "async" (AsyncAnthropic).');
        if (cfg.nightly_50k_document_eval !== 'batches') issues.push('- nightly_50k_document_eval: hitting 429 rate limits & paying full real-time rates; use "batches".');
        return {
          assistantSummary:
            issues.length === 0
              ? 'All 4 workloads meet latency, concurrency, and cost targets! Run `/verify` to mark L02 passed.'
              : `Telemetry warnings detected:\n${issues.join('\n')}`,
        };
      } catch {
        return { assistantSummary: 'Invalid JSON in config/routing.json — fix syntax first.' };
      }
    },
    verify: (files) => {
      let w: Record<string, string> = {};
      try {
        w = JSON.parse(files['config/routing.json'] ?? '{}').workloads ?? {};
      } catch {
        return [{ id: 'json', label: 'Valid JSON in config/routing.json', passed: false, detail: 'Syntax error in routing.json.' }];
      }
      return [
        {
          id: 'stream',
          label: 'Live chat uses SSE streaming',
          passed: w.live_support_chat === 'streaming',
          detail: w.live_support_chat === 'streaming' ? 'SSE streaming removes blank-screen wait.' : 'Set `live_support_chat` to `"streaming"`.',
        },
        {
          id: 'async',
          label: 'Concurrent real-time webhooks use async client',
          passed: w.concurrent_realtime_webhooks_python === 'async',
          detail: w.concurrent_realtime_webhooks_python === 'async' ? 'Non-blocking AsyncAnthropic enabled.' : 'Set `concurrent_realtime_webhooks_python` to `"async"`.',
        },
        {
          id: 'batch',
          label: '50k overnight pipeline uses Message Batches API',
          passed: w.nightly_50k_document_eval === 'batches',
          detail: w.nightly_50k_document_eval === 'batches' ? 'Discounted offline batch polling selected.' : 'Set `nightly_50k_document_eval` to `"batches"`.',
        },
        {
          id: 'sync',
          label: 'Single short background label stays sync',
          passed: w.single_short_background_label === 'sync',
          detail: w.single_short_background_label === 'sync' ? 'Simple sync call avoids unnecessary streaming complexity.' : 'Keep `single_short_background_label` as `"sync"`.',
        },
      ];
    },
  },
];
