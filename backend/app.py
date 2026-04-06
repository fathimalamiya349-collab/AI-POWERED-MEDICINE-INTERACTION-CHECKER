import os
import gdown
from flask import Flask, request, jsonify
from flask_cors import CORS
import pickle
import pandas as pd

# -------------------------
# Download model if not present
# -------------------------
if not os.path.exists("model.pkl"):
    print("Downloading model...")
    gdown.download(
        "https://drive.google.com/uc?id=19vzv6EGKHvJWZ9gISTdorbNdfMhhYGaS",
        "model.pkl",
        quiet=False
    )

app = Flask(__name__)
CORS(app)

# -------------------------
# Load ML Model
# -------------------------
model = pickle.load(open("model.pkl", "rb"))

# Load Encoders
drug_encoder, severity_encoder = pickle.load(open("encoders.pkl", "rb"))

# -------------------------
# Load Dataset
# -------------------------
df = pd.read_csv("db_drug_interactions.csv")

df = df[['Drug 1','Drug 2','Interaction Description']]
df.columns = ['drug1','drug2','description']

df['drug1'] = df['drug1'].str.lower().str.strip()
df['drug2'] = df['drug2'].str.lower().str.strip()
df['description'] = df['description'].str.lower().str.strip()

# -------------------------
# API 1 : Get all drugs
# -------------------------
@app.route("/drugs", methods=["GET"])
def get_drugs():

    drugs1 = df['drug1'].unique().tolist()
    drugs2 = df['drug2'].unique().tolist()

    drugs = list(set(drugs1 + drugs2))
    drugs.sort()

    return jsonify(drugs)


# -------------------------
# API 2 : Predict Interaction
# -------------------------
@app.route("/predict", methods=["POST"])
def predict():

    data = request.get_json()

    drug1 = data["drug1"].lower().strip()
    drug2 = data["drug2"].lower().strip()

    try:
        d1 = drug_encoder.transform([drug1])[0]
        d2 = drug_encoder.transform([drug2])[0]
    except:
        return jsonify({
            "error": "Drug not found in dataset"
        })

    # Sort pair (IMPORTANT)
    pair = sorted([d1, d2])

    prediction = model.predict([pair])

    severity = severity_encoder.inverse_transform(prediction)[0]

    # Find description from dataset
    row = df[
        ((df["drug1"] == drug1) & (df["drug2"] == drug2)) |
        ((df["drug1"] == drug2) & (df["drug2"] == drug1))
    ]

    description = "No description available"

    if not row.empty:
        description = row.iloc[0]["description"]

    return jsonify({
        "drug1": drug1.capitalize(),
        "drug2": drug2.capitalize(),
        "severity": severity,
        "clinical_description": description
    })


# -------------------------
# Run Server
# -------------------------
if __name__ == "__main__":
    app.run(debug=True, port=5000)