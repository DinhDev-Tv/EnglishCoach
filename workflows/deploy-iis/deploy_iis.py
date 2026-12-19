import json

reason = str(args.get("reason") or "antigravity-workflow")
be_port = int(args.get("bePort") or 18401)
iis_port = int(args.get("iisPort") or 8080)
iis_api_port = int(args.get("iisApiPort") or 8081)
api_base_url = str(args.get("apiBaseUrl") or "").strip()

phase("1. Prepare Full-Stack IIS Deploy Command")
cmd_parts = [
    "npm run workflow:deploy-iis --",
    f'--reason="{reason}"',
    f"--be-port={be_port}",
    f"--iis-port={iis_port}",
    f"--iis-api-port={iis_api_port}",
]
if api_base_url:
    cmd_parts.append(f'--api-base-url="{api_base_url}"')
command = " ".join(cmd_parts)
log(f"Running: {command}")

phase("2. Execute 5-Phase FE+BE IIS Deploy Pipeline")
output = await call_tool(
    "run_command",
    CommandLine=command,
    WaitMsBeforeAsync=10000,
    toolSummary="Run full-stack deploy-iis workflow",
)
log(output)

phase("3. Read Workflow Report")
report_raw = await call_tool(
    "read_file",
    Path="d:\\Project\\English\\deploy\\last-workflow-run.json",
)
log(report_raw)
json.loads(report_raw) if report_raw.strip().startswith("{") else {"raw": report_raw}
