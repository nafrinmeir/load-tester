import os
import threading
import time
import uuid
from datetime import datetime

import requests
from flask import Flask, jsonify, render_template, request
from pymongo import MongoClient
from werkzeug.exceptions import NotFound

app = Flask(__name__)

MONGO_URI = os.environ.get("MONGO_URI", "mongodb://localhost:27017/")
MONGO_DB_NAME = os.environ.get("MONGO_DB_NAME", "omasim_database")
MONGO_COLLECTION_NAME = os.environ.get("MONGO_COLLECTION_NAME", "omasim_collection")

mongo_client = MongoClient(MONGO_URI)
mongo_db = mongo_client[MONGO_DB_NAME]
results_collection = mongo_db[MONGO_COLLECTION_NAME]


def run_load_test(test_id: str, target_url: str, total_requests: int, delay_ms: int) -> None:
    counters = {200: 0, 401: 0, 404: 0, 500: 0, 503: 0, "other": 0}

    for _ in range(total_requests):
        try:
            resp = requests.get(target_url, timeout=5)
            status = resp.status_code
        except Exception:
            status = 0

        if status in counters:
            counters[status] += 1
        else:
            counters["other"] += 1

        if delay_ms > 0:
            time.sleep(delay_ms / 1000.0)

    doc = {
        "test_id": test_id,
        "target_url": target_url,
        "total_requests": total_requests,
        "delay_ms": delay_ms,
        "created_at": datetime.utcnow(),
        "results": counters,
    }
    results_collection.insert_one(doc)


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/api/start-test", methods=["POST"])
def start_test():
    data = request.get_json(force=True)
    target_url = data.get("target_url")
    total_requests = int(data.get("total_requests", 50))
    delay_ms = int(data.get("delay_ms", 100))

    if not target_url:
        return jsonify({"error": "target_url is required"}), 400

    test_id = str(uuid.uuid4())

    t = threading.Thread(
        target=run_load_test,
        args=(test_id, target_url, total_requests, delay_ms),
        daemon=True,
    )
    t.start()

    return jsonify({"test_id": test_id})


@app.route("/api/results/<test_id>", methods=["GET"])
def get_results(test_id: str):
    doc = results_collection.find_one({"test_id": test_id}, {"_id": 0})
    if not doc:
        raise NotFound("Test not found")
    return jsonify(doc)


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.environ.get("PORT", "5000")), debug=True)
