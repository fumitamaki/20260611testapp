import os

from flask import Flask, jsonify, render_template


app = Flask(__name__)


QUIZ_QUESTIONS = [
    {
        "id": 1,
        "category": "基礎",
        "question": "Azure のリージョンとは、何を表す単位でしょうか？",
        "choices": [
            "1台の物理サーバー",
            "データセンターが配置された地理的な地域",
            "1つのサブスクリプション",
            "仮想ネットワーク内のサブネット",
        ],
        "answer": 1,
        "explanation": "リージョンは、低遅延ネットワークで接続された1つ以上のデータセンターを含む地理的な地域です。",
    },
    {
        "id": 2,
        "category": "App Service",
        "question": "Azure App Service が得意とするワークロードはどれでしょうか？",
        "choices": [
            "Web アプリケーションや REST API のホスティング",
            "物理サーバーの組み立て",
            "専用線ケーブルの敷設",
            "デスクトップ OS の配布",
        ],
        "answer": 0,
        "explanation": "App Service は、インフラ管理を抑えて Web アプリや API を公開できる PaaS です。",
    },
    {
        "id": 3,
        "category": "セキュリティ",
        "question": "パスワードなどの機密情報を安全に管理する代表的なサービスは？",
        "choices": [
            "Azure Monitor",
            "Azure Key Vault",
            "Azure DNS",
            "Azure DevOps Boards",
        ],
        "answer": 1,
        "explanation": "Azure Key Vault は、シークレット、キー、証明書を安全に保管・利用するためのサービスです。",
    },
    {
        "id": 4,
        "category": "コスト",
        "question": "Azure の利用料金を抑えるため、最初に行うとよいことは？",
        "choices": [
            "常に最大サイズを選ぶ",
            "すべてのログを永久保存する",
            "予算とコストアラートを設定する",
            "リソース名を短くする",
        ],
        "answer": 2,
        "explanation": "予算とアラートを設定すると、想定外の利用増加を早期に把握できます。",
    },
    {
        "id": 5,
        "category": "可用性",
        "question": "障害の影響範囲を分離するため、独立した電源やネットワークを持つ仕組みは？",
        "choices": [
            "可用性ゾーン",
            "リソースタグ",
            "管理グループ",
            "ARM テンプレート",
        ],
        "answer": 0,
        "explanation": "可用性ゾーンは、リージョン内で物理的に分離されたデータセンター群です。",
    },
]


@app.get("/")
def index():
    return render_template("index.html")


@app.get("/api/quiz")
def quiz():
    public_questions = [
        {
            "id": item["id"],
            "category": item["category"],
            "question": item["question"],
            "choices": item["choices"],
        }
        for item in QUIZ_QUESTIONS
    ]
    return jsonify(public_questions)


@app.post("/api/quiz/<int:question_id>/answer")
def check_answer(question_id):
    from flask import request

    selected = request.get_json(silent=True) or {}
    question = next(
        (item for item in QUIZ_QUESTIONS if item["id"] == question_id), None
    )
    if question is None:
        return jsonify({"error": "問題が見つかりません。"}), 404

    answer = selected.get("answer")
    if not isinstance(answer, int) or not 0 <= answer < len(question["choices"]):
        return jsonify({"error": "回答の形式が正しくありません。"}), 400

    return jsonify(
        {
            "correct": answer == question["answer"],
            "correctAnswer": question["answer"],
            "explanation": question["explanation"],
        }
    )


@app.get("/health")
def health():
    return jsonify({"status": "ok"})


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 8000))
    app.run(host="0.0.0.0", port=port, debug=os.environ.get("FLASK_DEBUG") == "1")
