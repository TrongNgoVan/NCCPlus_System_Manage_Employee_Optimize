import os
import csv
import sqlite3
import numpy as np
from flask import Flask, request, jsonify
from flask_cors import CORS
from keras_facenet import FaceNet
from PIL import Image
from datetime import datetime

app = Flask(__name__)
CORS(app)

embedder = FaceNet()
DB_PATH = "face_data.db"
IMAGE_FOLDER = "images"
LOG_FOLDER = "log_checkin"

os.makedirs(IMAGE_FOLDER, exist_ok=True)
os.makedirs(LOG_FOLDER, exist_ok=True)

# ---------------------- Helper ----------------------

def cosine_similarity(a, b):
    a = np.array(a)
    b = np.array(b)
    return float(np.dot(a, b) / (np.linalg.norm(a) * np.linalg.norm(b)))

def save_to_db(email, full_name, image_path, embedding):
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("""
        INSERT OR REPLACE INTO face_data (email, full_name, image_path, embedding)
        VALUES (?, ?, ?, ?)
    """, (email, full_name, image_path, ','.join(map(str, embedding))))
    conn.commit()
    conn.close()

# ---------------------- API ----------------------

@app.route("/register-faces", methods=["POST"])
def register_faces():
    images = request.files.getlist("images")
    emails = request.form.getlist("emails")
    full_names = request.form.getlist("full_names")

    if not images or not emails or not full_names or len(images) != len(emails) or len(images) != len(full_names):
        return jsonify({"success": False, "message": "Thiếu hoặc không khớp số lượng images/emails/full_names"}), 400

    results = []
    for i in range(len(images)):
        try:
            email = emails[i]
            full_name = full_names[i]

            conn = sqlite3.connect(DB_PATH)
            cursor = conn.cursor()
            cursor.execute("SELECT email FROM face_data WHERE email = ?", (email,))
            if cursor.fetchone():
                results.append({"email": email, "success": False, "message": "Đã tồn tại"})
                conn.close()
                continue
            conn.close()

            img_file = images[i]
            img = Image.open(img_file.stream).convert("RGB")
            img_np = np.array(img)
            image_path = os.path.join(IMAGE_FOLDER, f"{email}.jpg")
            img.save(image_path)

            faces = embedder.extract(img_np, threshold=0.95)
            if not faces:
                results.append({"email": email, "success": False, "message": "Không tìm thấy khuôn mặt"})
                continue

            embedding = faces[0]['embedding']
            save_to_db(email, full_name, image_path, embedding)
            results.append({"email": email, "success": True})

        except Exception as e:
            results.append({"email": emails[i], "success": False, "message": str(e)})

    return jsonify({"success": True, "results": results})


@app.route("/recognize-face", methods=["POST"])
def recognize_face():
    if 'image' not in request.files:
        return jsonify({"error": "Thiếu ảnh"}), 400

    image_file = request.files['image']
    img = Image.open(image_file.stream).convert("RGB")
    img_np = np.array(img)

    # Lấy danh sách khuôn mặt trong ảnh
    faces = embedder.extract(img_np, threshold=0.95)
    if not faces:
        return jsonify({"error": "Không tìm thấy khuôn mặt nào"}), 400

    # Load embeddings từ DB
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("SELECT email, full_name, embedding FROM face_data")
    rows = cursor.fetchall()
    conn.close()

    results = []
    timestamp = datetime.now().strftime("%Y%m%dT%H%M%S")
    image_filename = f"{timestamp}.jpg"
    image_save_path = os.path.join(LOG_FOLDER, image_filename)

    # Lưu ảnh gốc
    img.save(image_save_path)

    # Mở file log
    log_path = os.path.join(LOG_FOLDER, "log_checkin.csv")
    with open(log_path, mode='a', newline='', encoding='utf-8') as csvfile:
        writer = csv.writer(csvfile)

        for face in faces:
            embedding = face['embedding']

            # Tìm khuôn mặt giống nhất trong DB
            best = None
            best_sim = -1
            for email, name, emb_str in rows:
                known_emb = np.fromstring(emb_str, sep=',')
                sim = cosine_similarity(embedding, known_emb)
                if sim > best_sim:
                    best_sim = sim
                    best = {
                        "email": email,
                        "full_name": name,
                        "cosine_similarity": round(sim, 4)
                    }

            if best:
                results.append(best)
                # Ghi log vào CSV
                writer.writerow([
                    best["email"],
                    best["full_name"],
                    best["cosine_similarity"],
                    timestamp,
                    image_filename
                ])

    return jsonify({
        "success": True,
        "results": results
    })


if __name__ == "__main__":
    app.run(port=5000, debug=True)
