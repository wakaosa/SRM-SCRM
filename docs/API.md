# API ドキュメント

## 認証エンドポイント

### POST /api/auth/register
ユーザー登録

**リクエストボディ:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "name": "山田太郎",
  "role": "USER"
}
```

**レスポンス:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "name": "山田太郎",
      "role": "USER"
    },
    "token": "jwt-token"
  }
}
```

### POST /api/auth/login
ログイン

**リクエストボディ:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

## サプライヤーエンドポイント

### GET /api/suppliers
サプライヤー一覧取得

**クエリパラメータ:**
- `page` (number): ページ番号
- `limit` (number): 1ページあたりの件数
- `category` (string): カテゴリーフィルター
- `status` (string): ステータスフィルター
- `search` (string): 検索キーワード

### GET /api/suppliers/:id
サプライヤー詳細取得

### POST /api/suppliers
サプライヤー新規登録

**リクエストボディ:**
```json
{
  "code": "SUP-001",
  "name": "株式会社サンプル",
  "category": "PARTS",
  "status": "ACTIVE",
  "postalCode": "100-0001",
  "address": "東京都千代田区千代田1-1",
  "phone": "03-1234-5678",
  "email": "info@example.com"
}
```

### PUT /api/suppliers/:id
サプライヤー情報更新

### DELETE /api/suppliers/:id
サプライヤー削除

### GET /api/suppliers/:id/performance
サプライヤーパフォーマンス取得

## リスク管理エンドポイント

### GET /api/risks
リスク評価一覧取得

### POST /api/risks
リスク評価作成

**リクエストボディ:**
```json
{
  "supplierId": "uuid",
  "financialRisk": 4,
  "operationalRisk": 3,
  "complianceRisk": 5,
  "geographicalRisk": 3,
  "cyberSecurityRisk": 4,
  "notes": "評価メモ",
  "mitigationPlan": "対策計画"
}
```

### GET /api/risks/dashboard
リスクダッシュボード取得

## RFQエンドポイント

### GET /api/rfqs
RFQ一覧取得

### GET /api/rfqs/:id
RFQ詳細取得

### POST /api/rfqs
RFQ作成

**リクエストボディ:**
```json
{
  "title": "部品A見積依頼",
  "description": "詳細説明",
  "responseDeadline": "2024-12-31",
  "items": [
    {
      "partNumber": "PART-001",
      "description": "部品A",
      "quantity": 100,
      "unit": "個",
      "requiredDate": "2024-12-31"
    }
  ]
}
```

### PATCH /api/rfqs/:id/status
RFQステータス更新

### POST /api/rfqs/responses
RFQ回答登録

## 発注管理エンドポイント

### GET /api/purchase-orders
発注一覧取得

### GET /api/purchase-orders/:id
発注詳細取得

### POST /api/purchase-orders
発注作成

**リクエストボディ:**
```json
{
  "supplierId": "uuid",
  "requiredDate": "2024-12-31",
  "currency": "JPY",
  "items": [
    {
      "partNumber": "PART-001",
      "description": "部品A",
      "quantity": 100,
      "unit": "個",
      "unitPrice": 1000
    }
  ]
}
```

### PATCH /api/purchase-orders/:id/status
発注ステータス更新

### POST /api/purchase-orders/deliveries
納品予定作成

### PUT /api/purchase-orders/deliveries/:id
納品情報更新

## ダッシュボードエンドポイント

### GET /api/dashboard/summary
ダッシュボードサマリー取得

### GET /api/dashboard/kpis
KPI情報取得

**クエリパラメータ:**
- `startDate` (string): 開始日
- `endDate` (string): 終了日

## 認証

すべてのAPIエンドポイント（/api/auth以外）は認証が必要です。
リクエストヘッダーに以下を含めてください：

```
Authorization: Bearer <jwt-token>
```

## エラーレスポンス

エラー時は以下の形式でレスポンスが返されます：

```json
{
  "success": false,
  "error": "エラーメッセージ"
}
```

HTTPステータスコード:
- 400: リクエストエラー
- 401: 認証エラー
- 403: 権限エラー
- 404: リソースが見つからない
- 500: サーバーエラー
