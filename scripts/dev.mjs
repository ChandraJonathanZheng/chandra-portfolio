// Run React + .NET together. Requires frontend npm ci and the .NET 10 SDK.
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const args = process.argv.slice(2);
const portIndex = args.indexOf('--port');
const vitePort = portIndex >= 0 ? args[portIndex + 1] : process.env.PORT || process.env.VITE_PORT || '5173';
const apiPort = process.env.API_PORT || '8080';
const viteHost = process.env.VITE_HOST || '127.0.0.1';
const apiUrl = `http://127.0.0.1:${apiPort}`;
const children = [];
let stopping = false;

function stop(code = 0) {
  if (stopping) return;
  stopping = true;
  for (const child of children) child.kill('SIGTERM');
  setTimeout(() => process.exit(code), 800);
}

function start(command, commandArgs, cwd, env) {
  const child = spawn(command, commandArgs, { cwd, env, stdio: 'inherit' });
  children.push(child);
  child.on('error', (error) => { console.error(error.message); stop(1); });
  child.on('exit', (code) => { if (!stopping) stop(code || 0); });
  return child;
}

process.on('SIGINT', () => stop());
process.on('SIGTERM', () => stop());

start(process.env.DOTNET_COMMAND || 'dotnet', [
  'run', '--project', join(root, 'backend/Portfolio.Api.csproj'),
  '--no-launch-profile', '--urls', apiUrl,
], root, {
  ...process.env,
  ASPNETCORE_ENVIRONMENT: 'Development',
  Portfolio__ContentPath: join(root, 'content/portfolio.json'),
});

// Wait for actual DB readiness before opening the UI.
let ready = false;
for (let attempt = 0; attempt < 150 && !stopping; attempt += 1) {
  try {
    ready = (await fetch(`${apiUrl}/health`, { signal: AbortSignal.timeout(1000) })).ok;
  } catch { /* .NET can still be compiling. */ }
  if (ready) break;
  await new Promise((resolve) => setTimeout(resolve, 400));
}
if (!ready) {
  if (!stopping) console.error('The API did not start. Check the .NET output above.');
  stop(1);
} else if (!stopping) {
  start(process.execPath, [join(root, 'frontend/node_modules/vite/bin/vite.js'), '--host', viteHost, '--port', vitePort, '--strictPort'], join(root, 'frontend'), {
    ...process.env,
    VITE_API_PROXY_TARGET: apiUrl,
  });
}
