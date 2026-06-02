import pandas as pd
import re
import nltk
import pickle
import time
from nltk.corpus import stopwords
from nltk.stem.porter import PorterStemmer
from sklearn.model_selection import train_test_split
from sklearn.feature_extraction.text import CountVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.pipeline import Pipeline
from sklearn.metrics import accuracy_score

print("Downloading NLTK stopwords...")
nltk.download('stopwords')
stop_words = set(stopwords.words("english"))
ps = PorterStemmer()

def preprocess_text(text):
    if not isinstance(text, str):
        return ""
    # Remove HTML tags
    text = re.sub(r'<.*?>', ' ', text)
    # Lowercase
    text = text.lower()
    # Remove non-alphanumeric characters
    text = re.sub(r'[^a-zA-Z0-9]', ' ', text)
    # Split, remove stopwords and stem
    words = text.split()
    stemmed = [ps.stem(w) for w in words if w not in stop_words]
    return ' '.join(stemmed)

def main():
    print("Loading data from imdb.csv...")
    start_time = time.time()
    df = pd.read_csv("imdb.csv")
    print(f"Loaded {len(df)} rows in {time.time() - start_time:.2f} seconds.")

    # Apply mapping
    print("Mapping sentiments...")
    df['sentiment'] = df['sentiment'].map({"positive": 0, "negative": 1}).astype(int)

    # Preprocessing
    print("Preprocessing text data (HTML removal, lowercase, alphanumeric, stopwords, stemming)...")
    start_time = time.time()
    df['review'] = df['review'].fillna("").apply(preprocess_text)
    print(f"Preprocessing completed in {time.time() - start_time:.2f} seconds.")

    # Train/Test Split
    print("Splitting train and test sets...")
    x_train, x_test, y_train, y_test = train_test_split(
        df["review"], df["sentiment"], test_size=0.2, random_state=42
    )

    # CountVectorizer and MultinomialNB Pipeline
    print("Training the model pipeline...")
    pipeline = Pipeline([
        ('vectorizer', CountVectorizer(max_features=1000)),
        ('classifier', MultinomialNB())
    ])

    start_time = time.time()
    pipeline.fit(x_train, y_train)
    print(f"Model fitting completed in {time.time() - start_time:.2f} seconds.")

    # Evaluate
    print("Evaluating model...")
    y_pred = pipeline.predict(x_test)
    acc = accuracy_score(y_test, y_pred)
    print(f"Multinomial NB test accuracy: {acc:.4f}")

    # Save pipeline
    print("Saving model pipeline to model.pkl...")
    with open("model.pkl", "wb") as f:
        pickle.dump(pipeline, f)
    print("Successfully saved model.pkl!")

if __name__ == "__main__":
    main()
