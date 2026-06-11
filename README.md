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

## 注意

このサイト、組織、進捗情報はすべて架空です。Microsoft および Azure の公式サイトではありません。
