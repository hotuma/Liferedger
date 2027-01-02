# V4.1.3 storage validation

Draft only. IndexedDB mirror retains ll41. Current prototype prefers legacy data when both differ; this can overwrite newer IndexedDB data after a legacy quota failure. Do not release until conflict resolution, durable commit acknowledgement, startup failure handling, multi-tab concurrency and rollback are tested and corrected.

Acceptance: migrate synthetic legacy data without deletion; compare all fields; simulate quota and aborted transaction; verify latest data after restart; test draft and restore; test offline and iPhone home-screen PWA; verify safe update and rollback. Never use private diary fixtures. No paid APIs. No production merge before approval.

## Second iteration
Divergent snapshots now stop automatic writes; transaction compare-and-write and completion acknowledgement added. Not tested. Remaining release blockers: explicit recovery/export of both snapshots, UI success messages independent of transaction completion, fallback and quota recovery, multi-tab and restart tests, backup/restore and PWA update tests. Do not merge.
