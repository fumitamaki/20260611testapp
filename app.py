import os
import secrets

from flask import Flask, jsonify, render_template, request

from quiz_data import QUIZ_QUESTIONS


app = Flask(__name__)
QUIZ_SIZE = 10
ADVANCED_QUESTIONS_PER_QUIZ = 2


@app.get("/")
def index():
    return render_template("index.html")


@app.get("/api/quiz")
def quiz():
    fundamentals = [q for q in QUIZ_QUESTIONS if q["track"] == "AZ-900"]
    advanced = [q for q in QUIZ_QUESTIONS if q["track"] == "AZ-104相当"]
    selected = secrets.SystemRandom().sample(
        fundamentals, QUIZ_SIZE - ADVANCED_QUESTIONS_PER_QUIZ
    )
    selected += secrets.SystemRandom().sample(
        advanced, ADVANCED_QUESTIONS_PER_QUIZ
    )
    secrets.SystemRandom().shuffle(selected)

    return jsonify(
        [
            {
                "id": item["id"],
                "track": item["track"],
                "difficulty": item["difficulty"],
                "category": item["category"],
                "question": item["question"],
                "choices": item["choices"],
            }
            for item in selected
        ]
    )


@app.post("/api/quiz/<int:question_id>/answer")
def check_answer(question_id):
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
