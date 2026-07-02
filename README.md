# CTCT Azure Quest

Azure 研修で使用する架空の学習ポータルです。Flask で動作し、データベースや外部ストレージは使用しません。

## 主な機能

- Azure の基礎を紹介するレスポンシブなランディングページ
- 50問のプールから毎回10問をランダム出題するAzureクイズ
- `/health` によるヘルスチェック
- Azure App Service (Linux / Python) 向けの起動スクリプト

## セキュリティ

- CSP、HSTS、クリックジャッキング防止などのHTTPセキュリティヘッダー
- クイズAPIのキャッシュ禁止とリクエストサイズ制限
- 正解と解説を問題一覧APIへ含めず、回答時のみサーバー側で判定
- 外部リンクの `noopener noreferrer` 指定
- GitHub SecretsによるPublish Profile管理
- DependabotによるPython依存関係とGitHub Actionsの更新監視

本サイトは認証、個人情報入力、スコア保存を行いません。これらを追加する場合は、認証・認可、CSRF対策、データ暗号化、監査ログ、保存期間の設計が別途必要です。

Azure Portal 側では、次の設定も確認してください。

- App Service の「HTTPS のみ」を有効化
- 受信TLSの最小バージョンを組織の基準に合わせる（少なくともTLS 1.2）
- 不要なFTP/FTPSアクセスと受信アクセスを制限
- Application InsightsとApp Serviceログを有効化し、異常を監視
- Publish Profileを定期的に再発行し、不要になった資格情報を失効

現在のGitHub ActionsはPublish Profileを使用するため、SCM基本認証を無効化するとデプロイできません。より安全な短期トークン方式へ移行する場合は、Azure側のFederated CredentialとGitHub Actionsのsubjectを一致させたうえでOIDCを使用し、その後Publish ProfileとSCM基本認証を無効化します。

## ローカル起動

PowerShell で以下を実行します。

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python app.py
```

ブラウザで `http://localhost:8000` を開きます。

## Azure App Service への配置

1. Azure App Service で Linux の Web App を作成し、Python 3.11 以降を選択します。
2. このフォルダーの内容を GitHub Actions、Deployment Center、または ZIP Deploy で配置します。
3. App Service の「構成」からスタートアップ コマンドに次を指定します。

```text
gunicorn --bind=0.0.0.0:8000 --timeout 120 app:app
```

App Service は `requirements.txt` を検出して依存関係をインストールします。クイズ問題と採点ロジックはアプリ内にあるため、DB の作成は不要です。

### GitHub Actions

`.github/workflows/main_quizaz.yml` は `main` への push で次を実行します。

- Python 3.11 で依存関係をインストールし、主要エンドポイントをテスト
- 依存ライブラリを `.python_packages` に格納してデプロイ成果物へ同梱
- Production へのデプロイを直列化
- OneDeploy が一時的に失敗した場合、90秒待って1回だけ再試行
- デプロイ後に `/health` を確認（公開アクセス制限などによる失敗は警告扱い）

デプロイ認証には Azure Deployment Center が生成した Publish Profile の
GitHub Secret を使用します。Publish Profile を再発行した場合は、Deployment
Center から GitHub Actions の設定も再同期してください。

OneDeploy が `409 Conflict` を返す場合、別のデプロイ処理が実行中、または App Service の SCM サイトに以前の処理が残っている可能性があります。Workflow の再試行でも解消しない場合は、Azure Portal の Deployment Center で進行中の処理がないことを確認し、App Service を再起動してから Workflow を再実行してください。同じアプリを更新する別の Workflow や外部パイプラインがある場合は停止します。

公開URLが `403 Forbidden` を返す場合は、Azure Portal で次を確認します。

- App Service の「概要」で状態が「実行中」になっている
- 「ネットワーク」>「受信トラフィックの構成」に拒否ルールがない
- 「認証」で未認証要求を拒否する設定になっていない
- App Service の環境変数 `SCM_DO_BUILD_DURING_DEPLOYMENT` が `true`
- 「構成」のスタートアップコマンドが `gunicorn --bind=0.0.0.0:8000 --timeout 120 app:app`
- Log stream に起動エラーが出ていない

## 注意

このサイト、組織、進捗情報はすべて架空です。Microsoft および Azure の公式サイトではありません。
