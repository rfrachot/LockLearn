// Starts the drawing playground: the local evaluator and its page, together.
// Development only. `--models <file>` goes to the evaluator; other arguments go
// to the page server, for instance `npm run playground -- --host 0.0.0.0` to
// try from a tablet.
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const frontend = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const root = resolve(frontend, "..");
// The CI runners share the development machine and use this port.
const RESERVED_PORT = "4173";

function pythonCommand() {
  if (process.env.LOCKLEARN_PYTHON) return process.env.LOCKLEARN_PYTHON;
  const local = [
    join(root, ".venv", "bin", "python"),
    join(root, ".venv", "Scripts", "python.exe"),
  ].find((candidate) => existsSync(candidate));
  return local ?? (process.platform === "win32" ? "python" : "python3");
}

function option(args, name) {
  const index = args.indexOf(name);
  return index === -1 ? undefined : args[index + 1];
}

const pageArguments = process.argv.slice(2);
const evaluatorArguments = [];
const models = option(pageArguments, "--models");
if (models !== undefined) {
  pageArguments.splice(pageArguments.indexOf("--models"), 2);
  // npm runs this script from the frontend folder: resolve from where the user was.
  evaluatorArguments.push("--models", resolve(process.env.INIT_CWD ?? process.cwd(), models));
}
if (option(pageArguments, "--host") === undefined) pageArguments.push("--host", "127.0.0.1");
if (option(pageArguments, "--port") === undefined) pageArguments.push("--port", "4180");
if (option(pageArguments, "--port") === RESERVED_PORT) {
  console.error(`Port ${RESERVED_PORT} is reserved for the CI runners: choose another one.`);
  process.exit(1);
}

const shownHost = option(pageArguments, "--host");
console.log(
  `Drawing playground: open http://${shownHost === "0.0.0.0" ? "<this machine>" : shownHost}:${option(
    pageArguments,
    "--port",
  )}/playground/ once both servers are ready. Ctrl+C stops both.`,
);

const python = pythonCommand();
const children = [
  spawn(python, [join(root, "scripts", "drawing_playground.py"), ...evaluatorArguments], {
    cwd: root,
    stdio: "inherit",
  }),
  spawn(
    process.execPath,
    [join(frontend, "node_modules", "vite", "bin", "vite.js"), ...pageArguments],
    { cwd: frontend, stdio: "inherit" },
  ),
];
const [evaluator, page] = children;

let stopping = false;
function stop(code) {
  if (stopping) return;
  stopping = true;
  for (const child of children) {
    if (child.exitCode === null && child.signalCode === null) child.kill("SIGTERM");
  }
  process.exitCode = code;
}

evaluator.on("error", (error) => {
  console.error(`Cannot start the evaluator with "${python}": ${error.message}`);
  console.error("Set LOCKLEARN_PYTHON to a Python 3.11 or newer interpreter.");
  stop(1);
});
evaluator.on("exit", (code) => {
  if (!stopping) console.error("The evaluator stopped: the page cannot work without it.");
  stop(code ?? 1);
});
page.on("error", (error) => {
  console.error(`Cannot start the page server: ${error.message}. Run "npm install" first.`);
  stop(1);
});
page.on("exit", (code) => stop(code ?? 0));
for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => stop(0));
