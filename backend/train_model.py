import pandas as pd
import pickle
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import LabelEncoder
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report

print("Loading and Cleaning Data...")

df = pd.read_csv("db_drug_interactions.csv")

df = df[['Drug 1','Drug 2','Interaction Description']].dropna()
df.columns = ['drug1','drug2','description']

# standardize text
df['drug1'] = df['drug1'].str.lower().str.strip()
df['drug2'] = df['drug2'].str.lower().str.strip()
df['description'] = df['description'].str.lower().str.strip()

print("Creating Severity Labels...")

def classify(desc):

    if any(word in desc for word in ["contraindicated","fatal","avoid"]):
        return "major"

    elif any(word in desc for word in ["increase","risk","monitor"]):
        return "moderate"

    else:
        return "minor"

df["severity"] = df["description"].apply(classify)

print("Encoding Drugs...")

drug_encoder = LabelEncoder()

all_drugs = pd.concat([df['drug1'], df['drug2']])

drug_encoder.fit(all_drugs)

df['drug1_enc'] = drug_encoder.transform(df['drug1'])
df['drug2_enc'] = drug_encoder.transform(df['drug2'])

# ensure consistent order
df['drug_min'] = df[['drug1_enc','drug2_enc']].min(axis=1)
df['drug_max'] = df[['drug1_enc','drug2_enc']].max(axis=1)

severity_encoder = LabelEncoder()
df['severity_enc'] = severity_encoder.fit_transform(df['severity'])

X = df[['drug_min','drug_max']]
y = df['severity_enc']

print("Splitting dataset...")

X_train, X_test, y_train, y_test = train_test_split(
    X, y,
    test_size=0.2,
    random_state=42
)

print("Training Random Forest Model...")

model = RandomForestClassifier(
    n_estimators=100,
    class_weight="balanced",
    random_state=42
)

model.fit(X_train, y_train)

print("\nModel Performance Report:")

y_pred = model.predict(X_test)

print(classification_report(
    y_test,
    y_pred,
    target_names=severity_encoder.classes_
))

print("Saving Model Files...")

pickle.dump(model, open("model.pkl","wb"))
pickle.dump((drug_encoder,severity_encoder), open("encoders.pkl","wb"))

print("Industrial Model Saved Successfully!")