# セットアップガイド

## 目次
1. [前提条件](#前提条件)
2. [ローカル開発環境のセットアップ](#ローカル開発環境のセットアップ)
3. [Dockerを使用したセットアップ](#dockerを使用したセットアップ)
4. [初期データの投入](#初期データの投入)
5. [トラブルシューティング](#トラブルシューティング)

## 前提条件

以下のソフトウェアがインストールされている必要があります：

- Node.js 18.x 以上
- npm 9.x 以上
- PostgreSQL 15.x 以上
- Docker & Docker Compose（Dockerを使用する場合）

## ローカル開発環境のセットアップ

### 1. リポジトリのクローン

```bash
git clone <repository-url>
cd SRM-SCRM
```

### 2. データベースのセットアップ

PostgreSQLをインストールして起動します。

```bash
# macOS (Homebrew)
brew install postgresql@15
brew services start postgresql@15

# Ubuntu/Debian
sudo apt-get install postgresql-15
sudo systemctl start postgresql
```

データベースを作成します：

```bash
psql -U postgres
CREATE DATABASE srm_scrm;
\q
```

### 3. バックエンドのセットアップ

```bash
cd backend

# 依存パッケージのインストール
npm install

# 環境変数の設定
cp .env.example .env
# .envファイルを編集してデータベース接続情報を設定

# Prismaクライアントの生成
npm run prisma:generate

# データベースマイグレーション
npm run migrate:dev

# 開発サーバーの起動
npm run dev
```

バックエンドAPIは http://localhost:3001 で起動します。

### 4. フロントエンドのセットアップ

新しいターミナルウィンドウを開いて：

```bash
cd frontend

# 依存パッケージのインストール
npm install

# 環境変数の設定
cp .env.example .env
# 必要に応じて.envファイルを編集

# 開発サーバーの起動
npm start
```

フロントエンドは http://localhost:3000 で起動します。

## Dockerを使用したセットアップ

Docker Composeを使用すると、すべてのサービスを一度に起動できます。

```bash
# すべてのサービスをビルドして起動
docker-compose up -d

# ログを確認
docker-compose logs -f

# サービスの停止
docker-compose down

# ボリュームも含めて完全に削除
docker-compose down -v
```

サービスが起動したら：
- フロントエンド: http://localhost:3000
- バックエンドAPI: http://localhost:3001
- データベース: localhost:5432

## 初期データの投入

### 管理者ユーザーの作成

ログイン画面から登録するか、APIを直接呼び出します：

```bash
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "admin123",
    "name": "管理者",
    "role": "ADMIN"
  }'
```

### サンプルデータの投入（オプション）

```bash
cd backend
npm run seed
```

## データベースマイグレーション

新しいマイグレーションを作成：

```bash
cd backend
npm run migrate:dev
```

本番環境でのマイグレーション適用：

```bash
cd backend
npm run migrate
```

Prisma Studioでデータを確認：

```bash
cd backend
npm run prisma:studio
```

http://localhost:5555 でPrisma Studioが開きます。

## 環境変数

### バックエンド (.env)

```env
# Server
PORT=3001
NODE_ENV=development

# Database
DATABASE_URL="postgresql://postgres:password@localhost:5432/srm_scrm?schema=public"

# JWT
JWT_SECRET=your-secret-key-change-this-in-production
JWT_EXPIRES_IN=7d

# CORS
CORS_ORIGIN=http://localhost:3000
```

### フロントエンド (.env)

```env
VITE_API_URL=http://localhost:3001/api
```

## トラブルシューティング

### データベース接続エラー

**エラー:** `Can't reach database server`

**解決策:**
1. PostgreSQLが起動していることを確認
2. DATABASE_URLが正しいことを確認
3. ファイアウォール設定を確認

### ポートが既に使用されている

**エラー:** `Port 3001 is already in use`

**解決策:**
1. 既存のプロセスを終了
```bash
lsof -ti:3001 | xargs kill -9
```
2. または .env で別のポートを指定

### Prismaクライアント生成エラー

**解決策:**
```bash
cd backend
rm -rf node_modules/.prisma
npm run prisma:generate
```

### フロントエンドのビルドエラー

**解決策:**
```bash
cd frontend
rm -rf node_modules
npm install
```

## 開発のヒント

### ホットリロード

- バックエンド: `ts-node-dev`により、ファイル変更時に自動的に再起動
- フロントエンド: Viteにより、ファイル変更時に自動的にブラウザが更新

### データベースのリセット

```bash
cd backend
npx prisma migrate reset
```

⚠️ 警告: すべてのデータが削除されます

### APIのテスト

Postmanや curl を使用してAPIをテストできます。

```bash
# ログイン
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"admin123"}'

# サプライヤー一覧取得（要認証）
curl http://localhost:3001/api/suppliers \
  -H "Authorization: Bearer <your-token>"
```

## 本番環境へのデプロイ

本番環境へのデプロイ前に：

1. 環境変数を本番用に設定
2. JWT_SECRETを強力なランダム文字列に変更
3. データベースのバックアップ設定
4. HTTPS/SSLの設定
5. セキュリティヘッダーの設定

詳細は各クラウドプロバイダーのドキュメントを参照してください。
