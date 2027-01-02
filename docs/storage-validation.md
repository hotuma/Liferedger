# V4.1.3 storage validation

Draft only. IndexedDB mirror retains ll41. Current prototype prefers legacy data when both differ; this can overwrite newer IndexedDB data after a legacy quota failure. Do not release until conflict resolution, durable commit acknowledgement, startup failure handling, multi-tab concurrency and rollback are tested and corrected.

Acceptance: migrate synthetic legacy data without deletion; compare all fields; simulate quota and aborted transaction; verify latest data after restart; test draft and restore; test offline and iPhone home-screen PWA; verify safe update and rollback. Never use private diary fixtures. No paid APIs. No production merge before approval.

## Second iteration
Divergent snapshots now stop automatic writes; transaction compare-and-write and completion acknowledgement added. Not tested. Remaining release blockers: explicit recovery/export of both snapshots, UI success messages independent of transaction completion, fallback and quota recovery, multi-tab and restart tests, backup/restore and PWA update tests. Do not merge.

## Third iteration
CI now runs all tests on the storage branch without deployment. Recovery export bundles legacy, IndexedDB and working snapshots without modifying either store. Bundle is not a normal restore file. Browser tests, recovery selection and restore validation remain required; CI result not yet verified.

## Fourth iteration
Restore validates basic shape and awaits commit. Guarded retry and action acknowledgement added. Service worker no longer forces activation or claims clients. Existing network-first navigation can still load new HTML; coordinated version pinning, update UI, rollback, full snapshot validation, rescue restore, quota and real-browser tests remain release blockers. Prior CI run 53309826712 succeeded; new changes unverified.

## Update and rollback policy
Existing six browser tests passed at 65afe3451df2723d20bbb2d6ea34530df2ee3786 (run 53322780262). A real waiting-worker approval/cancellation test is added; result pending. Never roll back to 4.1.1 directly after IndexedDB writes: the old app can change only the legacy mirror. Roll back by publishing a reviewed compatible build with a fresh cache identifier and the same storage schema and conflict safeguards. Preserve/export current snapshots before activation; do not restore an older backup automatically. First upgrade from the old worker, concurrent clients, update timeout, and actual rollback rehearsal remain release blockers.
