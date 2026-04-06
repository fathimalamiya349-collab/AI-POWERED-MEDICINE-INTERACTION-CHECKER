import pandas as pd
import pickle
from sklearn.preprocessing import LabelEncoder
from sklearn.ensemble import RandomForestClassifier

# -----------------------------
# Load Dataset
# -----------------------------
df = pd.read_csv("db_drug_interactions.csv")

# Keep required columns
df = df[['Drug 1', 'Drug 2', 'Interaction Description']]

df.columns = ['drug1', 'drug2', 'description']

# Clean text
df['drug1'] = df['drug1'].str.lower().str.strip()
df['drug2'] = df['drug2'].str.lower().str.strip()
df['description'] = df['description'].str.lower().str.strip()


# -----------------------------
# Severity Classification
# -----------------------------
def classify(desc):

    desc = str(desc).lower()

    # MAJOR interactions
    if ("bleeding" in desc or
        "hemorrhage" in desc or
        "contraindicated" in desc or
        "cardiotoxic" in desc or
        "bradycardic" in desc or
        "av block" in desc or
        "severe hypotension" in desc or
        "life threatening" in desc or
        "risk or severity of adverse effects" in desc):

        return "major"

    # MODERATE interactions
    elif ("metabolism" in desc or
          "serum concentration" in desc or
          "increase concentration" in desc or
          "decrease concentration" in desc or
          "cyp" in desc):

        return "moderate"

    # MINOR interactions
    else:
        return "minor"


# Apply classification
df['severity'] = df['description'].apply(classify)


# -----------------------------
# Encode Drugs
# -----------------------------
drug_encoder = LabelEncoder()

all_drugs = list(set(df['drug1']) | set(df['drug2']))
drug_encoder.fit(all_drugs)

df['drug1_enc'] = drug_encoder.transform(df['drug1'])
df['drug2_enc'] = drug_encoder.transform(df['drug2'])


# -----------------------------
# Encode Severity
# -----------------------------
severity_encoder = LabelEncoder()
df['severity_enc'] = severity_encoder.fit_transform(df['severity'])


# -----------------------------
# Prepare Training Data
# -----------------------------
X = df[['drug1_enc', 'drug2_enc']]
y = df['severity_enc']


# -----------------------------
# Train Random Forest Model
# -----------------------------
model = RandomForestClassifier(
    n_estimators=200,
    random_state=42
)

model.fit(X, y)


# -----------------------------
# Save Model
# -----------------------------
pickle.dump(model, open("model.pkl", "wb"))

# Save encoders
pickle.dump((drug_encoder, severity_encoder), open("encoders.pkl", "wb"))

print("Model training completed successfully!")
print("Files created:")
print("model.pkl")
print("encoders.pkl")