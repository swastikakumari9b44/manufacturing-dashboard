from flask import Flask, jsonify
from flask_cors import CORS
import random

app = Flask(__name__)
CORS(app)

# ------------------------
# Generate data
# ------------------------

factories = []

for f in range(1, 5):
    factory = {
        "name": f"Factory {f}",
        "devices": []
    }

    for d in range(1, 10):
        factory["devices"].append({
            "deviceID": f"F{f}-M{d}",
            "status": random.choice(["healthy", "warning", "critical"]),
            "temperature": random.randint(20, 100)
        })

    factories.append(factory)


# ------------------------
# Helper: update data
# ------------------------

def update_devices():
    for factory in factories:
        for device in factory["devices"]:
            device["status"] = random.choice(["healthy", "warning", "critical"])

# ------------------------
# Routes
# ------------------------

@app.route("/")
def home():
    return "Backend running"


@app.route("/api/factories")
def get_factories():
    update_devices()
    return jsonify(factories)


# ------------------------
# Run server
# ------------------------

if __name__ == "__main__":
    app.run(debug=True)