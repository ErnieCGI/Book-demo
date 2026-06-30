const { spawn } = require("node:child_process");
const path = require("node:path");

const rootDir = path.resolve(__dirname, "..");
const sharedEnv = {
  ...process.env
};

function runProcess(name, command, args, cwd) {
  const child = spawn(command, args, {
    cwd,
    env: sharedEnv,
    shell: true,
    stdio: "pipe"
  });

  child.stdout.on("data", (data) => {
    process.stdout.write(`[${name}] ${data}`);
  });

  child.stderr.on("data", (data) => {
    process.stderr.write(`[${name}] ${data}`);
  });

  child.on("exit", (code) => {
    process.stdout.write(`[${name}] exited with code ${code}\n`);
  });

  return child;
}

if (sharedEnv.NODE_EXTRA_CA_CERTS) {
  process.stdout.write(`[dev] Using NODE_EXTRA_CA_CERTS=${sharedEnv.NODE_EXTRA_CA_CERTS}\n`);
} else {
  process.stdout.write("[dev] NODE_EXTRA_CA_CERTS is not set. OpenAI TLS issues may continue until a trusted CA path is configured.\n");
}

const backend = runProcess(
  "backend",
  "npm",
  ["run", "start"],
  path.join(rootDir, "backend")
);

const frontend = runProcess(
  "frontend",
  "npm",
  ["run", "dev"],
  path.join(rootDir, "frontend")
);

function shutdown() {
  backend.kill();
  frontend.kill();
  process.exit();
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
