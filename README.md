# SRM/SCRM アプリケーション

日本の製造業の調達部門向けサプライヤー関係管理（SRM）およびサプライチェーンリスク管理（SCRM）システム

## 概要

本システムは、製造業における調達部門の業務を効率化し、サプライヤーとの関係を強化し、サプライチェーンのリスクを管理するための統合プラットフォームです。

## 主要機能

### 1. サプライヤー関係管理（SRM）
- **サプライヤー情報管理**: 基本情報、連絡先、契約条件の一元管理
- **パフォーマンス評価**: 品質、納期、コストの多角的評価
- **契約管理**: 契約書の管理、更新通知、条件追跡
- **コミュニケーション履歴**: サプライヤーとのやり取りを記録

### 2. サプライチェーンリスク管理（SCRM）
- **リスク評価**: サプライヤーのリスクレベルを多面的に評価
- **リスク監視**: リアルタイムでリスク指標を監視
- **BCP（事業継続計画）管理**: 災害時の代替サプライヤー管理
- **コンプライアンス管理**: 法規制、認証、監査情報の管理
- **早期警告システム**: リスク発生時の自動アラート

### 3. 調達業務管理
- **見積依頼（RFQ）**: 複数サプライヤーへの見積依頼管理
- **発注管理**: 発注書作成、承認ワークフロー
- **納期管理**: 納期追跡、遅延アラート
- **品質管理**: 検収、不良品管理

### 4. ダッシュボード・レポート
- **KPIダッシュボード**: 調達パフォーマンスの可視化
- **リスクマップ**: サプライチェーンリスクの視覚化
- **分析レポート**: カスタマイズ可能なレポート生成

## 技術スタック

### バックエンド
- **言語**: Node.js + TypeScript
- **フレームワーク**: Express.js
- **データベース**: PostgreSQL
- **ORM**: Prisma
- **認証**: JWT (JSON Web Token)

### フロントエンド
- **言語**: TypeScript
- **フレームワーク**: React 18
- **UI ライブラリ**: Material-UI (MUI)
- **状態管理**: React Query + Context API
- **ルーティング**: React Router
- **フォーム**: React Hook Form

### インフラ
- **コンテナ**: Docker & Docker Compose
- **API**: RESTful API

## プロジェクト構成

```
SRM-SCRM/
├── backend/              # バックエンドアプリケーション
│   ├── src/
│   │   ├── controllers/  # コントローラー
│   │   ├── models/       # データモデル
│   │   ├── routes/       # APIルート
│   │   ├── middleware/   # ミドルウェア
│   │   ├── services/     # ビジネスロジック
│   │   ├── types/        # TypeScript型定義
│   │   └── config/       # 設定ファイル
│   ├── package.json
│   └── tsconfig.json
├── frontend/             # フロントエンドアプリケーション
│   ├── src/
│   │   ├── components/   # Reactコンポーネント
│   │   ├── pages/        # ページコンポーネント
│   │   ├── services/     # APIクライアント
│   │   ├── types/        # TypeScript型定義
│   │   ├── utils/        # ユーティリティ関数
│   │   └── hooks/        # カスタムフック
│   ├── package.json
│   └── tsconfig.json
├── database/             # データベース関連
│   └── migrations/       # マイグレーションファイル
├── docs/                 # ドキュメント
├── docker-compose.yml    # Docker設定
└── README.md
```

## セットアップ

### 前提条件
- Node.js 18.x 以上
- Docker & Docker Compose
- PostgreSQL 15.x 以上

### インストール手順

1. リポジトリのクローン
```bash
git clone <repository-url>
cd SRM-SCRM
```

2. バックエンドのセットアップ
```bash
cd backend
npm install
cp .env.example .env
# .envファイルを編集して環境変数を設定
npm run migrate
npm run dev
```

3. フロントエンドのセットアップ
```bash
cd frontend
npm install
cp .env.example .env
# .envファイルを編集
npm start
```

4. Dockerを使用する場合
```bash
docker-compose up -d
```

## 開発

### バックエンド開発サーバー起動
```bash
cd backend
npm run dev
```

### フロントエンド開発サーバー起動
```bash
cd frontend
npm start
```

### データベースマイグレーション
```bash
cd backend
npm run migrate
```

## API ドキュメント

APIエンドポイントの詳細は `/docs/API.md` を参照してください。

## ライセンス

MIT License

## 開発者

Generated with Claude Code
