# V4.1.3 Windows preview (not release approval)
Download the feature branch ZIP, extract it, run preview-windows.cmd with Python 3 installed, then open http://127.0.0.1:8765/index.html in Edge or Chrome. Use fictional records only. This origin is separate from production GitHub Pages. Do not import real backups. If port 8765 is already in use, stop and report it. Keep the terminal open. Close it to stop the server.

## Acceptance checks
1. Record a fictional experience, wait for save acknowledgement, reload, verify the record.
2. Export JSON, add a second fictional record, restore the first backup, verify count and text after reload.
3. Export rescue JSON; verify a file is downloaded (do not upload private data).
4. After service worker installation, use browser developer tools offline mode and reload; verify record remains.
5. Report browser, pass/fail, and any confusing UI. No real diary or backup needed.

## Release blockers
This is an isolated usability preview, not a production candidate. Conflict recovery selection, full restore validation, coordinated update approval/rollback, real quota recovery, and iPhone Safari tests remain incomplete. Do not merge or deploy to production. Browser CI at c07a42b37deddc7b4608190f2c607826f1baf474 passed (run 53316023968). Windows launcher has not been executed by the developer.
