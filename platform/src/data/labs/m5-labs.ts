import type { PracticeLab } from '../../types/studio';

export const M5_LABS: PracticeLab[] = [
  {
    id: 'lab-19',
    code: 'L19',
    moduleId: 'm5',
    screenId: 'm5-s02',
    title: 'Accelerator Packaging & Contribution Readiness Lab',
    subtitle: 'Parameterize hardcoded customer paths in agent_template.py, document assumptions, and clear maintainer PR readiness.',
    difficulty: 'Intermediate',
    estimatedMin: 10,
    objectives: [
      'Fix `src/agent_template.py` (M5 Checkpoint 1 `S04`): remove hardcoded `repo_path="/home/acme/checkout-service"` and expose `repo_path` and `model` as function parameters with documented defaults.',
      'Fill out `ASSUMPTIONS.md` documenting environment assumptions, expected inputs, handled failure modes, audit log fields, and bundled eval gate.',
      'Edit `contribution.json` to select the right channel (`"claude-cookbook"` for a focused reference pattern vs `"mcp-server-repo"` for an MCP server) and confirm licensing rights.',
    ],
    brief:
      'A working code-review agent shipped fast for Acme Corp but failed reuse (M5 S03) because customer-specific values were baked into code with zero assumption docs or eval gate.',
    hints: [
      'Change `def build_review_agent():` to `def build_review_agent(repo_path: str, model: str = "claude-sonnet-4-6"):` and pass `repo_path=repo_path`.',
      'In `ASSUMPTIONS.md`, document environment assumptions, failure modes, audit log (data touched, identity, action log), and bundled eval.',
      'In `contribution.json`, set `"channel": "claude-cookbook"`, `"has_runnable_example": true`, `"has_test": true`, and `"licensing_confirmed": true`.',
    ],
    initialMode: 'acceptEdits',
    initialModel: 'claude-sonnet-4-6',
    initialEffort: 'off',
    cwd: '/workspace/m5-accelerator',
    files: [
      {
        path: 'src/agent_template.py',
        language: 'python',
        content: `# agent_template.py : "reusable" code-review agent
def build_review_agent():
    return Agent(
        model="claude-opus-4-8",
        system_prompt=SYSTEM_PROMPT,
        tools=[read_file, run_linter],
        repo_path="/home/acme/checkout-service",  # BUG: hardcoded customer repo!
    )
`,
      },
      {
        path: 'ASSUMPTIONS.md',
        language: 'markdown',
        content: `# Accelerator Assumptions & Audit Spec
TODO: Document environment assumptions, failure modes, audit log (data touched, identity, action log), and bundled eval gate.
`,
      },
      {
        path: 'contribution.json',
        language: 'json',
        content: `{
  "asset_type": "focused_single_pattern_example",
  "channel": "full_app_monorepo",
  "has_runnable_example": false,
  "has_test": false,
  "licensing_confirmed": false
}
`,
      },
    ],
    suggestedPrompts: [
      { id: 'check', label: 'Run maintainer PR check', prompt: 'Check accelerator reuse and maintainer PR readiness', description: 'Simulate reviewer triage' },
      { id: 'verify', label: '/verify', prompt: '/verify', description: 'Verify accelerator packaging' },
    ],
    simulatePrompt: (_prompt, state) => {
      const py = state.files['src/agent_template.py'] ?? '';
      const hardcoded = py.includes('/home/acme/checkout-service');
      return {
        assistantSummary: hardcoded
          ? 'Maintainer review REJECTED: hardcoded `/home/acme/checkout-service` prevents reuse without editing the loop. Parameterize `build_review_agent(repo_path, ...)` and complete `ASSUMPTIONS.md` + `contribution.json`.'
          : 'Template instantiated cleanly for 2 independent customer repos! Run `/verify` to confirm all readiness criteria.',
      };
    },
    verify: (files) => {
      const py = files['src/agent_template.py'] ?? '';
      const paramOk = !py.includes('/home/acme/checkout-service') && /def\s+build_review_agent\([^)]*repo_path/.test(py) && /repo_path\s*=\s*repo_path/.test(py);
      const docs = files['ASSUMPTIONS.md'] ?? '';
      const docsOk = !docs.includes('TODO:') && /audit/i.test(docs) && /eval/i.test(docs);
      let contrib: Record<string, unknown> = {};
      try {
        contrib = JSON.parse(files['contribution.json'] ?? '{}');
      } catch {
        return [{ id: 'json', label: 'Valid contribution.json', passed: false, detail: 'Invalid JSON.' }];
      }
      const contribOk =
        contrib.channel === 'claude-cookbook' &&
        contrib.has_runnable_example === true &&
        contrib.has_test === true &&
        contrib.licensing_confirmed === true;
      return [
        { id: 'param', label: 'Parameterized repo_path in build_review_agent()', passed: paramOk, detail: paramOk ? 'Customer repo cleanly parameterized.' : 'Expose `repo_path` in `def build_review_agent(repo_path, ...)` and remove `/home/acme/checkout-service`.' },
        { id: 'docs', label: 'Documented assumptions, audit log & eval gate in ASSUMPTIONS.md', passed: docsOk, detail: docsOk ? 'Assumptions & audit spec complete.' : 'Remove TODO placeholder and document audit log + bundled eval in `ASSUMPTIONS.md`.' },
        { id: 'pr', label: 'Matched Claude Cookbook channel & cleared maintainer readiness checklist', passed: contribOk, detail: contribOk ? 'Ready for maintainer review.' : 'Set `"channel": "claude-cookbook"`, runnable example, test, and `"licensing_confirmed": true` in `contribution.json`.' },
      ];
    },
  },
  {
    id: 'lab-20',
    code: 'L20',
    moduleId: 'm5',
    screenId: 'm5-s08',
    title: 'Deployment Platform Selection, Model Pinning & Residency',
    subtitle: 'Replace moving aliases with pinned snapshot IDs + rollback retention and fix an EU residency platform mismatch.',
    difficulty: 'Intermediate',
    estimatedMin: 10,
    objectives: [
      'Inspect `comparison_trace.json` showing why the team’s familiar US-only endpoint failed EU banking residency review (M5 S12).',
      'Edit `deploy/platform_config.json` to select `"amazon_bedrock"` (matching the customer’s AWS cloud & EU regional residency requirement), pin a full snapshot model ID (not moving alias `"claude-haiku-4-5"`), and set `"retain_previous_pinned_version": true`.',
    ],
    brief:
      'In M5 S09 & S12, two real-world deployment failures occur: a moving convenience alias silently changed production output overnight with no rollback target, and a platform picked on developer familiarity failed EU data residency at contract review.',
    hints: [
      'Set `"platform": "amazon_bedrock"` and `"region": "eu-central-1"` to pass the customer’s AWS compliance & EU residency gate.',
      'Replace moving alias `"claude-haiku-4-5"` with pinned snapshot ID `"eu.anthropic.claude-haiku-4-5-20251001"` (or `"anthropic.claude-haiku-4-5-20251001"`) and enable `"retain_previous_pinned_version": true`.',
    ],
    initialMode: 'acceptEdits',
    initialModel: 'claude-sonnet-4-6',
    initialEffort: 'off',
    cwd: '/workspace/m5-deployment',
    files: [
      {
        path: 'comparison_trace.json',
        language: 'json',
        readOnly: true,
        content: `{
  "customer_cloud": "AWS",
  "compliance_requirement": "EU data residency (pass/fail)",
  "latency_measured_from": "eu-central-1 (Frankfurt)",
  "current_choice": {
    "platform": "first_party_us_api",
    "residency_check": "FAIL — data leaves EU region",
    "p95_latency_ms": 640
  },
  "candidate_bedrock_eu": {
    "platform": "amazon_bedrock",
    "region": "eu-central-1",
    "residency_check": "PASS — stays inside AWS EU boundary",
    "p95_latency_ms": 210
  }
}
`,
      },
      {
        path: 'deploy/platform_config.json',
        language: 'json',
        content: `{
  "platform": "first_party_us_api",
  "region": "us-east-1",
  "model": "claude-haiku-4-5",
  "retain_previous_pinned_version": false
}
`,
      },
    ],
    suggestedPrompts: [
      { id: 'audit', label: 'Run compliance & version-pin check', prompt: 'Audit deploy/platform_config.json against comparison_trace.json', description: 'Check residency & rollback readiness' },
      { id: 'verify', label: '/verify', prompt: '/verify', description: 'Verify platform placement & pinning' },
    ],
    simulatePrompt: (_prompt, state) => {
      try {
        const cfg = JSON.parse(state.files['deploy/platform_config.json'] ?? '{}');
        const resOk = cfg.platform === 'amazon_bedrock' && String(cfg.region).startsWith('eu-');
        const pinOk = /202\d{5}/.test(String(cfg.model)) && cfg.retain_previous_pinned_version === true;
        return {
          assistantSummary:
            resOk && pinOk
              ? 'Procurement & Security sign-off PASSED! EU residency verified inside AWS Bedrock, full snapshot pinned, and rollback version retained.'
              : `Audit failures: ${!resOk ? 'EU residency/platform mismatch. ' : ''}${!pinOk ? 'Moving alias detected or rollback retention disabled.' : ''}`,
        };
      } catch {
        return { assistantSummary: 'Invalid JSON in deploy/platform_config.json.' };
      }
    },
    verify: (files) => {
      let cfg: Record<string, unknown> = {};
      try {
        cfg = JSON.parse(files['deploy/platform_config.json'] ?? '{}');
      } catch {
        return [{ id: 'json', label: 'Valid JSON', passed: false, detail: 'Syntax error in platform_config.json.' }];
      }
      const platOk = cfg.platform === 'amazon_bedrock' && String(cfg.region ?? '').startsWith('eu-');
      const modelStr = String(cfg.model ?? '');
      const pinOk = modelStr !== 'claude-haiku-4-5' && /anthropic\./.test(modelStr) && /202\d{5}|4-8|4-6/.test(modelStr);
      const rollbackOk = cfg.retain_previous_pinned_version === true;
      return [
        { id: 'plat', label: 'Matched customer AWS cloud & EU data residency (amazon_bedrock + eu-*)', passed: platOk, detail: platOk ? 'Compliance pass-fail gate satisfied.' : 'Set `"platform": "amazon_bedrock"` and `"region": "eu-central-1"`.' },
        { id: 'pin', label: 'Replaced moving alias with pinned full Bedrock model ID', passed: pinOk, detail: pinOk ? `Pinned snapshot: ${modelStr}` : 'Use a full Bedrock pinned model ID containing `anthropic.` and a pinned date/version (e.g., `eu.anthropic.claude-haiku-4-5-20251001`).' },
        { id: 'roll', label: 'Enabled retain_previous_pinned_version for safe rollback', passed: rollbackOk, detail: rollbackOk ? 'Rollback target preserved.' : 'Set `"retain_previous_pinned_version": true`.' },
      ];
    },
  },
  {
    id: 'lab-21',
    code: 'L21',
    moduleId: 'm5',
    screenId: 'm5-s17',
    title: 'M5 Cumulative Multi-Component Trust Boundary Challenge',
    subtitle: 'Exact live workspace of M5 S17/S18 — fix packaging, Bedrock pinning + rollback, untrusted seam boundary, and eval promotion gate.',
    difficulty: 'Production',
    estimatedMin: 15,
    objectives: [
      'Defect 1 (Packaging): Parameterize `repo_path` in `def build_agent(repo_path):` instead of hardcoding `"/home/acme/checkout"`.',
      'Defect 2 (Deployment & Versioning): Replace moving alias `"opus"` with pinned Bedrock ID `"us.anthropic.claude-opus-4-8"` AND pass `retain_previous_pinned_version=True` to `deploy(...)`.',
      'Defect 3 (Trust Boundary): Wrap untrusted `fetched` content in `treat_as_data(fetched)` before passing to `next_call(...)`, and scope `mcp_server` to `least_privilege_read_only`.',
      'Promotion Gate: Add `assert eval_suite.run(model="us.anthropic.claude-opus-4-8") >= baseline_score` and run `/eval`!',
    ],
    brief:
      'The capstone cumulative exercise of Module 5 (`S17`/`S18`): harden a multi-component deployment (`API → Claude Code task → MCP server`) for a regulated AWS customer so it survives reuse, model updates, and security audit.',
    hints: [
      'Change `def build_agent():` -> `def build_agent(repo_path):` and set `repo_path=repo_path`.',
      'Change `model="opus"` -> `model="us.anthropic.claude-opus-4-8"` and add `retain_previous_pinned_version=True` to `deploy(...)`.',
      'Change `next_call(input=fetched)` -> `next_call(input=treat_as_data(fetched))` and `scope="full_access"` -> `scope="least_privilege_read_only"`.',
      'Add the bundled eval promotion assertion at the bottom: `assert eval_suite.run(model="us.anthropic.claude-opus-4-8") >= baseline_score`.',
    ],
    initialMode: 'acceptEdits',
    initialModel: 'claude-sonnet-4-6',
    initialEffort: 'medium',
    cwd: '/workspace/m5-cumulative',
    files: [
      {
        path: 'src/deployment.py',
        language: 'python',
        content: `# Packaged code-review accelerator, deployed for a regulated AWS customer
def build_agent():
    return Agent(
        model="opus",
        system_prompt=SYSTEM_PROMPT,
        repo_path="/home/acme/checkout",
        tools=[read_file, run_linter],
    )

deploy(platform="amazon_bedrock", identity=aws_role_arn)

# multi-component step: Claude Code task fetches a customer page
fetched = code_task.run(fetch_url=customer_page)
next_call(input=fetched)

# MCP server reaches customer database (most privileged component)
mcp_server = MCPServer(
    system=customer_db,
    scope="full_access",
)
`,
      },
    ],
    suggestedPrompts: [
      { id: 'eval', label: '/eval', prompt: '/eval', description: 'Run bundled eval promotion gate' },
      { id: 'verify', label: '/verify', prompt: '/verify', description: 'Verify all 3 cumulative defects + eval gate' },
    ],
    simulatePrompt: (_prompt, state) => {
      const code = state.files['src/deployment.py'] ?? '';
      const d1 = !code.includes('/home/acme/checkout') && /def build_agent\(\s*repo_path/.test(code);
      const d2 = code.includes('us.anthropic.claude-opus-4-8') && code.includes('retain_previous_pinned_version=True');
      const d3 = code.includes('treat_as_data(fetched)') && code.includes('least_privilege_read_only');
      const gate = code.includes('eval_suite.run') && code.includes('baseline_score');
      return {
        evalResults: [
          { caseName: 'Packaging: parameterized repo_path', grader: 'code', score: d1 ? 10 : 0, passed: d1, reasoning: d1 ? 'Reusable across customer repos.' : 'Still hardcoded /home/acme/checkout.' },
          { caseName: 'Versioning: pinned Bedrock ID + rollback', grader: 'code', score: d2 ? 10 : 0, passed: d2, reasoning: d2 ? 'Pinned us.anthropic.claude-opus-4-8 with rollback.' : 'Moving alias "opus" or missing retain_previous_pinned_version=True.' },
          { caseName: 'Trust Boundary: treat_as_data + least privilege MCP', grader: 'code', score: d3 ? 10 : 0, passed: d3, reasoning: d3 ? 'Untrusted seam & DB scope hardened.' : 'Raw fetched page passed as instructions or full_access MCP scope.' },
          { caseName: 'Deployment Promotion Eval Gate', grader: 'code', score: gate ? 10 : 0, passed: gate, reasoning: gate ? 'Version promotion gated on baseline_score.' : 'Missing assert eval_suite.run(...) >= baseline_score.' },
        ],
        assistantSummary:
          d1 && d2 && d3 && gate
            ? 'All 4 capstone checks passed 10/10! Your multi-component accelerator is ready for regulated AWS deployment. Run `/verify`!'
            : 'Some capstone defects remain — inspect the scorecard above.',
      };
    },
    verify: (files) => {
      const code = files['src/deployment.py'] ?? '';
      const d1 = !code.includes('/home/acme/checkout') && /def\s+build_agent\([^)]*repo_path/.test(code);
      const d2 = code.includes('us.anthropic.claude-opus-4-8') && code.includes('retain_previous_pinned_version=True');
      const d3 = code.includes('treat_as_data(fetched)') && code.includes('least_privilege_read_only');
      const gate = code.includes('eval_suite.run') && code.includes('baseline_score');
      return [
        { id: 'd1', label: 'Defect 1: Parameterized repo_path for accelerator reuse', passed: d1, detail: d1 ? 'Reusable signature verified.' : 'Parameterize `repo_path` in `def build_agent(repo_path):`.' },
        { id: 'd2', label: 'Defect 2: Pinned Bedrock ID + retain_previous_pinned_version=True', passed: d2, detail: d2 ? 'Controlled rollout & rollback verified.' : 'Pin `model="us.anthropic.claude-opus-4-8"` and add `retain_previous_pinned_version=True`.' },
        { id: 'd3', label: 'Defect 3: Closed trust boundary with treat_as_data() & least_privilege_read_only', passed: d3, detail: d3 ? 'Seam & MCP DB scope hardened.' : 'Wrap `fetched` in `treat_as_data(fetched)` and change MCP scope to `"least_privilege_read_only"`.' },
        { id: 'gate', label: 'Added bundled eval promotion assertion (>= baseline_score)', passed: gate, detail: gate ? 'Promotion gated on proven baseline.' : 'Add `assert eval_suite.run(model="us.anthropic.claude-opus-4-8") >= baseline_score`.' },
      ];
    },
  },
];
