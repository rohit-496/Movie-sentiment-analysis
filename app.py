import os
import pickle
from flask import Flask, request, jsonify, render_template

app = Flask(__name__)

MODEL_PATH = "model.pkl"
model = None

def get_model():
    global model
    if model is None:
        if os.path.exists(MODEL_PATH):
            with open(MODEL_PATH, "rb") as f:
                model = pickle.load(f)
        else:
            raise FileNotFoundError(f"Model file '{MODEL_PATH}' not found. Please run training first.")
    return model

@app.route("/")
def index():
    return render_template("index.html")

@app.route("/predict", methods=["POST"])
def predict():
    try:
        data = request.get_json()
        if not data or "text" not in data:
            return jsonify({"error": "No 'text' field provided"}), 400
        
        text = data["text"]
        
        # Preprocess input text using the same preprocessing function
        from train import preprocess_text
        cleaned_text = preprocess_text(text)
        
        # Get model pipeline
        clf = get_model()
        
        # Predict probability
        # classes: 0 (positive), 1 (negative)
        probs = clf.predict_proba([cleaned_text])[0]
        prediction = clf.predict([cleaned_text])[0]
        
        # Mapping: 0 -> positive, 1 -> negative
        sentiment = "positive" if prediction == 0 else "negative"
        confidence = probs[prediction] # Probability of the predicted class
        
        return jsonify({
            "sentiment": sentiment,
            "confidence": float(confidence),
            "probabilities": {
                "positive": float(probs[0]),
                "negative": float(probs[1])
            }
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == "__main__":
    # In production/local testing, debug mode is active
    app.run(debug=True, port=5000)
