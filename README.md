# Life Ledger

個人用の日本語PWA。開発方針は [AGENTS.md](AGENTS.md) を参照。

## 初期設定
V4.1.1のZIPを展開し、index.html、manifest.json、sw.js、3個のPNGアイコンをリポジトリ直下に登録する。個人データやバックアップは登録しない。
GitHub Settings → Pages → Source → GitHub Actions を選択する。
PRの検証が成功し、本人が承認・マージした後にmainから公開する。
公開予定: https://hotuma.github.io/Liferedger/

## 検証
Node.js 22以上で `node --test tests/smoke.test.cjs` を実行する。構文・必須ファイル検証のみであり、実機テストの代替ではない。

## 更新・復元
同じURLと保存キーを維持する。公開前にJSONバックアップを取得し、データ移行を検証する。問題時は既知の正常コミットをrevertするPRを作成する。PWAのキャッシュ更新とデータ互換性は別途検証する。
