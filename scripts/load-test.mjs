import fs from 'node:fs';
import path from 'node:path';

const baseUrl = (process.env.BASE_URL || 'http://localhost:3000').replace(/\/$/, '');
const requestCount = Number.parseInt(process.env.LOAD_REQUESTS || '200', 10);
const concurrency = Number.parseInt(process.env.LOAD_CONCURRENCY || '10', 10);
const mode = (process.env.LOAD_MODE || 'full').toLowerCase();

if (!Number.isInteger(requestCount) || requestCount < 1) {
  throw new Error('LOAD_REQUESTS must be a positive integer.');
}

if (!Number.isInteger(concurrency) || concurrency < 1) {
  throw new Error('LOAD_CONCURRENCY must be a positive integer.');
}

if (!['read', 'full'].includes(mode)) {
  throw new Error('LOAD_MODE must be read or full.');
}

const datasetPath = path.join(process.cwd(), 'src', 'data', 'highTrafficWorkloads.json');
const workloads = JSON.parse(fs.readFileSync(datasetPath, 'utf8'));

const durations = [];
const statusCounts = new Map();
let failures = 0;

function countStatus(status) {
  statusCounts.set(status, (statusCounts.get(status) || 0) + 1);
}

function percentile(values, fraction) {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.ceil(sorted.length * fraction) - 1];
}

async function timedFetch(url, options) {
  const started = performance.now();
  try {
    const response = await fetch(url, options);
    const duration = performance.now() - started;
    durations.push(duration);
    countStatus(response.status);
    if (!response.ok) failures++;
    await response.arrayBuffer();
  } catch {
    durations.push(performance.now() - started);
    failures++;
  }
}

async function makeRequest(index) {
  const routeIndex = index % 3;
  if (routeIndex === 0) {
    await timedFetch(`${baseUrl}/`);
  } else if (routeIndex === 1) {
    await timedFetch(`${baseUrl}/analyzer`);
  } else if (mode === 'full') {
    const workload = {
      ...workloads[index % workloads.length],
      id: `load_${index}_${Date.now()}`,
    };
    await timedFetch(`${baseUrl}/api/reports`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ workloads: [workload] }),
    });
  } else {
    await timedFetch(`${baseUrl}/results`);
  }
}

console.log(`Running ${mode} load test: ${requestCount} requests, ${concurrency} at a time`);
console.log(`Target: ${baseUrl}`);

const started = performance.now();
let nextIndex = 0;

async function worker() {
  while (nextIndex < requestCount) {
    const current = nextIndex++;
    await makeRequest(current);
  }
}

await Promise.all(Array.from({ length: Math.min(concurrency, requestCount) }, worker));

const elapsed = performance.now() - started;
const seconds = elapsed / 1000;
const statusSummary = [...statusCounts.entries()]
  .sort(([a], [b]) => a - b)
  .map(([status, count]) => `${status}: ${count}`)
  .join(', ');

console.log('');
console.log(`Completed: ${requestCount}`);
console.log(`Failures: ${failures}`);
console.log(`Status: ${statusSummary || 'none'}`);
console.log(`Elapsed: ${seconds.toFixed(2)}s`);
console.log(`Throughput: ${(requestCount / seconds).toFixed(1)} req/s`);
console.log(`Average: ${(durations.reduce((sum, value) => sum + value, 0) / durations.length).toFixed(1)}ms`);
console.log(`P95: ${percentile(durations, 0.95).toFixed(1)}ms`);
