'use strict';

const fs = require('node:fs');
const path = require('node:path');

const n8nRoot = path.dirname(require.resolve('n8n/package.json'));
const n8nBin = path.join(n8nRoot, 'bin', 'n8n');

// Ensure n8n resolves modules and executes the start command when launched via LiteSpeed lsnode.js
process.argv = [process.argv[0], n8nBin, 'start'];

if (process.env.PORT && /^\d+$/.test(process.env.PORT) && !process.env.N8N_PORT) {
	process.env.N8N_PORT = process.env.PORT;
}

if (process.env.N8N_USER_FOLDER) {
	fs.mkdirSync(process.env.N8N_USER_FOLDER, { recursive: true });
}

// LiteSpeed lsnode.js permits only one http.Server.listen() call per process;
// TaskRunnerModule starts a second HTTP broker server on 5679 which lsnode.js ignores and hangs startup.
const { Container } = require(require.resolve('@n8n/di', { paths: [n8nRoot] }));
const { GlobalConfig, TaskRunnersConfig } = require(require.resolve('@n8n/config', {
	paths: [n8nRoot],
}));
Container.get(TaskRunnersConfig).enabled = false;
Container.get(GlobalConfig).taskRunners.enabled = false;

require(n8nBin);
