# Security Policy

## Supported Versions

The latest version on the default branch (`main`) is actively maintained and supported for security updates. Older commits are not supported.

## Reporting a Vulnerability

Report suspected vulnerabilities privately. Do not disclose sensitive details in public issues, pull requests, or discussions before a fix is ready.

Use [GitHub Security Advisories](https://github.com/tuen-ai/roster-dashboard/security/advisories/new) on this repository. If private reporting is unavailable, open a minimal issue that requests private contact and does not include vulnerability details.

Please include:

- A description of the issue and its impact
- Steps to reproduce
- Affected files, and the commit or version if known

Expect an initial response within 7 days. We will confirm whether the report is accepted and coordinate any public disclosure after a fix is ready.

## Scope

This project is a client-side browser tool. Users upload roster and attendance spreadsheets (`.xlsx` and `.csv`); the files are parsed and compared locally in the browser. The repository does not include an application server that stores or processes those files.

Reports in scope include:

- Cross-site scripting (XSS) when rendering parsed spreadsheet or attendance data
- Spreadsheet or CSV formula injection in displayed results or exported files
- Unsafe parsing of user-uploaded spreadsheets or CSV files
- Vulnerabilities in dependencies that affect this application

Issues that require a compromised browser or operating system, or that assume a server, account system, or hosted backend this repository does not provide, are out of scope.
