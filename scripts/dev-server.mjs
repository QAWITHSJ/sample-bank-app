import { spawn } from 'node:child_process';
import process from 'node:process';

const isWindows = process.platform === 'win32';
const npmCommand = isWindows ? 'npm.cmd' : 'npm';

function launch(command, args) {
  return spawn(command, args, {
    stdio: 'inherit',
    shell: false,
  });
}

const server = launch(npmCommand, ['run', 'server']);
const client = launch(npmCommand, ['run', 'client']);

function shutdown(signal) {
  if (!server.killed) server.kill(signal);
  if (!client.killed) client.kill(signal);
  process.exit(0);
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

server.on('exit', (code) => {
  if (client.exitCode === null) client.kill('SIGTERM');
  process.exit(code ?? 1);
});

client.on('exit', (code) => {
  if (server.exitCode === null) server.kill('SIGTERM');
  process.exit(code ?? 1);
});
