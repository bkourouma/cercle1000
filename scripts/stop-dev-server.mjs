import { execFileSync } from "node:child_process";

const port = Number.parseInt(process.argv[2] ?? "3001", 10);
const repoPath = process.cwd().replaceAll("/", "\\").toLowerCase();
const currentPid = process.pid;

function run(command, args) {
  try {
    return execFileSync(command, args, {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
      windowsHide: true
    });
  } catch {
    return "";
  }
}

function getListeningPids(targetPort) {
  const output = run("netstat", ["-ano"]);
  const pids = new Set();

  for (const line of output.split(/\r?\n/)) {
    const parts = line.trim().split(/\s+/);
    if (parts.length < 5 || parts[0] !== "TCP" || parts[3] !== "LISTENING") {
      continue;
    }

    if (parts[1].endsWith(`:${targetPort}`)) {
      pids.add(Number.parseInt(parts[4], 10));
    }
  }

  return pids;
}

function getNodeProcesses() {
  const query = [
    "$ErrorActionPreference='SilentlyContinue';",
    "Get-CimInstance Win32_Process -Filter \"name = 'node.exe'\" |",
    "Select-Object ProcessId,CommandLine |",
    "ConvertTo-Json -Compress"
  ].join(" ");
  const output = run("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", query]);

  if (!output.trim()) {
    return [];
  }

  try {
    const parsed = JSON.parse(output);
    return Array.isArray(parsed) ? parsed : [parsed];
  } catch {
    return [];
  }
}

if (process.platform !== "win32") {
  process.exit(0);
}

const listeningPids = getListeningPids(port);
const pidsToStop = new Set();

for (const processInfo of getNodeProcesses()) {
  const pid = Number(processInfo.ProcessId);
  const commandLine = String(processInfo.CommandLine ?? "");
  const normalizedCommand = commandLine.replaceAll("/", "\\").toLowerCase();

  if (!pid || pid === currentPid) {
    continue;
  }

  const isRepoProcess = normalizedCommand.includes(repoPath);
  const isNextDev = normalizedCommand.includes("\\next\\dist\\bin\\next") && normalizedCommand.includes(" dev");
  const isNextStartServer = normalizedCommand.includes("\\next\\dist\\server\\lib\\start-server.js");
  const ownsDevPort = listeningPids.has(pid);

  if (isRepoProcess && (isNextDev || isNextStartServer || ownsDevPort)) {
    pidsToStop.add(pid);
  }
}

for (const pid of pidsToStop) {
  run("taskkill.exe", ["/PID", String(pid), "/T", "/F"]);
}

if (pidsToStop.size > 0) {
  console.log(`[dev] Ancien serveur Cercle1000 arrete sur le port ${port}.`);
}
