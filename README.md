# farmers-bot

大学サークル向け Discord Bot。Cloudflare Workers 上で動作し、部費管理・参加申請・各種コマンドをボタン UI で提供します。

## 技術スタック

- [Cloudflare Workers](https://workers.cloudflare.com/) — サーバーレスランタイム
- [Hono](https://hono.dev/) — Web フレームワーク
- TypeScript

## 機能

### 参加申請

入部希望者がモーダルフォームから学籍番号と名前を送信。役員が承認/拒否するとロールが自動付与されます。

### 部費管理

- **部員 → サークル**：部費の支払い申請・承認フロー
- **サークル → 部員**：立替払いの申請・承認フロー
- 承認後は資金状況メッセージをリアルタイム更新

### コマンド（ボタン UI）

| ボタン                 | 内容                                                                       |
| ---------------------- | -------------------------------------------------------------------------- |
| グループ分けする       | 部員をランダムにグループ分けしてメインチャンネルに投稿                     |
| 日程決め投票           | カレンダー UI で日程を複数選択し、リアクション投票をメインチャンネルに作成 |
| サーバーへの招待を作成 | 招待リンクと QR コードを生成してメインチャンネルに投稿                     |
| 役員を変更する         | 部長・副部長・会計のロールを変更                                           |

### 学年自動進級

毎年 4/1 に Cron で全部員の学年ロールを自動で繰り上げ（1年→2年→…→OB）。

## セットアップ

### 1. 依存パッケージのインストール

```bash
pnpm install
```

### 2. シークレットの設定

`.dev.vars` をプロジェクトルートに作成し、以下を記載します（ローカル開発用）。

```
DISCORD_PUBLIC_KEY=...
DISCORD_TOKEN=...
DISCORD_APPLICATION_ID=...
```

本番環境は `wrangler secret put <KEY>` でCloudflare Workers に登録します。

### 3. `constants.ts` の書き換え

`src/constants.ts` のギルドID・ロールID・チャンネルIDを自サーバーのものに書き換えます。

### 4. スラッシュコマンドの登録

```bash
DISCORD_TOKEN=... DISCORD_APPLICATION_ID=... pnpm dlx ts-node scripts/register.ts
```
