import type { QuizQuestion } from '../../types/quiz';

export const M5_QUIZZES: QuizQuestion[] = [
  // =========================================================================
  // CLUSTER 1: PACKAGING FOR REUSE (m5-s02, m5-s03, m5-s04 | lab-19)
  // =========================================================================
  {
    id: 'm5-native-cp1',
    moduleId: 'm5',
    screenId: 'm5-s04',
    topicCluster: 'Packaging for Reuse',
    isNativeCourseItem: true,
    difficulty: 'applied',
    format: 'fill-blank-code',
    prompt:
      'Checkpoint 1: The code-review agent template below has one packaging defect—a customer-specific value is hardcoded where a parameter belongs. Select the corrected function signature and the parameterized argument line that replace the defect.',
    codeSnippet: {
      language: 'python',
      filename: 'agent_template.py',
      code: `# agent_template.py : "reusable" code-review agent
# Original broken line: def build_review_agent():
<BLANK 1>
    return Agent(
        model="claude-opus-4-8",
        system_prompt=SYSTEM_PROMPT,
        tools=[read_file, run_linter],
        # Original broken line: repo_path="/home/acme/checkout-service",
        <BLANK 2>
    )`,
    },
    codeBlanks: [
      {
        id: 'blank-1',
        label: 'BLANK 1 — Corrected function signature',
        options: [
          'def build_review_agent():',
          'def build_review_agent(repo_path):',
          'def build_review_agent(repo_path="/home/acme/checkout-service"):',
          'def build_review_agent(acme_checkout_only=True):',
        ],
        correctOption: 'def build_review_agent(repo_path):',
        rationale:
          'Exposing repo_path as a clean parameter lets the next engagement configure the template instead of editing the agent loop.',
      },
      {
        id: 'blank-2',
        label: 'BLANK 2 — Parameterized argument line',
        options: [
          'repo_path="/home/acme/checkout-service",',
          'repo_path="/home/default-customer/service",',
          'repo_path=repo_path,',
          'repo_path=SYSTEM_PROMPT,',
        ],
        correctOption: 'repo_path=repo_path,',
        rationale:
          'Passing the parameter through to Agent(repo_path=repo_path) removes the hardcoded Acme customer path while keeping the reusable loop untouched.',
      },
    ],
    explanation:
      'Packaging an accelerator means separating engagement-specific values (customer repo paths, credentials by reference, prompts, scopes, and thresholds) into explicit parameters so future teams configure the asset rather than editing its core logic.',
    relatedLabId: 'lab-19',
  },
  {
    id: 'm5-s02-q1',
    moduleId: 'm5',
    screenId: 'm5-s02',
    topicCluster: 'Packaging for Reuse',
    difficulty: 'foundational',
    format: 'match-pairs',
    prompt:
      'Most reusable work falls into one of three accelerator asset types, each packaged differently. Match each asset type to what it bundles and what correct packaging requires.',
    matchTargets: ['Agent Template', 'MCP Server Package', 'Eval Suite'],
    matchPairs: [
      {
        prompt:
          'Bundles the system prompt, tool schemas, and loop structure; pulls domain-specific values into configuration with documented defaults so new teams configure rather than edit the loop.',
        correctTarget: 'Agent Template',
        rationale:
          'An Agent Template preserves the working agent loop while externalizing per-customer prompts, paths, scopes, credential references, and thresholds.',
      },
      {
        prompt:
          'Bundles exposed tools and their inputs; documents each tool input and lets the installing team set the scope so it installs into a new environment without code edits.',
        correctTarget: 'MCP Server Package',
        rationale:
          'An MCP Server Package parameterizes scopes, credential references, and per-customer paths so installing teams enforce their own security boundaries.',
      },
      {
        prompt:
          'Bundles the graded test set and judge rubric together so a new team can verify the asset still works in their context—and also serves as the deployment gate against a pinned baseline score.',
        correctTarget: 'Eval Suite',
        rationale:
          'Shipping dataset and rubric together proves portability in a new customer context and gates future model version promotions.',
      },
    ],
    explanation:
      'Reaching for the wrong asset shape makes a build look reusable while remaining hard to apply; choose between Agent Template, MCP Server Package, and Eval Suite based on the reusable unit.',
    relatedLabId: 'lab-19',
  },
  {
    id: 'm5-s02-q2',
    moduleId: 'm5',
    screenId: 'm5-s02',
    topicCluster: 'Packaging for Reuse',
    difficulty: 'applied',
    format: 'single-choice',
    prompt:
      'Your team completed a working compliance-review agent as five standalone Python scripts that run cleanly end to end. A lead suggests dropping the five scripts directly into the shared accelerator repo. Why is shipping loose scripts considered the most common packaging anti-pattern?',
    options: [
      {
        id: 'A',
        text: 'Loose Python scripts cannot share structured JSON tool schemas across calls without a compiled package manifest.',
        rationale:
          'Scripts can invoke the API and use tool schemas cleanly—the failure is reusability and configuration, not runtime execution.',
      },
      {
        id: 'B',
        text: 'Shared internal repositories reject multi-file directories unless every dependency is statically bundled into one executable.',
        rationale:
          'Accelerators do not need to be single binaries; they need clean separation between reusable core logic and documented configuration parameters.',
      },
      {
        id: 'C',
        text: 'Customer-specific values remain buried across different files, so the next team copies and diverges the scripts instead of configuring a single asset.',
        rationale:
          'Because loose scripts run successfully, they create an illusion of reuse while forcing every future engagement to hunt through files, copy them, and maintain diverging forks.',
      },
      {
        id: 'D',
        text: 'Loose scripts automatically inherit the original customer’s open-source licensing restrictions even after code cleanup.',
        rationale:
          'Licensing constraints come from engagement contracts and attribution rules, not whether code is organized as scripts or a template.',
      },
    ],
    correctOptionIds: ['C'],
    explanation:
      'A working build is not automatically a reusable accelerator. Pulling customer-specific values into a single configuration surface with documented defaults prevents copy-and-diverge drift across engagements.',
    relatedLabId: 'lab-19',
  },
  {
    id: 'm5-s02-q3',
    moduleId: 'm5',
    screenId: 'm5-s02',
    topicCluster: 'Packaging for Reuse',
    difficulty: 'applied',
    format: 'multi-choice',
    prompt:
      'A regulated financial customer loves your accelerator demo, but their security reviewer stalls deployment during review. According to the S02 packaging checklist, which THREE audit details must be bundled as part of the accelerator package so it passes regulated review?',
    options: [
      {
        id: 'A',
        text: 'What data the asset touches.',
        rationale:
          'Reviewers must know every data class and source crossing the asset before approving deployment.',
      },
      {
        id: 'B',
        text: 'The developer laptop latency benchmark recorded during prototype testing.',
        rationale:
          'Laptop measurements are unreliable for regional deployment decisions and are not part of the package audit bundle.',
      },
      {
        id: 'C',
        text: 'What identity the asset acts under.',
        rationale:
          'Every regulated review verifies the IAM role, service account, or identity scope executing actions on the customer’s behalf.',
      },
      {
        id: 'D',
        text: 'The working API key used during the customer demo so reviewers can replay calls.',
        rationale:
          'Credentials must always be passed by reference, never hardcoded or bundled into an accelerator package.',
      },
      {
        id: 'E',
        text: 'What audit log of actions the asset leaves behind.',
        rationale:
          'Treating the audit log as part of the package ensures every tool call and action is traceable under audit.',
      },
    ],
    correctOptionIds: ['A', 'C', 'E'],
    explanation:
      'An accelerator without documented data touched, acting identity, and audit logging passes a demo and stalls at the first regulated security review. Treat the audit log as a first-class component of the package.',
    relatedLabId: 'lab-19',
  },
  {
    id: 'm5-s02-q4',
    moduleId: 'm5',
    screenId: 'm5-s02',
    topicCluster: 'Packaging for Reuse',
    difficulty: 'production-edge',
    format: 'single-choice',
    prompt:
      'You are scoping two builds this quarter: (1) a bespoke data-migration script for a legacy schema no other client uses, and (2) a policy-checked ticket-drafting agent expected on four upcoming engagements. How should you apply accelerator packaging discipline?',
    options: [
      {
        id: 'A',
        text: 'Ship the one-off migration script without packaging overhead, and package the ticket-drafting agent while the build is still fresh.',
        rationale:
          'Packaging adds real time to the first build, so skip it for true one-offs—but for reusable work, package immediately while the builder still knows which values are customer-specific versus load-bearing.',
      },
      {
        id: 'B',
        text: 'Package both into full parameterized accelerators with eval suites and assumption docs so team standards remain uniform.',
        rationale:
          'S02 explicitly warns that for a one-off a customer will never reuse, packaging overhead is not worth it: ship the build and move on.',
      },
      {
        id: 'C',
        text: 'Defer packaging the ticket-drafting agent until the fourth engagement so you have more client variations before parameterizing.',
        rationale:
          'Waiting months makes reconstructing why values were hardcoded far more expensive—especially after the original author moves on—and forces engagements two and three to rebuild.',
      },
      {
        id: 'D',
        text: 'Parameterize the ticket-drafting agent immediately, but omit assumption docs because engineers can infer environment expectations directly from reading the source.',
        rationale:
          'Code describes behavior, not environment assumptions, expected inputs, handled failure modes, or the eval defining working; without documentation, teams treat the asset as a black box and rebuild it.',
      },
    ],
    correctOptionIds: ['A'],
    explanation:
      'Balance packaging overhead pragmatically: skip it for true one-offs, but when reuse is expected, package immediately while the build is fresh and document assumptions that cannot be inferred from source code alone.',
    relatedLabId: 'lab-19',
  },
  {
    id: 'm5-s03-q1',
    moduleId: 'm5',
    screenId: 'm5-s03',
    topicCluster: 'Packaging for Reuse',
    difficulty: 'production-edge',
    format: 'single-choice',
    prompt:
      'In the S03 Watch Out postmortem ("The template that shipped fast and could not be reused"), a working template was dropped into the shared repo under deadline pressure, yet a second team months later had to rewrite it from scratch. Which trio of missing elements caused the reuse failure?',
    options: [
      {
        id: 'A',
        text: 'No CI/CD deployment pipeline, no container image manifest, and no SSE streaming client.',
        rationale:
          'Runtime delivery mechanics were not the failure—the template ran fine, but could not be configured, understood, or verified in a new customer context.',
      },
      {
        id: 'B',
        text: 'No multi-model routing fallback, no vector index schema, and no extended thinking budget.',
        rationale:
          'The failure was a packaging discipline gap, not missing model capabilities or retrieval architecture.',
      },
      {
        id: 'C',
        text: 'No open-source license header, no Cookbook PR link, and no regional Bedrock IAM role.',
        rationale:
          'Those belong to external IP contribution and cloud deployment rather than internal accelerator template packaging.',
      },
      {
        id: 'D',
        text: 'No parameters for customer-specific values, no documentation naming assumptions and customer-specific vs. load-bearing values, and no bundled eval to confirm edits still worked.',
        rationale:
          'S03 highlights these exact three warning signs: hardcoded values baked into the loop, zero documentation distinguishing customer-specific from load-bearing values, and no bundled eval to validate changes in the new context.',
      },
    ],
    correctOptionIds: ['D'],
    explanation:
      'A template that runs and a template packaged for reuse are two different finishing states. A working demo does not announce that it cannot be reused until the next team pays the full rebuild cost.',
    relatedLabId: 'lab-19',
  },

  // =========================================================================
  // CLUSTER 2: CONTRIBUTING BACK (m5-s05, m5-s06, m5-s07 | lab-19)
  // =========================================================================
  {
    id: 'm5-native-cp2a',
    moduleId: 'm5',
    screenId: 'm5-s07',
    topicCluster: 'Contributing Back',
    isNativeCourseItem: true,
    difficulty: 'applied',
    format: 'match-pairs',
    prompt:
      'Checkpoint 2 (Match 1 of 2): Match each contribution case to the exact channel built to receive it.',
    matchTargets: [
      "The tool's own repository",
      'The Cookbook, but only after the reusable pattern is stripped out as a focused example',
      "The Cookbook example's own repository",
    ],
    matchPairs: [
      {
        prompt:
          'Case A: A focused tool that wraps a single API into a clean function. The snippet is the function and nothing else.',
        correctTarget: "The tool's own repository",
        rationale:
          'Open-source MCP servers and standalone tools belong in their own repositories with their own contribution conventions.',
      },
      {
        prompt:
          'Case B: A full customer-service application a developer wants to share whole, including its UI and deployment scripts.',
        correctTarget:
          'The Cookbook, but only after the reusable pattern is stripped out as a focused example',
        rationale:
          'The Claude Cookbook reviews focused, self-contained patterns rather than full multi-component apps with UI and deployment scripts.',
      },
      {
        prompt:
          'Case C: A one-line fix to an existing Cookbook example. The snippet is the corrected line, carried in from a customer engagement.',
        correctTarget: "The Cookbook example's own repository",
        rationale:
          'A targeted fix to an existing Cookbook recipe goes directly to the Cookbook repository where that example lives.',
      },
    ],
    explanation:
      'Matching the contribution to the channel built for its shape is the first prerequisite to getting reviewed; sending a whole application where a focused recipe belongs is a top reason PRs stall.',
    relatedLabId: 'lab-19',
  },
  {
    id: 'm5-native-cp2b',
    moduleId: 'm5',
    screenId: 'm5-s07',
    topicCluster: 'Contributing Back',
    isNativeCourseItem: true,
    difficulty: 'applied',
    format: 'match-pairs',
    prompt:
      'Checkpoint 2 (Match 2 of 2): For the same three cases, match each contribution snippet to the ONE readiness item it is missing.',
    matchTargets: [
      'A test that proves the wrapper behaves',
      'Reduction to a single focused pattern, because a whole application does not fit a review built for one pattern',
      'The rights check, because engagement code can carry a licensing constraint that blocks the merge before any technical review',
    ],
    matchPairs: [
      {
        prompt:
          'Case A: A focused tool that wraps a single API into a clean function. The snippet is the function and nothing else.',
        correctTarget: 'A test that proves the wrapper behaves',
        rationale:
          'Shipping only the function leaves the maintainer with no automated way to verify its behavior without reconstructing a test harness.',
      },
      {
        prompt:
          'Case B: A full customer-service application shared whole, including its UI and deployment scripts.',
        correctTarget:
          'Reduction to a single focused pattern, because a whole application does not fit a review built for one pattern',
        rationale:
          'Stripping out UI and deployment scaffolding down to the reusable conversation-handling pattern makes the contribution reviewable in full.',
      },
      {
        prompt:
          'Case C: A one-line fix to an existing Cookbook example. The snippet is the corrected line, carried in from a customer engagement.',
        correctTarget:
          'The rights check, because engagement code can carry a licensing constraint that blocks the merge before any technical review',
        rationale:
          'Even a one-line fix lifted from a customer engagement must clear IP/licensing rights and attribution before technical review.',
      },
    ],
    explanation:
      'Technical readiness (focused scope, runnable example, test, assumptions) and rights clearance are distinct gates—failing any single one blocks acceptance.',
    relatedLabId: 'lab-19',
  },
  {
    id: 'm5-s05-q1',
    moduleId: 'm5',
    screenId: 'm5-s05',
    topicCluster: 'Contributing Back',
    difficulty: 'foundational',
    format: 'single-choice',
    prompt:
      'Your team built a full internal customer-support web app (React frontend, Terraform deployment scripts, Postgres schemas, and a clever Claude escalation pattern) and opens a PR adding the whole repository to the Claude Cookbook. What is the most likely outcome and why?',
    options: [
      {
        id: 'A',
        text: 'It is merged rapidly because full production applications demonstrate realistic infrastructure alongside prompts.',
        rationale:
          'The Cookbook is specifically built for focused, self-contained single- or multi-pattern reference implementations, not entire applications.',
      },
      {
        id: 'B',
        text: 'It stalls without review because the Claude Cookbook is set up to review focused, self-contained patterns working end to end—not entire multi-component applications.',
        rationale:
          'Sending a full application to a channel built to review one focused pattern is a classic channel mismatch that causes submissions to stall.',
      },
      {
        id: 'C',
        text: 'Maintainers automatically strip out the React UI and Terraform files themselves and merge the escalation pattern.',
        rationale:
          'Maintainers will not reverse-engineer and pare down a sprawling submission; reducing it to a focused pattern is the contributor’s responsibility.',
      },
      {
        id: 'D',
        text: 'GitHub CI automatically migrates the full application into the Amazon Bedrock catalog.',
        rationale:
          'Bedrock is a cloud deployment platform, not an open-source code contribution channel.',
      },
    ],
    correctOptionIds: ['B'],
    explanation:
      'Strip customer specifics and surrounding app scaffolding down to the focused reusable pattern before submitting to the Claude Cookbook; submit standalone MCP servers or tools to their own repositories.',
    relatedLabId: 'lab-19',
  },
  {
    id: 'm5-s05-q2',
    moduleId: 'm5',
    screenId: 'm5-s05',
    topicCluster: 'Contributing Back',
    difficulty: 'applied',
    format: 'multi-choice',
    prompt:
      'Maintainers accept contributions they can verify without reconstructing the author’s intent. Which FOUR elements define technical verification readiness for a contribution?',
    options: [
      {
        id: 'A',
        text: 'Focused code that does one thing so a reviewer can read it in full.',
        rationale:
          'Sprawling contributions force reviewers to reverse-engineer intent before evaluating quality.',
      },
      {
        id: 'B',
        text: 'A runnable example that shows the contribution working end to end.',
        rationale:
          'Reviewers should not have to build a harness themselves just to observe the behavior.',
      },
      {
        id: 'C',
        text: 'A benchmark proving the code uses the most concise or clever language idioms possible.',
        rationale:
          'S05 explicitly states the bar is set by what a maintainer needs to verify, not by how clever the code is.',
      },
      {
        id: 'D',
        text: 'A test that proves the behavior automatically.',
        rationale:
          'An automated test lets a maintainer verify correctness without manually reproducing your reasoning.',
      },
      {
        id: 'E',
        text: 'A short statement naming the environment assumptions.',
        rationale:
          'Explicit assumptions prevent the first environment-specific failure from becoming the maintainer’s debugging burden.',
      },
    ],
    correctOptionIds: ['A', 'B', 'D', 'E'],
    explanation:
      'Packaging an asset well for internal reuse already produces most of what a maintainer needs: clear parameters, documented assumptions, and a runnable proof of behavior.',
    relatedLabId: 'lab-19',
  },
  {
    id: 'm5-s05-q3',
    moduleId: 'm5',
    screenId: 'm5-s05',
    topicCluster: 'Contributing Back',
    difficulty: 'production-edge',
    format: 'single-choice',
    prompt:
      'During a client engagement you write a clean retry-and-schema-repair utility with full unit tests and a runnable example. When you check the client contract, you find an ambiguous IP ownership clause restricting external sharing. What is the right engineering action?',
    options: [
      {
        id: 'A',
        text: 'Open the PR immediately so maintainers can complete technical review while legal resolves ownership in parallel.',
        rationale:
          'Rights and attribution come BEFORE technical review; publishing restricted code creates a legal problem that must be unwound after exposure.',
      },
      {
        id: 'B',
        text: 'Rename variables and strip engagement comments so the client cannot recognize the code, then submit the PR.',
        rationale:
          'Disguising engagement code does not resolve IP ownership or licensing obligations and creates severe legal risk.',
      },
      {
        id: 'C',
        text: 'Do not contribute the code; escalate the licensing constraint to the engagement owner instead.',
        rationale:
          'S05 explicitly specifies: licensing and attribution decide whether a contribution can be accepted at all, and when code carries an engagement licensing constraint you cannot clear, do not contribute it—escalate to the owner.',
      },
      {
        id: 'D',
        text: 'Publish the snippet as an unlisted personal gist and link to it from a Cookbook issue instead of opening a PR.',
        rationale:
          'Sharing uncleared engagement code through a personal gist still breaches engagement IP restrictions.',
      },
    ],
    correctOptionIds: ['C'],
    explanation:
      'Licensing rights and proper attribution of prior work are a mandatory pre-review gate. Never open a public contribution containing uncleared engagement IP.',
    relatedLabId: 'lab-19',
  },
  {
    id: 'm5-s06-q1',
    moduleId: 'm5',
    screenId: 'm5-s06',
    topicCluster: 'Contributing Back',
    difficulty: 'applied',
    format: 'single-choice',
    prompt:
      'In the S06 Watch Out exchange ("The pull request a maintainer could not verify"), a developer asks why their PR—containing battle-tested code they run every day—has had zero review comments for three weeks. Why did the PR sit at the back of the queue?',
    options: [
      {
        id: 'A',
        text: 'The PR lacked a test, a runnable example, and an assumptions statement—forcing the maintainer to reverse-engineer what it did and how to trust it.',
        rationale:
          'Context that feels obvious to the author is invisible to a stranger; reviewers always defer PRs that require reverse-engineering to the back of the queue.',
      },
      {
        id: 'B',
        text: 'The code contained a subtle syntax bug that broke automated linting on CI.',
        rationale:
          'The code itself was correct and worked daily for the author; the failure was missing verification artifacts.',
      },
      {
        id: 'C',
        text: 'The developer forgot to include a regional Bedrock ARN in the pull request description.',
        rationale:
          'Deployment platform ARNs are unrelated to verifying a shared code contribution.',
      },
      {
        id: 'D',
        text: 'The repository maintainer rejected all pull requests originating from consulting engagements.',
        rationale:
          'Maintainers welcome rights-cleared, verifiable contributions from engagements once they meet the verification bar.',
      },
    ],
    correctOptionIds: ['A'],
    explanation:
      'A PR stalls on what the reviewer cannot verify. Adding a runnable example, a test proving behavior, and a brief assumptions statement removes reverse-engineering work and moves your PR to fast review.',
    relatedLabId: 'lab-19',
  },

  // =========================================================================
  // CLUSTER 3: REQUIREMENTS & LIFECYCLE (m5-s07a, s07b, s07c, s07d | lab-19)
  // =========================================================================
  {
    id: 'm5-native-cp3a',
    moduleId: 'm5',
    screenId: 'm5-s07b',
    topicCluster: 'Requirements & Lifecycle',
    isNativeCourseItem: true,
    difficulty: 'foundational',
    format: 'single-choice',
    prompt:
      'Checkpoint 3 (Question 1): A regulated EU bank wants an agent that summarizes customer call transcripts for its support team, with summaries reviewed before they are stored in the EU. Which of the following is a valid functional requirement?',
    options: [
      {
        id: 'A',
        text: 'The agent should be fast and accurate.',
        rationale:
          'Too vague to design against or verify—it names no concrete, checkable behavior.',
      },
      {
        id: 'B',
        text: 'The agent produces a summary that a human approves before it is stored.',
        rationale:
          'Names a specific, checkable system behavior that can become a line in an eval and a criterion at review.',
      },
      {
        id: 'C',
        text: 'The system must be built using an approved cloud provider.',
        rationale:
          'This is a deployment/platform constraint rather than a checkable functional behavior of the agent.',
      },
      {
        id: 'D',
        text: 'Transcript data must not leave the EU.',
        rationale:
          'Data residency is a non-functional infrastructure requirement, not a functional behavior.',
      },
    ],
    correctOptionIds: ['B'],
    explanation:
      'A functional requirement names what the system must do as a checkable statement of behavior, turning a business goal into concrete design and eval criteria.',
    relatedLabId: 'lab-19',
  },
  {
    id: 'm5-native-cp3b',
    moduleId: 'm5',
    screenId: 'm5-s07b',
    topicCluster: 'Requirements & Lifecycle',
    isNativeCourseItem: true,
    difficulty: 'foundational',
    format: 'single-choice',
    prompt:
      'Checkpoint 3 (Question 2): From the same regulated EU bank transcript-summarization scenario, which of the following is a valid infrastructure requirement?',
    options: [
      {
        id: 'A',
        text: 'The agent must produce summaries quickly enough for support staff to act on them.',
        rationale:
          'Lacks a measurable latency target or location where latency is measured, making it non-checkable.',
      },
      {
        id: 'B',
        text: 'The agent summarizes transcripts using a pre-approved prompt template.',
        rationale:
          'Describes prompt implementation / functional behavior rather than a deployment infrastructure constraint.',
      },
      {
        id: 'C',
        text: 'Transcript data is processed in the EU.',
        rationale:
          'States a concrete, enforceable data-residency infrastructure constraint that directly drives deployment platform selection.',
      },
      {
        id: 'D',
        text: 'A human reviews each summary before it is stored.',
        rationale:
          'This is a functional workflow requirement, not an infrastructure constraint.',
      },
    ],
    correctOptionIds: ['C'],
    explanation:
      'Infrastructure requirements capture non-functional deployment constraints—especially latency, scale, data residency, and identity—that must be satisfied by the chosen platform.',
    relatedLabId: 'lab-19',
  },
  {
    id: 'm5-native-cp4',
    moduleId: 'm5',
    screenId: 'm5-s07d',
    topicCluster: 'Requirements & Lifecycle',
    isNativeCourseItem: true,
    difficulty: 'applied',
    format: 'match-pairs',
    prompt:
      'Checkpoint 4: Place each engineering activity into the exact systems lifecycle phase it belongs to (requirements, design, test, deploy, operate). Note: a phase may be used more than once, and one listed phase may act as a distractor.',
    matchTargets: ['requirements', 'design', 'test', 'deploy', 'operate'],
    matchPairs: [
      {
        prompt: '(a) Pinning the full model ID and keeping the prior version.',
        correctTarget: 'deploy',
        rationale:
          'S07C defines Deploy as: "pin the version, gate promotion on the eval" (retaining the prior pinned version for rollback).',
      },
      {
        prompt: '(b) Gating promotion on the eval result before a version goes to production.',
        correctTarget: 'deploy',
        rationale:
          'S07C explicitly puts "gate promotion on the eval" inside Deploy—as S08 notes, this is where the eval stops being a one-time test and becomes the deployment gate.',
      },
      {
        prompt: '(c) Deciding data must be processed in a specific region.',
        correctTarget: 'requirements',
        rationale:
          'Data residency is an infrastructure requirement captured upfront in the Requirements phase before any platform is chosen.',
      },
      {
        prompt: '(d) Instrumenting token cost and latency per call in production.',
        correctTarget: 'operate',
        rationale:
          'S07C defines Operate as: "instrument cost, latency, and errors; enforce guardrails."',
      },
      {
        prompt: '(e) Choosing Amazon Bedrock because the customer holds its compliance posture there.',
        correctTarget: 'design',
        rationale:
          'S07C defines Design as: "choose the platform, the model, and the trust boundaries."',
      },
    ],
    explanation:
      'Placing every activity into its proper lifecycle phase ensures residency is decided in Requirements, platform selection happens in Design, version pinning and eval-gated promotion happen in Deploy, and production telemetry happens in Operate.',
    relatedLabId: 'lab-19',
  },
  {
    id: 'm5-s07a-q1',
    moduleId: 'm5',
    screenId: 'm5-s07a',
    topicCluster: 'Requirements & Lifecycle',
    difficulty: 'applied',
    format: 'single-choice',
    prompt:
      'A VP hands you a brief: "Help our support agents answer tickets faster." Why must you elicit and write down a requirements record covering functional behaviors, latency, scale, residency, identity, and the governing regulations BEFORE choosing a Claude deployment platform?',
    options: [
      {
        id: 'A',
        text: 'Because the Anthropic SDK validates a JSON requirements manifest before accepting production API keys.',
        rationale:
          'The SDK has no requirements manifest; the record is an architectural governance artifact for human reviewers.',
      },
      {
        id: 'B',
        text: 'Because functional requirements determine per-token pricing while infrastructure requirements determine prompt formatting.',
        rationale:
          'Functional requirements define checkable agent behaviors (feeding evals); infrastructure requirements define non-functional deployment constraints (driving platform choice).',
      },
      {
        id: 'C',
        text: 'Because even a throwaway local prototype using synthetic data must pass formal regulatory requirements sign-off.',
        rationale:
          'S07A notes that for a throwaway prototype with no review and no regulated data, lightweight notes are sufficient.',
      },
      {
        id: 'D',
        text: 'Because platform decisions will be reviewed by stakeholders who did not gather the requirements, and recording the constraints with their regulations lets you defend placement from requirements rather than familiarity.',
        rationale:
          'S07A emphasizes documenting checkable functional behaviors, the four core infrastructure dimensions (latency, scale, residency, identity), and their governing regulations so downstream reviewers can audit the platform choice.',
      },
    ],
    correctOptionIds: ['D'],
    explanation:
      'Latency, scale, residency, and identity are rarely stated directly in a business problem—eliciting and recording them upfront makes your downstream platform decision auditable and defensible.',
    relatedLabId: 'lab-19',
  },
  {
    id: 'm5-s07c-q1',
    moduleId: 'm5',
    screenId: 'm5-s07c',
    topicCluster: 'Requirements & Lifecycle',
    difficulty: 'applied',
    format: 'single-choice',
    prompt:
      'Under tight deadline pressure on a regulated healthcare deployment, your team proposes starting implementation on the First-Party API immediately while security checks EU residency, and pushing a newly released model straight to 100% of traffic to "save a sprint." Which lifecycle principle does this violate?',
    options: [
      {
        id: 'A',
        text: 'Phase gating—regulated deployments cannot cross from Design to Build until the platform satisfies residency, nor promote from Deploy to full production until the new version clears the eval against the pinned baseline.',
        rationale:
          'S07C explicitly names both of these gates and notes that while a one-off experiment may collapse phases, a regulated deployment cannot skip gates and remain reviewable.',
      },
      {
        id: 'B',
        text: 'The rule that Build must always precede Requirements so teams can discover infrastructure needs empirically.',
        rationale:
          'Requirements is Phase 1; building before capturing constraints is the exact trap that forces full rebuilds.',
      },
      {
        id: 'C',
        text: 'The rule that Operate telemetry must stay turned off until the Iterate phase is complete.',
        rationale:
          'Operate runs continuously in production and feeds findings back into Iterate.',
      },
      {
        id: 'D',
        text: 'The rule that healthcare deployments must stay on moving aliases throughout Deploy.',
        rationale:
          'Moving aliases are acceptable only for throwaway prototypes, never for regulated production rollouts.',
      },
    ],
    correctOptionIds: ['A'],
    explanation:
      'Gates between lifecycle phases are where regulated engagements maintain control. Skipping gates trades a short-term sprint savings for rejected reviews or unverified production regressions.',
    relatedLabId: 'lab-19',
  },
  {
    id: 'm5-s07c-q2',
    moduleId: 'm5',
    screenId: 'm5-s07c',
    topicCluster: 'Requirements & Lifecycle',
    difficulty: 'foundational',
    format: 'match-pairs',
    prompt:
      'Match each engineering deliverable to its phase in the 7-phase Claude systems lifecycle (S07C).',
    matchTargets: ['Build', 'Test', 'Operate', 'Iterate'],
    matchPairs: [
      {
        prompt: 'Write the agent loop, tool schemas, MCP handlers, and system prompts.',
        correctTarget: 'Build',
        rationale:
          'Phase 3 (Build) is where you write the agent, tools, and prompts after Design clears its gate.',
      },
      {
        prompt: 'Execute eval suites alongside unit, integration, and end-to-end checks.',
        correctTarget: 'Test',
        rationale:
          'Phase 4 (Test) runs evals plus unit, integration, and end-to-end verification.',
      },
      {
        prompt: 'Monitor token spend, P95 latency, error rates, and enforce live runtime guardrails.',
        correctTarget: 'Operate',
        rationale:
          'Phase 6 (Operate) instruments live cost, latency, and errors while enforcing guardrails.',
      },
      {
        prompt: 'Feed production failure cases and user feedback back into updated requirements.',
        correctTarget: 'Iterate',
        rationale:
          'Phase 7 (Iterate) closes the loop by feeding production findings back into Phase 1 (Requirements).',
      },
    ],
    explanation:
      'The full 7-phase arc—Requirements → Design → Build → Test → Deploy → Operate → Iterate—maps every skill from Modules 1–5 into one coherent, reviewable engineering lifecycle.',
    relatedLabId: 'lab-19',
  },

  // =========================================================================
  // CLUSTER 4: DEPLOYMENT & VERSIONING (m5-s08, m5-s09, m5-s10 | lab-20)
  // =========================================================================
  {
    id: 'm5-native-cp5',
    moduleId: 'm5',
    screenId: 'm5-s10',
    topicCluster: 'Deployment & Versioning',
    isNativeCourseItem: true,
    difficulty: 'applied',
    format: 'fill-blank-code',
    prompt:
      'Checkpoint 5: A customer runs AWS with a data-residency requirement and needs to be able to roll back a model update. Select the ONE correct option in each of the four configuration groups to assemble the minimal deployment setup.',
    codeSnippet: {
      language: 'yaml',
      filename: 'deployment-config.yaml',
      code: `# Minimal deployment configuration for regulated AWS customer
deployment:
  platform: <BLANK 1>   # Platform Group
  identity: <BLANK 2>   # Identity Group
  model:    <BLANK 3>   # Model reference group
  rollback: <BLANK 4>   # Rollback Group`,
    },
    codeBlanks: [
      {
        id: 'platform-group',
        label: 'BLANK 1 — Platform Group',
        options: ['First-party API', 'Amazon Bedrock', 'Google Vertex AI'],
        correctOption: 'Amazon Bedrock',
        rationale:
          'Amazon Bedrock keeps data inside the customer’s AWS boundary and aligns with their existing AWS compliance posture.',
      },
      {
        id: 'identity-group',
        label: 'BLANK 2 — Identity Group',
        options: ['AWS identity reference', 'Anthropic API key'],
        correctOption: 'AWS identity reference',
        rationale:
          'Bedrock authenticates via AWS IAM identity references rather than standalone Anthropic API keys.',
      },
      {
        id: 'model-ref-group',
        label: 'BLANK 3 — Model reference group',
        options: ['A pinned full model ID', 'A moving alias'],
        correctOption: 'A pinned full model ID',
        rationale:
          'Pinning the full model ID fixes the exact model snapshot so upstream updates never silently alter production outputs.',
      },
      {
        id: 'rollback-group',
        label: 'BLANK 4 — Rollback Group',
        options: ['Retain the prior pinned version', 'No retention'],
        correctOption: 'Retain the prior pinned version',
        rationale:
          'Keeping the prior pinned snapshot available makes recovering from a regression a clean rollback instead of an emergency hotfix.',
      },
    ],
    explanation:
      'Match the deployment platform and identity model to the customer’s existing cloud compliance boundary, pin the exact model ID, and retain the prior pinned snapshot so rollbacks are always possible.',
    relatedLabId: 'lab-20',
  },
  {
    id: 'm5-s08-q1',
    moduleId: 'm5',
    screenId: 'm5-s08',
    topicCluster: 'Deployment & Versioning',
    difficulty: 'applied',
    format: 'match-pairs',
    prompt:
      'Match each of the deployment environments covered in S08 to its exact API/identity model and primary selection trigger.',
    matchTargets: [
      'First-party Claude API',
      'Claude Platform on AWS',
      'Claude in Amazon Bedrock',
      'Claude on Amazon Bedrock (legacy)',
      'Google Vertex AI',
    ],
    matchPairs: [
      {
        prompt:
          'Anthropic identity and terms; typically receives new capabilities first; chosen when the customer has no binding cloud or residency constraint.',
        correctTarget: 'First-party Claude API',
        rationale:
          'Anthropic’s first-party API delivers earliest feature access when no cloud-specific residency boundary is required.',
      },
      {
        prompt:
          'Accessed through the customer’s AWS account using Anthropic model IDs and lifecycle, with Anthropic-operated inference outside the AWS boundary.',
        correctTarget: 'Claude Platform on AWS',
        rationale:
          'Claude Platform on AWS lets AWS customers use Anthropic’s model IDs, lifecycle, and feature parity while inference runs on Anthropic-operated infrastructure.',
      },
      {
        prompt:
          'Uses the Messages API at /anthropic/v1/messages with broad feature parity while keeping data inside the customer’s configured AWS boundary; pinned with anthropic. prefix.',
        correctTarget: 'Claude in Amazon Bedrock',
        rationale:
          'Modern Bedrock integration combines Messages API parity (confirm any unsupported features in docs) with full AWS residency and compliance.',
      },
      {
        prompt:
          'Uses InvokeModel/Converse APIs with ARN-versioned identifiers for existing Bedrock integrations not yet migrated to the Messages API.',
        correctTarget: 'Claude on Amazon Bedrock (legacy)',
        rationale:
          'Legacy Bedrock relies on InvokeModel/Converse APIs and ARN-versioned model identifiers.',
      },
      {
        prompt:
          'Uses Google Cloud IAM and billing with regional or global endpoints; chosen when the customer already holds a Google Cloud compliance posture.',
        correctTarget: 'Google Vertex AI',
        rationale:
          'Vertex AI matches GCP customers’ identity, billing, and regional residency agreements without starting a new compliance review from scratch.',
      },
    ],
    explanation:
      'Module 5 recognizes six deployment platforms (these five plus third-party platforms such as Microsoft Foundry). Each differs in identity, inference boundary, API surface, and model retirement schedule.',
    relatedLabId: 'lab-20',
  },
  {
    id: 'm5-s08-q2',
    moduleId: 'm5',
    screenId: 'm5-s08',
    topicCluster: 'Deployment & Versioning',
    difficulty: 'production-edge',
    format: 'single-choice',
    prompt:
      'A regulated AWS bank requires that all prompt and transcript inference remain strictly inside its configured AWS boundary. A developer proposes "Claude Platform on AWS" because "it is accessed through the customer’s AWS account." What critical architectural distinction did the developer miss?',
    options: [
      {
        id: 'A',
        text: 'Claude Platform on AWS cannot pin model snapshots and only accepts moving aliases.',
        rationale:
          'Claude Platform on AWS uses the exact same pinned model ID format as the first-party Claude API.',
      },
      {
        id: 'B',
        text: 'Claude Platform on AWS only exposes legacy InvokeModel/Converse endpoints with ARN identifiers.',
        rationale:
          'InvokeModel/Converse belongs to Claude on Amazon Bedrock (legacy), not Claude Platform on AWS.',
      },
      {
        id: 'C',
        text: 'On Claude Platform on AWS, inference is Anthropic-operated outside the AWS boundary; keeping data inside the customer’s AWS boundary requires Claude in Amazon Bedrock.',
        rationale:
          'S08 explicitly contrasts the two: Claude Platform on AWS is accessed through the customer’s AWS account but runs Anthropic-operated inference outside the AWS boundary, whereas Claude in Amazon Bedrock keeps data inside the customer’s configured AWS boundary.',
      },
      {
        id: 'D',
        text: 'Claude Platform on AWS ignores Anthropic’s deprecation schedule and retires models on a separate AWS partner cadence.',
        rationale:
          'Claude Platform on AWS follows Anthropic’s schedule; it is Bedrock and Vertex AI whose partner retirement dates can differ from Anthropic’s.',
      },
    ],
    correctOptionIds: ['C'],
    explanation:
      'Never judge data boundaries from a product name alone. Distinguish Claude Platform on AWS (Anthropic-operated inference outside the AWS boundary) from Claude in Amazon Bedrock (inference inside the customer’s configured AWS boundary).',
    relatedLabId: 'lab-20',
  },
  {
    id: 'm5-s08-q3',
    moduleId: 'm5',
    screenId: 'm5-s08',
    topicCluster: 'Deployment & Versioning',
    difficulty: 'production-edge',
    format: 'single-choice',
    prompt:
      'An enterprise customer already uses Microsoft Foundry and wants to deploy a regulated EU workload there. What nuance about Microsoft Foundry’s hosting architecture must you verify before signing off on data residency?',
    options: [
      {
        id: 'A',
        text: 'Every Claude model exposed in Microsoft Foundry runs end-to-end on Azure infrastructure across all EU regions.',
        rationale:
          'S08 and S11 explicitly warn that Foundry hosting is per-model—not all Foundry Claude models are hosted on Azure.',
      },
      {
        id: 'B',
        text: 'Foundry offers two per-model hosting forms—Hosted on Azure (end-to-end Azure inference, e.g., Opus 4.8, Sonnet 5, Haiku 4.5) and Hosted on Anthropic (other models, which do not satisfy EU regional residency)—so hosting form and compliance terms must be confirmed per model with Microsoft.',
        rationale:
          'Accurately reflects S08 and S11: residency assumptions on Foundry depend on the specific model’s hosting form and must be confirmed with Microsoft at build time.',
      },
      {
        id: 'C',
        text: 'Microsoft Foundry is an unversioned preview surface that lacks platform versioning controls for production workloads.',
        rationale:
          'Azure-hosted Foundry models are generally available and pin via the platform’s versioning controls; the critical check is per-model hosting form and compliance terms.',
      },
      {
        id: 'D',
        text: 'Microsoft Foundry proxies all European Claude calls through Amazon Bedrock’s eu-west endpoints.',
        rationale:
          'Foundry models are either Hosted on Azure or Hosted on Anthropic, never proxied through Amazon Bedrock.',
      },
    ],
    correctOptionIds: ['B'],
    explanation:
      'On third-party platforms like Microsoft Foundry, data residency is not a blanket platform property—confirm per-model hosting form (Azure-hosted vs. Anthropic-hosted) and compliance terms directly at scoping/build time.',
    relatedLabId: 'lab-20',
  },
  {
    id: 'm5-s08-q4',
    moduleId: 'm5',
    screenId: 'm5-s08',
    topicCluster: 'Deployment & Versioning',
    difficulty: 'applied',
    format: 'single-choice',
    prompt:
      'Which statement accurately describes Claude model ID pinning conventions, partner retirement schedules, and when a moving alias is acceptable?',
    options: [
      {
        id: 'A',
        text: 'Aliases like "opus" and "sonnet" resolve to identical snapshots across First-Party API, Bedrock, and Vertex AI on identical retirement dates.',
        rationale:
          'S08 warns that aliases may resolve to different versions across platforms, and Bedrock/Vertex partner retirement dates differ from Anthropic’s schedule.',
      },
      {
        id: 'B',
        text: 'All Claude generations—including 4.6 and later—must append a date suffix or API requests are rejected with HTTP 400.',
        rationale:
          'S08 specifies that for Claude 4.6+, the model ID alone pins a fixed snapshot (verify current conventions at platform.claude.com at build time).',
      },
      {
        id: 'C',
        text: 'Once you pin a full model ID, you no longer need to version prompts alongside code or retain prior snapshots.',
        rationale:
          'Prompts and assets must still be versioned alongside code, and prior pinned versions must be retained to enable rollback.',
      },
      {
        id: 'D',
        text: 'For Claude 4.6+, the model ID alone pins a fixed snapshot while pre-4.6 models require ID + date suffix (e.g., claude-haiku-4-5-20251001); partner retirement dates can differ from Anthropic’s; moving aliases are fine only for throwaway prototypes that never touch production.',
        rationale:
          'Captures every exact versioning detail from S08: generational pinning convention, partner-specific retirement schedules, and the throwaway-prototype exception.',
      },
    ],
    correctOptionIds: ['D'],
    explanation:
      'Pin the full model ID for anything that ships, verify generational ID conventions and partner retirement schedules at build time, version prompts alongside code, and reserve moving aliases strictly for throwaway prototypes.',
    relatedLabId: 'lab-20',
  },
  {
    id: 'm5-s08-q5',
    moduleId: 'm5',
    screenId: 'm5-s08',
    topicCluster: 'Deployment & Versioning',
    difficulty: 'applied',
    format: 'single-choice',
    prompt:
      'Anthropic releases a newer Claude model snapshot that you want to adopt on your production Bedrock workload. What is the disciplined promotion workflow taught in S08?',
    options: [
      {
        id: 'A',
        text: 'Pin the new full model ID, test it on the bundled eval suite (or a slice of traffic) against your pinned baseline score while retaining the prior pinned snapshot, and promote or roll back on the result.',
        rationale:
          'S08 turns the bundled eval suite from a one-time test into the deployment gate: compare the new pinned snapshot against the pinned baseline, retain rollback ability, and decide on measured results.',
      },
      {
        id: 'B',
        text: 'Advance the model alias in production during off-peak hours and watch application error logs for 15 minutes.',
        rationale:
          'Updating production without an eval gate lets subtle output-shape or accuracy regressions impact users before anyone notices.',
      },
      {
        id: 'C',
        text: 'Delete the previous pinned version immediately after rollout so deployments never drift back to an older snapshot.',
        rationale:
          'Deleting the prior pinned version eliminates your rollback target, forcing risky emergency hotfixes if a regression surfaces.',
      },
      {
        id: 'D',
        text: 'Re-run only unit tests on local Python helper functions because newer model snapshots guarantee backward-compatible response shapes.',
        rationale:
          'As S09 proves, upstream model updates can alter output shape and break downstream parsers even when application code never changed.',
      },
    ],
    correctOptionIds: ['A'],
    explanation:
      'An eval suite earns its ongoing ROI as a deployment gate: compare every candidate pinned snapshot against a pinned baseline score before promoting, and always keep the prior snapshot ready for rollback.',
    relatedLabId: 'lab-20',
  },
  {
    id: 'm5-s09-q1',
    moduleId: 'm5',
    screenId: 'm5-s09',
    topicCluster: 'Deployment & Versioning',
    difficulty: 'production-edge',
    format: 'single-choice',
    prompt:
      'Inspect the S09 Watch Out production incident trace below. After shipping the parser hotfix, why is the production system STILL vulnerable to the exact same outage class?',
    codeSnippet: {
      language: 'text',
      filename: 'prod-incident.log',
      code: `--: deploy: model="opus" status=ok
--: alias advanced -> new opus version (no app change)
--: parser: KeyError "summary" in response payload
--: Error: output shape changed; downstream parse failed
--: rollback attempted -> no pinned prior version retained
--: incident: hotfix parser; root cause = unpinned deployment`,
    },
    options: [
      {
        id: 'A',
        text: 'Because the parser raised KeyError instead of returning an empty string, which is the sole cause of model output drift.',
        rationale:
          'Defensive parsing prevents one crash signature, but neither stops silent behavioral changes from an unpinned alias nor restores rollback capability.',
      },
      {
        id: 'B',
        text: 'Because the Opus tier does not support structured JSON fields like "summary" on cloud deployments.',
        rationale:
          'The prompt previously returned "summary" until the alias advanced to a newer version whose output shape differed.',
      },
      {
        id: 'C',
        text: 'Because the hotfix only patched the parser while leaving model="opus" unpinned, retaining no prior pinned snapshot for rollback, and keeping no eval gate in front of model updates.',
        rationale:
          'S09 points out that the parser hotfix repaired the symptom while leaving the unpinned deployment intact—the next alias advance will create another untracked production change.',
      },
      {
        id: 'D',
        text: 'Because the incident occurred on Amazon Bedrock rather than the First-Party API, where aliases never move.',
        rationale:
          'Moving aliases advance on the First-Party API too; the root cause is an unpinned model reference with no rollback retention.',
      },
    ],
    correctOptionIds: ['C'],
    explanation:
      'An alias is a moving target; a pinned full model ID is a fixed snapshot. Pin what ships, retain the prior pinned version for clean rollback, and gate every new snapshot through your eval suite so shape changes surface in testing rather than production.',
    relatedLabId: 'lab-20',
  },

  // =========================================================================
  // CLUSTER 5: COMPARING PLATFORMS (m5-s11, m5-s12, m5-s13 | lab-20)
  // =========================================================================
  {
    id: 'm5-native-cp6',
    moduleId: 'm5',
    screenId: 'm5-s13',
    topicCluster: 'Comparing Platforms',
    isNativeCourseItem: true,
    difficulty: 'applied',
    format: 'single-choice',
    prompt:
      'Checkpoint 6: The comparison trace below shows a deployment platform selected on familiarity failing a customer requirement. Pick the targeted fix.',
    codeSnippet: {
      language: 'text',
      filename: 'platform-comparison-trace.log',
      code: `platform_selected = "team_default"   # chosen on familiarity
latency_test: measured from dev laptop -> 180ms (looked fine)
customer_region: eu-west, payload 12 KB
compliance_check: data residency = EU-only required
result: REJECTED  reason="data processed outside EU on selected platform"`,
    },
    options: [
      {
        id: 'A',
        text: 'Option 1: Optimize the parser to cut the 180ms latency measured on the laptop.',
        rationale:
          'Optimizing local parsing neither fixes the EU residency rejection nor corrects the invalid laptop latency measurement.',
      },
      {
        id: 'B',
        text: 'Option 2: Remeasure latency from EU-west and select the platform whose region satisfies EU-only residency.',
        rationale:
          'Targets both flaws in the trace: compliance (EU-only residency) is pass-or-fail and dictates platform eligibility, and latency must be measured from the customer’s actual EU-west region with their 12 KB payload.',
      },
      {
        id: 'C',
        text: 'Option 3: Add a caching layer to reduce per-call cost on the selected platform.',
        rationale:
          'Cost optimization cannot rescue a platform that fails a mandatory EU-only data-residency requirement.',
      },
    ],
    correctOptionIds: ['B'],
    explanation:
      'Familiarity optimizes for build speed, not shipping eligibility. Always honor pass-or-fail residency constraints first and measure latency from the customer’s real region against their real payload.',
    relatedLabId: 'lab-20',
  },
  {
    id: 'm5-s11-q1',
    moduleId: 'm5',
    screenId: 'm5-s11',
    topicCluster: 'Comparing Platforms',
    difficulty: 'applied',
    format: 'single-choice',
    prompt:
      'An architect benchmarks First-Party API vs. Amazon Bedrock from her San Francisco laptop using a 20-token "hello" prompt, concludes First-Party API is faster, and recommends it for a Frankfurt customer sending 15 KB documents. Which two measurement errors undermine this recommendation?',
    options: [
      {
        id: 'A',
        text: 'She measured from her own location on a toy payload instead of from the customer’s actual region on their actual payload, and she never tested Bedrock’s regional vs. global endpoints (which govern residency, latency, and cost).',
        rationale:
          'S11 explicitly stresses measuring from the customer’s actual region against their actual payload, and testing both Bedrock global and regional endpoints before committing.',
      },
      {
        id: 'B',
        text: 'She used standard HTTPS requests instead of raw TCP sockets, and failed to warm up Bedrock endpoints for 24 hours.',
        rationale:
          'Network geography, real payload size, and regional vs. global routing—not raw sockets—drive the platform latency gap.',
      },
      {
        id: 'C',
        text: 'The First-Party API is strictly slower than Amazon Bedrock in every region worldwide regardless of client geography.',
        rationale:
          'Latency depends on proximity between the customer’s region and the endpoint, traded off against First-Party API’s earlier access to new features.',
      },
      {
        id: 'D',
        text: 'Valid platform latency benchmarks can only be computed using the asynchronous Message Batches API.',
        rationale:
          'Batches are offline asynchronous workloads, not how interactive round-trip latency is measured.',
      },
    ],
    correctOptionIds: ['A'],
    explanation:
      'Latency measurements taken from a developer laptop hide the real round-trip penalty experienced in the customer’s region. Test from the customer’s region with representative payloads—and on Bedrock, test both regional and global endpoints.',
    relatedLabId: 'lab-20',
  },
  {
    id: 'm5-s11-q2',
    moduleId: 'm5',
    screenId: 'm5-s11',
    topicCluster: 'Comparing Platforms',
    difficulty: 'production-edge',
    format: 'single-choice',
    prompt:
      'A regulated German healthcare provider mandates strict EU-only data residency and already holds its compliance certification on Google Cloud. Should you spend two weeks running full latency-and-cost benchmarks across all six deployment platforms?',
    options: [
      {
        id: 'A',
        text: 'Yes—procurement teams never sign off on a placement unless all six deployment platforms have live benchmark traces.',
        rationale:
          'S11 explicitly advises: when the customer’s compliance requirement is already pass-or-fail, skip the full cross-platform comparison because that constraint determines placement on its own.',
      },
      {
        id: 'B',
        text: 'Yes—benchmark the First-Party API too, because routing traffic over an EU corporate VPN satisfies EU data-residency rules.',
        rationale:
          'A VPN encrypts transit; it does not change where inference physically processes data, which is what data residency governs.',
      },
      {
        id: 'C',
        text: 'Skip the benchmarks for now, build on the team’s familiar First-Party API, and resolve EU compliance during contract review.',
        rationale:
          'Deferring compliance until contract review is the exact mistake that produces rejected builds and costly rebuilds.',
      },
      {
        id: 'D',
        text: 'No—skip the full cross-platform comparison because compliance and existing certification are pass-or-fail here, pointing directly to a certified EU-resident option (Vertex AI EU regional endpoints) without re-certification.',
        rationale:
          'A customer certified on one cloud rarely re-certifies on another, and EU-only residency typically eliminates the First-Party API and Anthropic-hosted Foundry models outright.',
      },
    ],
    correctOptionIds: ['D'],
    explanation:
      'For regulated financial and healthcare customers, compliance and residency are pass-or-fail gates rather than trade-offs to weigh against minor latency differences. Raise them during scoping so they determine placement immediately.',
    relatedLabId: 'lab-20',
  },
  {
    id: 'm5-s11-q3',
    moduleId: 'm5',
    screenId: 'm5-s11',
    topicCluster: 'Comparing Platforms',
    difficulty: 'applied',
    format: 'single-choice',
    prompt:
      'A finance lead compares two deployment platforms solely using their published per-million-token pricing tables and picks the slightly cheaper token price. Why can that choice end up costing MORE in production?',
    options: [
      {
        id: 'A',
        text: 'Because cloud platforms double token counts for identical English prompts compared to the First-Party API.',
        rationale:
          'The same Claude model uses the same tokenizer across deployment platforms.',
      },
      {
        id: 'B',
        text: 'Because per-token rates are broadly aligned across platforms, while total cost per call moves significantly on data egress, platform fees, and engineering integration effort.',
        rationale:
          'S11 explicitly notes that a lower headline token price can cost more overall once cross-cloud egress, platform fees, and integration work are included; instrument total cost per call per platform.',
      },
      {
        id: 'C',
        text: 'Because First-Party API bills by UTF-8 bytes rather than input and output tokens.',
        rationale:
          'All Claude deployment platforms meter usage in tokens.',
      },
      {
        id: 'D',
        text: 'Because published pricing pages omit output-token charges until invoices arrive.',
        rationale:
          'Published pricing pages list input and output token rates clearly (and should be confirmed at scoping), but token rate alone does not equal total cost per call.',
      },
    ],
    correctOptionIds: ['B'],
    explanation:
      'Evaluate total cost per call—token rate plus data egress, platform fees, and integration effort—rather than comparing headline per-token prices in isolation.',
    relatedLabId: 'lab-20',
  },
  {
    id: 'm5-s12-q1',
    moduleId: 'm5',
    screenId: 'm5-s12',
    topicCluster: 'Comparing Platforms',
    difficulty: 'applied',
    format: 'single-choice',
    prompt:
      'In the S12 Watch Out postmortem ("The platform picked on familiarity that failed residency"), the integration built fast and passed every functional test, yet was rejected at go-no-go security review and had to be rebuilt. What core lesson does this postmortem teach?',
    options: [
      {
        id: 'A',
        text: 'Functional tests should be postponed until after procurement signs the production contract.',
        rationale:
          'Functional tests remain essential; the error was failing to check residency during scoping before building.',
      },
      {
        id: 'B',
        text: 'Engineering teams should intentionally avoid platforms they know well because unfamiliar clouds offer stronger compliance defaults.',
        rationale:
          'Familiarity is fine when the platform satisfies customer constraints; the error is letting familiarity override pass-or-fail requirements.',
      },
      {
        id: 'C',
        text: '"Easy for the team to build on" and "allowed for the customer to ship on" are different criteria—checking residency during scoping costs one conversation, whereas catching it at security review costs a full rebuild.',
        rationale:
          'Familiarity optimized for developer build speed while ignoring the pass-or-fail residency constraint that actually decided whether the build could ship.',
      },
      {
        id: 'D',
        text: 'Passing automated functional tests guarantees a deployment satisfies regional data-residency requirements.',
        rationale:
          'Functional tests verify agent outputs, not where cloud inference physically processes customer data.',
      },
    ],
    correctOptionIds: ['C'],
    explanation:
      'Checking compliance and residency upfront costs one scoping conversation; discovering a mismatch at go-no-go review after the build is finished is the most expensive possible moment.',
    relatedLabId: 'lab-20',
  },
  {
    id: 'm5-s11-q4',
    moduleId: 'm5',
    screenId: 'm5-s11',
    topicCluster: 'Comparing Platforms',
    difficulty: 'foundational',
    format: 'match-pairs',
    prompt:
      'Match each cross-platform comparison dimension from S11 to its proper measurement approach and winning condition.',
    matchTargets: ['Latency', 'Compliance', 'Cost'],
    matchPairs: [
      {
        prompt:
          'Measured from the customer’s actual region against their actual payload; an in-region cloud platform wins on round-trip time while the First-Party API is advantaged on earliest feature access.',
        correctTarget: 'Latency',
        rationale:
          'Geographic proximity and endpoint routing govern round-trip latency, traded off against earliest feature availability on First-Party API.',
      },
      {
        prompt:
          'Measured against existing certifications and data-residency rules during scoping; the cloud platform the customer has already certified wins because it needs no re-certification.',
        correctTarget: 'Compliance',
        rationale:
          'Existing cloud certifications and regional residency controls frequently end the platform debate outright.',
      },
      {
        prompt:
          'Measured as total cost per call per platform including data egress, platform fees, and integration effort; the lowest total workload cost wins—not necessarily the cheapest per-token rate.',
        correctTarget: 'Cost',
        rationale:
          'Egress, platform fees, and integration effort often outweigh small token-price differences.',
      },
    ],
    explanation:
      'Measuring latency, compliance, and total cost systematically turns a team preference into a placement choice that procurement and security teams will sign off on.',
    relatedLabId: 'lab-20',
  },

  // =========================================================================
  // CLUSTER 6: TRUST BOUNDARIES (m5-s14, m5-s15, m5-s16 | lab-21)
  // =========================================================================
  {
    id: 'm5-native-cp7',
    moduleId: 'm5',
    screenId: 'm5-s16',
    topicCluster: 'Trust Boundaries',
    isNativeCourseItem: true,
    difficulty: 'applied',
    format: 'fill-blank-code',
    prompt:
      'Checkpoint 7: The multi-component app below wires an API entry point → Claude Code task → MCP server, with two blanks remaining. Select the correct control for the seam receiving untrusted fetched content (BLANK 1) and the correct identity scope for the most privileged component (BLANK 2).',
    codeSnippet: {
      language: 'python',
      filename: 'multi_component_app.py',
      code: `# components wired: API -> Claude Code task -> MCP server
fetched = code_task.run(fetch_url=customer_page)

# BLANK 1: control on the seam receiving untrusted fetched content
next_call(input=<BLANK 1>(fetched))

# MCP server reaches the customer system (most privileged component)
mcp_server = MCPServer(
    system=customer_db,
    scope=<BLANK 2>,  # BLANK 2: identity scope
)`,
    },
    codeBlanks: [
      {
        id: 'boundary-control',
        label: 'BLANK 1 — Control on the seam receiving untrusted fetched content',
        options: [
          'treat_as_data',
          'least_privilege_read_only',
          'run_as_instructions',
          'full_access',
        ],
        correctOption: 'treat_as_data',
        rationale:
          'Content fetched by a Claude Code task is untrusted downstream; wrapping it with treat_as_data ensures the receiving call processes it as data rather than executing injected instructions.',
      },
      {
        id: 'mcp-scope',
        label: 'BLANK 2 — Identity scope on the most privileged component (MCP server)',
        options: [
          'treat_as_data',
          'least_privilege_read_only',
          'run_as_instructions',
          'full_access',
        ],
        correctOption: 'least_privilege_read_only',
        rationale:
          'Scoping the MCP server to least_privilege_read_only caps blast radius so even a steered upstream component cannot mutate or exfiltrate beyond its minimal role.',
      },
    ],
    explanation:
      'Every seam between components is a trust boundary: mark fetched content as data (never instructions) and enforce least privilege on the most privileged component so containment holds across the entire workflow.',
    relatedLabId: 'lab-21',
  },
  {
    id: 'm5-s14-q1',
    moduleId: 'm5',
    screenId: 'm5-s14',
    topicCluster: 'Trust Boundaries',
    difficulty: 'applied',
    format: 'match-pairs',
    prompt:
      'Match each component in S14’s multi-component integration map to its exact trust boundary seam and enforcing control.',
    matchTargets: ['First-party API', 'Claude Code task', 'MCP server'],
    matchPairs: [
      {
        prompt:
          'Orchestrates the workflow and holds the entry point; boundary is the external request entering the app; enforced via input validation and the identity the call runs under.',
        correctTarget: 'First-party API',
        rationale:
          'The orchestrating API boundary validates inbound caller inputs and binds the request to a defined execution identity.',
      },
      {
        prompt:
          'Runs agentic work and may fetch external content; boundary is the fetched content leaving this component (untrusted downstream); enforced by treating fetched content as data at the next seam.',
        correctTarget: 'Claude Code task',
        rationale:
          'External content fetched during agentic execution becomes untrusted input the moment it crosses into the next component.',
      },
      {
        prompt:
          'Reaches a customer system to read or act; boundary is the system access it holds on the app’s behalf; enforced by scoping the server to least privilege and logging every access.',
        correctTarget: 'MCP server',
        rationale:
          'Because the MCP server touches live customer systems, it is typically the highest-privilege seam and requires strict least privilege plus audit logging.',
      },
    ],
    explanation:
      'Map which component does what BEFORE connecting anything, naming the boundary and control at every single seam.',
    relatedLabId: 'lab-21',
  },
  {
    id: 'm5-s14-q2',
    moduleId: 'm5',
    screenId: 'm5-s14',
    topicCluster: 'Trust Boundaries',
    difficulty: 'production-edge',
    format: 'single-choice',
    prompt:
      'In a three-component application (API → Claude Code task → MCP server), your API validates inbound inputs and your Claude Code task wraps fetched data safely, but the MCP server was left with admin write credentials on the customer’s database "temporarily." What happens under security review, and what if a critical seam cannot be secured before launch?',
    options: [
      {
        id: 'A',
        text: 'The over-privileged MCP server breaks whole-app containment because the app is only as contained as its most privileged seam; and if any seam cannot be secured, you must escalate to a human owner rather than shipping around it.',
        rationale:
          'Directly applies S14’s two core rules: least privilege governs the whole application (bounded by its most privileged seam), and an unsecurable seam is escalated to a human owner, never shipped around.',
      },
      {
        id: 'B',
        text: 'The app passes review because two of three components enforce strong controls, compensating for the broad MCP scope.',
        rationale:
          'S14 explicitly states: the application is only as contained as its most privileged seam; one broadly scoped component becomes the weak point for the entire workflow.',
      },
      {
        id: 'C',
        text: 'You can safely ship with admin credentials by adding a system-prompt rule forbidding Claude from issuing write or DELETE calls.',
        rationale:
          'Prompt instructions are not an access-control boundary; identity scope must be enforced outside the model at the MCP server layer.',
      },
      {
        id: 'D',
        text: 'Switch the MCP server to a moving model alias so security updates automatically narrow its database privileges.',
        rationale:
          'Model aliases have nothing to do with MCP identity scope and add untracked model drift risk.',
      },
    ],
    correctOptionIds: ['A'],
    explanation:
      'A multi-component application is only as contained as its most privileged seam. Scope every component to the minimum access its role requires, and escalate—never ship around—any seam that cannot be secured.',
    relatedLabId: 'lab-21',
  },
  {
    id: 'm5-s14-q3',
    moduleId: 'm5',
    screenId: 'm5-s14',
    topicCluster: 'Trust Boundaries',
    difficulty: 'applied',
    format: 'single-choice',
    prompt:
      'You are scoping a multi-component healthcare application combining an API orchestrator, a Claude Code task, and an MCP server touching patient records. What must you verify across ALL components before finalizing scope for a regulated review?',
    options: [
      {
        id: 'A',
        text: 'Only verify that the entry-point API uses TLS; downstream components automatically inherit the orchestrator’s compliance certifications.',
        rationale:
          'Compliance eligibility, residency, and audit controls do NOT automatically carry across separate deployment components.',
      },
      {
        id: 'B',
        text: 'Confirm HIPAA BAA eligibility solely for the MCP server because only that server queries the patient database directly.',
        rationale:
          'Every component that processes protected patient data—including orchestration and agentic tasks—must satisfy residency, ZDR, and HIPAA BAA eligibility.',
      },
      {
        id: 'C',
        text: 'Turn off audit logging in healthcare workflows so logs never capture which component handled a request.',
        rationale:
          'Audit logging (what data was touched, under what identity, and what action occurred) is mandatory for regulated reviews.',
      },
      {
        id: 'D',
        text: 'Justify audit logging, data-residency decisions (typically Bedrock or Vertex AI for regional residency), and permission controls across the full application, and confirm ZDR and HIPAA BAA eligibility per component against the Anthropic Trust Center and platform.claude.com.',
        rationale:
          'Matches S14 verbatim: regulated reviews inspect audit logs, residency, permissions, and per-component ZDR / HIPAA BAA eligibility verified against official Anthropic sources before scoping.',
      },
    ],
    correctOptionIds: ['D'],
    explanation:
      'A regulated review evaluates the entire connected workflow, not individual silos. Verify audit logging, regional residency, least-privilege controls, and per-component ZDR / HIPAA BAA eligibility against official documentation during scoping.',
    relatedLabId: 'lab-21',
  },
  {
    id: 'm5-s15-q1',
    moduleId: 'm5',
    screenId: 'm5-s15',
    topicCluster: 'Trust Boundaries',
    difficulty: 'production-edge',
    format: 'single-choice',
    prompt:
      'In the S15 Watch Out pairing session ("The seam nobody marked as a boundary"), Dev A argues the wired app is safe because all three components passed their own isolated test suites. Why did Dev B flag an active prompt-injection vulnerability?',
    options: [
      {
        id: 'A',
        text: 'Because unit tests are invalid unless executed inside an Amazon Bedrock VPC.',
        rationale:
          'The issue is not where unit tests ran; isolated component tests simply do not enforce controls across seams.',
      },
      {
        id: 'B',
        text: 'Because trust does not carry over from a component that passed isolated tests to the seam leaving it—passing customer page content fetched by Claude Code straight into the next prompt lets attacker instructions execute across the unmarked seam.',
        rationale:
          'S15’s core lesson: content fetched from an external source is untrusted the moment it leaves the fetching component, and connecting verified parts without seam-level controls leaves an open path for steered actions.',
      },
      {
        id: 'C',
        text: 'Because Claude Code tasks are never permitted to fetch external URLs inside multi-component applications.',
        rationale:
          'Claude Code tasks can fetch external content as long as the seam receiving it explicitly treats that content as untrusted data.',
      },
      {
        id: 'D',
        text: 'Because Dev A omitted a JSON schema wrapper around the system prompt.',
        rationale:
          'Formatting the system prompt as JSON does not create a boundary control on untrusted fetched content.',
      },
    ],
    correctOptionIds: ['B'],
    explanation:
      'A component that is trusted in isolation does not make the seam leaving it trustworthy. The seam nobody identifies and controls is the exact seam a steered action crosses.',
    relatedLabId: 'lab-21',
  },
  {
    id: 'm5-s14-q4',
    moduleId: 'm5',
    screenId: 'm5-s14',
    topicCluster: 'Trust Boundaries',
    difficulty: 'foundational',
    format: 'single-choice',
    prompt:
      'In a multi-component Claude application, what precisely defines a trust boundary?',
    options: [
      {
        id: 'A',
        text: 'The corporate perimeter firewall separating office networks from the public internet.',
        rationale:
          'Network firewalls are only one layer; in multi-component Claude apps, boundaries exist inside the application wherever data or instructions cross between components.',
      },
      {
        id: 'B',
        text: 'A monthly token budget cap configured on an API key to control cloud spend.',
        rationale:
          'Budget caps govern cost and throughput, not trust boundaries between components.',
      },
      {
        id: 'C',
        text: 'Every seam where data or instructions move from one deployment environment or component to another, requiring explicit data-vs-instruction and access controls regardless of how each component behaves on its own.',
        rationale:
          'Matches S14 and the S19B glossary: every handoff between components is a trust boundary where untrusted content must be treated as data and identity/access must be explicitly scoped.',
      },
      {
        id: 'D',
        text: 'The markdown delimiter separating user turns from assistant turns in a conversation log.',
        rationale:
          'Transcript formatting is not an application-level trust boundary across deployment environments.',
      },
    ],
    correctOptionIds: ['C'],
    explanation:
      'Whenever data, identity, secrets, or untrusted content moves from one component or deployment environment to another, mark that seam as a trust boundary and enforce an explicit control there.',
    relatedLabId: 'lab-21',
  },

  // =========================================================================
  // CLUSTER 7: CUMULATIVE & WRAP-UP (m5-s17, m5-s18 | lab-21)
  // =========================================================================
  {
    id: 'm5-native-cum1',
    moduleId: 'm5',
    screenId: 'm5-s17',
    topicCluster: 'Cumulative & Wrap-up',
    isNativeCourseItem: true,
    difficulty: 'production-edge',
    format: 'multi-choice',
    prompt:
      'Cumulative Task (S17 — Diagnose): Below is a packaged code-review accelerator deployed for a regulated AWS customer. It contains THREE planted defects—one in packaging, one in deployment/versioning, and one in trust boundaries. Select all THREE defects.',
    codeSnippet: {
      language: 'python',
      filename: 'shipped_deployment.py',
      code: `# Packaged code-review accelerator, deployed for a regulated AWS customer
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
next_call(input=fetched)`,
    },
    options: [
      {
        id: 'A',
        text: 'Packaging defect: repo_path="/home/acme/checkout" is hardcoded inside build_agent() instead of exposed as a parameter.',
        rationale:
          'Hardcoding a customer-specific repo path inside the agent builder prevents reuse without editing the core function.',
      },
      {
        id: 'B',
        text: 'Platform defect: deploying to platform="amazon_bedrock" with identity=aws_role_arn is invalid for a regulated AWS customer.',
        rationale:
          'Amazon Bedrock with an AWS IAM role ARN is actually the correct platform and identity choice for a regulated AWS customer.',
      },
      {
        id: 'C',
        text: 'Deployment & versioning defect: model="opus" uses a moving alias instead of a pinned full Bedrock model ID, and deploy() retains no previous pinned version for rollback.',
        rationale:
          'An unpinned alias turns upstream updates into silent production changes, and omitting version retention removes any rollback target.',
      },
      {
        id: 'D',
        text: 'Trust-boundary defect: fetched content from code_task.run() is passed directly into next_call(input=fetched) without wrapping it as untrusted data.',
        rationale:
          'External page content is untrusted at the seam leaving the Claude Code task; passing it raw allows injected instructions to execute in the next call.',
      },
      {
        id: 'E',
        text: 'Tooling defect: an accelerator agent cannot bundle both read_file and run_linter in the same tools list.',
        rationale:
          'Bundling the agent’s read-only and linting tool schemas in the Agent Template is standard and completely valid.',
      },
    ],
    correctOptionIds: ['A', 'C', 'D'],
    explanation:
      'All three layers must hold together: parameterize customer-specific values (packaging), pin the full platform model ID and retain the prior snapshot (deployment/versioning), and wrap fetched content as data across seams (trust boundaries).',
    relatedLabId: 'lab-21',
  },
  {
    id: 'm5-native-cum2',
    moduleId: 'm5',
    screenId: 'm5-s18',
    topicCluster: 'Cumulative & Wrap-up',
    isNativeCourseItem: true,
    difficulty: 'production-edge',
    format: 'fill-blank-code',
    prompt:
      'Cumulative Task (S18 — Assemble & Verify): Complete all five blanks to transform the broken deployment from S17 into a reusable, pinned, rollback-safe, boundary-hardened, eval-gated production release on Amazon Bedrock.',
    codeSnippet: {
      language: 'python',
      filename: 'corrected_deployment.py',
      code: `def build_agent(<BLANK 1>):  # parameterized for reuse
    return Agent(
        model=<BLANK 2>,  # pinned full Bedrock model ID
        system_prompt=SYSTEM_PROMPT,
        repo_path=repo_path,  # set per engagement
        tools=[read_file, run_linter],
    )

deploy(
    platform="amazon_bedrock",
    identity=aws_role_arn,
    <BLANK 3>,  # rollback target kept
)

fetched = code_task.run(fetch_url=customer_page)
next_call(input=<BLANK 4>)  # untrusted -> data, not instructions

# verify before promoting: gate the version through the bundled eval
<BLANK 5>`,
    },
    codeBlanks: [
      {
        id: 'cum-blank-1',
        label: 'BLANK 1 — Parameterize build_agent for reuse',
        options: [
          'repo_path',
          'repo_path="/home/acme/checkout"',
          'model="opus"',
          'aws_role_arn',
        ],
        correctOption: 'repo_path',
        rationale:
          'Accepting repo_path as a parameter lets every new engagement configure the target repository cleanly without editing build_agent.',
      },
      {
        id: 'cum-blank-2',
        label: 'BLANK 2 — Pinned full Bedrock model ID',
        options: [
          '"opus"',
          '"claude-opus-latest"',
          '"us.anthropic.claude-opus-4-8"',
          '"bedrock-default"',
        ],
        correctOption: '"us.anthropic.claude-opus-4-8"',
        rationale:
          'Bedrock requires the full pinned model ID with the anthropic. prefix format (e.g., "us.anthropic.claude-opus-4-8") rather than a moving alias.',
      },
      {
        id: 'cum-blank-3',
        label: 'BLANK 3 — Preserve rollback target on deploy()',
        options: [
          'retain_previous_pinned_version=True',
          'retain_previous_pinned_version=False',
          'allow_alias_drift=True',
          'auto_hotfix_parser=True',
        ],
        correctOption: 'retain_previous_pinned_version=True',
        rationale:
          'Retaining the prior pinned snapshot guarantees that any regression can be rolled back cleanly rather than hotfixed under fire.',
      },
      {
        id: 'cum-blank-4',
        label: 'BLANK 4 — Close the multi-component trust boundary',
        options: [
          'fetched',
          'run_as_instructions(fetched)',
          'treat_as_data(fetched)',
          'trust_verified_component(fetched)',
        ],
        correctOption: 'treat_as_data(fetched)',
        rationale:
          'Wrapping external fetched content in treat_as_data(fetched) enforces the seam boundary so untrusted text is never interpreted as agent instructions.',
      },
      {
        id: 'cum-blank-5',
        label: 'BLANK 5 — Gate promotion on the bundled eval suite',
        options: [
          'assert eval_suite.run(model="us.anthropic.claude-opus-4-8") >= baseline_score',
          'assert build_agent("/home/acme/checkout") is not None',
          'assert laptop_latency_ms < 200',
          'assert model_alias == "opus"',
        ],
        correctOption:
          'assert eval_suite.run(model="us.anthropic.claude-opus-4-8") >= baseline_score',
        rationale:
          'Gating promotion on the bundled eval suite against a pinned baseline score verifies the candidate snapshot before it goes live.',
      },
    ],
    explanation:
      'A deployable, auditable accelerator unites all five Module 5 pillars: parameterized configuration, pinned platform-specific model IDs, retained rollback snapshots, explicit seam boundaries, and eval-gated promotion.',
    relatedLabId: 'lab-21',
  },
  {
    id: 'm5-s18-q1',
    moduleId: 'm5',
    screenId: 'm5-s18',
    topicCluster: 'Cumulative & Wrap-up',
    difficulty: 'production-edge',
    format: 'single-choice',
    prompt:
      'Your team has finished an engagement whose multi-component Claude workflow passes all demo tests. You now want to (1) reuse it across future regulated EU banking clients and (2) contribute its core escalation pattern back to the Claude Cookbook. Which end-to-end execution sequence honors every Module 5 principle?',
    options: [
      {
        id: 'A',
        text: 'Push the full engagement repo straight to the Claude Cookbook, keep model="sonnet" so future banks receive automatic upgrades, and rely on each component’s unit tests to prove seam safety.',
        rationale:
          'Fails four pillars simultaneously: channel mismatch + uncleared IP in the Cookbook, unpinned moving alias in production, and unmarked trust boundaries between components.',
      },
      {
        id: 'B',
        text: 'Wait six months to see if another bank asks for the agent before parameterizing it, choose the First-Party API based on laptop latency, and give the MCP server full database access to prevent permission errors.',
        rationale:
          'Violates packaging-while-fresh, regional latency measurement, EU residency compliance, and least-privilege containment.',
      },
      {
        id: 'C',
        text: 'Skip requirements documentation to move faster into Build, open the Cookbook PR before legal checks client IP ownership, and patch any future model drift with parser hotfixes.',
        rationale:
          'Skips lifecycle phase gates, violates pre-review IP clearance, and replaces pinned rollback discipline with reactive hotfixes.',
      },
      {
        id: 'D',
        text: 'While fresh, parameterize customer values + document assumptions + bundle eval and audit logs; clear IP rights and strip the escalation pattern into a focused Cookbook PR with runnable example, test, and assumptions; for each EU bank, capture residency/latency/identity upfront, deploy pinned snapshots with rollback retention on their certified EU cloud (Bedrock/Vertex), gate upgrades on the eval, and enforce least privilege + treat_as_data at every seam.',
        rationale:
          'Synthesizes the complete Module 5 arc: packaging while fresh, rights-cleared verifiable contribution, requirements-driven cloud placement, pinned + eval-gated rollouts, and seam-level boundary enforcement.',
      },
    ],
    correctOptionIds: ['D'],
    explanation:
      'The recurring throughline of Module 5: the moment code starts working is where the real engineering work begins—making it reusable, verifiable by maintainers, pinned and defensible in production, and bounded under security audit.',
    relatedLabId: 'lab-21',
  },
];
