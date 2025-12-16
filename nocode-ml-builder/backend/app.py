from flask import Flask, request, jsonify
from flask_cors import CORS

import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler, MinMaxScaler
from sklearn.linear_model import LogisticRegression
from sklearn.tree import DecisionTreeClassifier

# INIT
app = Flask(__name__)
CORS(app)

dataset = None
X_train = X_test = y_train = y_test = None

# UPLOAD DATASET
@app.route("/upload", methods=["POST", "OPTIONS"])
def upload():
    global dataset

    try:
        file = request.files.get("file")

        if not file:
            return jsonify({"error": "No file uploaded"}), 400

        filename = file.filename.lower()

        #  Validate file type
        if filename.endswith(".csv"):
            dataset = pd.read_csv(file)

        elif filename.endswith((".xls", ".xlsx")):
            dataset = pd.read_excel(file)

        else:
            return jsonify({
                "error": "Unsupported file format. Upload CSV or Excel only."
            }), 400

        # Empty dataset check
        if dataset.empty:
            return jsonify({"error": "Uploaded file is empty"}), 400

        # Return dataset info
        return jsonify({
            "message": "Dataset uploaded successfully ✅",
            "rows": int(dataset.shape[0]),
            "columns": int(dataset.shape[1]),
            "column_names": list(dataset.columns)
        })

    except Exception as e:
        print("❌ UPLOAD ERROR:", e)
        return jsonify({"error": "Failed to read dataset"}), 500

# PREPROCESS
@app.route("/preprocess", methods=["POST", "OPTIONS"])
def preprocess():
    global dataset

    try:
        if dataset is None:
            return jsonify({"error": "Upload dataset first"}), 400

        data = request.get_json(silent=True) or {}
        method = data.get("method", "standard")

        # Split features & label
        X = dataset.iloc[:, :-1]
        y = dataset.iloc[:, -1]

        # Convert features to numeric
        X = X.apply(pd.to_numeric, errors="coerce")

        # Drop fully empty columns
        X = X.dropna(axis=1, how="all")

        # Fill missing values
        X = X.fillna(X.mean())

        # Drop zero variance columns
        X = X.loc[:, X.std() > 0]

        if X.shape[1] == 0:
            return jsonify({"error": "No valid feature columns after preprocessing"}), 400

        # Encode target if needed
        if not pd.api.types.is_numeric_dtype(y):
            y = y.astype("category").cat.codes

        # Fill missing values in target (if any)
        if y.isna().any():
            # For categorical targets, fill with most frequent value
            if pd.api.types.is_categorical_dtype(y) or y.dtype == 'object':
                y = y.fillna(y.mode()[0] if not y.mode().empty else 0)
            else:
                # For numeric targets, fill with mean
                y = y.fillna(y.mean())

        # Ensure target has at least 2 unique values
        if y.nunique() < 2:
            return jsonify({"error": "Target column must have at least two different values"}), 400

        if method == "standard":
            scaler = StandardScaler()
        else:  # normalize or any other method defaults to MinMaxScaler
            scaler = MinMaxScaler()
        X_scaled = scaler.fit_transform(X)

        X_scaled = np.nan_to_num(X_scaled)

        dataset = pd.DataFrame(X_scaled)
        dataset["label"] = y.values

        return jsonify({
            "message": "Preprocessing completed ✅",
            "features_used": int(X.shape[1])
        })

    except Exception as e:
        print("❌ PREPROCESS ERROR:", e)
        return jsonify({"error": "Preprocessing failed"}), 500


# SPLIT DATA
@app.route("/split", methods=["POST", "OPTIONS"])
def split():
    global X_train, X_test, y_train, y_test, dataset

    try:
        if dataset is None:
            return jsonify({"error": "Preprocess dataset first"}), 400

        data = request.get_json(silent=True) or {}
        ratio = float(data.get("ratio", 0.8))

        X = dataset.iloc[:, :-1]
        y = dataset.iloc[:, -1]

        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=1 - ratio, random_state=42
        )

        return jsonify({
            "message": "Train-test split completed ✅",
            "train_samples": len(X_train),
            "test_samples": len(X_test)
        })

    except Exception as e:
        print("❌ SPLIT ERROR:", e)
        return jsonify({"error": "Split failed"}), 500


# TRAIN MODEL
@app.route("/train", methods=["POST", "OPTIONS"])
def train():
    try:
        if X_train is None or y_train is None:
            return jsonify({"error": "Complete all previous steps first"}), 400

        data = request.get_json(silent=True) or {}
        model_type = data.get("model", "logistic")

        model = (
            LogisticRegression(max_iter=500)
            if model_type == "logistic"
            else DecisionTreeClassifier()
        )

        model.fit(X_train, y_train)
        accuracy = round(model.score(X_test, y_test) * 100, 2)

        return jsonify({
            "message": "Training completed ✅",
            "model": model_type,
            "accuracy": accuracy
        })

    except Exception as e:
        print("❌ TRAIN ERROR:", e)
        return jsonify({"error": "Training failed"}), 500

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000)
