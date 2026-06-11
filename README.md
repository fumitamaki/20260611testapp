# Cloud Compass

Azure 研修で使用する架空の学習ポータルです。Flask で動作し、データベースや外部ストレージは使用しません。

## 主な機能

- Azure の基礎を紹介するレスポンシブなランディングページ
- サーバー側で採点する全5問の Azure クイズ
- `/health` によるヘルスチェック
- Azure App Service (Linux / Python) 向けの起動スクリプト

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
- Production へのデプロイを直列化
- OneDeploy が一時的に失敗した場合、90秒待って1回だけ再試行
- デプロイ後に `/health` を確認

Azure Portal が作成した OIDC の Federated Credential は `main` ブランチを
subject としているため、deploy job には GitHub Environment を指定していません。
Environment を追加する場合は、Azure 側の Federated Credential も
`repo:fumitamaki/20260611testapp:environment:Production` に合わせて追加する必要があります。

OneDeploy が `409 Conflict` を返す場合、別のデプロイ処理が実行中、または App Service の SCM サイトに以前の処理が残っている可能性があります。Workflow の再試行でも解消しない場合は、Azure Portal の Deployment Center で進行中の処理がないことを確認し、App Service を再起動してから Workflow を再実行してください。同じアプリを更新する別の Workflow や外部パイプラインがある場合は停止します。

## 注意

このサイト、組織、進捗情報はすべて架空です。Microsoft および Azure の公式サイトではありません。
