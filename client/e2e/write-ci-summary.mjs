import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const outputDir = 'test-results';
mkdirSync(outputDir, { recursive: true });

const counts = {
  passed: 0,
  failed: 0,
  skipped: 0,
  timedOut: 0,
  interrupted: 0,
  other: 0,
};

function visitSuite(suite) {
  for (const spec of suite.specs ?? []) {
    for (const test of spec.tests ?? []) {
      const finalResult = test.results?.at(-1);
      const status = finalResult?.status ?? test.expectedStatus ?? 'other';
      if (Object.hasOwn(counts, status)) counts[status] += 1;
      else counts.other += 1;
    }
  }
  for (const child of suite.suites ?? []) visitSuite(child);
}

let resultsAvailable = false;
const resultsPath = `${outputDir}/results.json`;

if (existsSync(resultsPath)) {
  try {
    const report = JSON.parse(readFileSync(resultsPath, 'utf8'));
    for (const suite of report.suites ?? []) visitSuite(suite);
    resultsAvailable = true;
  } catch (error) {
    console.error('Could not parse the Playwright JSON report:', error.message);
  }
}

const manifest = {
  repository: process.env.GITHUB_REPOSITORY ?? 'local',
  branch: process.env.GITHUB_REF_NAME ?? 'local',
  commit: process.env.GITHUB_SHA ?? 'unknown',
  runId: process.env.GITHUB_RUN_ID ?? null,
  runAttempt: process.env.GITHUB_RUN_ATTEMPT ?? null,
  runUrl:
    process.env.GITHUB_SERVER_URL && process.env.GITHUB_REPOSITORY && process.env.GITHUB_RUN_ID
      ? `${process.env.GITHUB_SERVER_URL}/${process.env.GITHUB_REPOSITORY}/actions/runs/${process.env.GITHUB_RUN_ID}`
      : null,
  targetBaseUrl: process.env.E2E_BASE_URL ?? 'https://pascohub.vercel.app',
  generatedAt: new Date().toISOString(),
  resultsAvailable,
  counts,
};

writeFileSync(`${outputDir}/run-manifest.json`, `${JSON.stringify(manifest, null, 2)}\n`);

const summary = [
  '## PascoBooks public browser smoke',
  '',
  `- **Target:** ${manifest.targetBaseUrl}`,
  `- **Branch:** ${manifest.branch}`,
  `- **Commit:** ${manifest.commit}`,
  `- **Results available:** ${resultsAvailable ? 'yes' : 'no'}`,
  '',
  '| Result | Count |',
  '| --- | ---: |',
  `| Passed | ${counts.passed} |`,
  `| Failed | ${counts.failed + counts.timedOut + counts.interrupted + counts.other} |`,
  `| Skipped | ${counts.skipped} |`,
  '',
  'The downloadable workflow artifact contains the HTML report, JUnit and JSON results, run manifest, and failure evidence when produced.',
  '',
  'This job performs anonymous, read-only public-site checks. It does not log in, upload, vote, report, delete, or change production data.',
  '',
].join('\n');

if (process.env.GITHUB_STEP_SUMMARY) {
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary);
} else {
  process.stdout.write(summary);
}
