import os
import sqlite3
import numpy as np
from flask import Flask, request, jsonify
from flask_cors import CORS
from keras_facenet import FaceNet
from PIL import Image
import threading
import requests
from io import BytesIO

app = Flask(__name__)
CORS(app)

embedder = FaceNet()
DB_PATH = "face_data.db"
IMAGE_FOLDER = "images"
os.makedirs(IMAGE_FOLDER, exist_ok=True)

# ---------------------- Helper ----------------------
def get_face_embedding(image_np):
    faces = embedder.extract(image_np, threshold=0.95)
    if not faces:
        return None
    return faces[0]['embedding']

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
            # Kiểm tra tồn tại
            conn = sqlite3.connect(DB_PATH)
            cursor = conn.cursor()
            cursor.execute("SELECT email FROM face_data WHERE email = ?", (email,))
            if cursor.fetchone():
                results.append({"email": email, "success": False, "message": "Đã tồn tại"})
                conn.close()
                continue
            conn.close()
            img_file = images[i]
            full_name = full_names[i]
            img = Image.open(img_file.stream).convert("RGB")
            img_np = np.array(img)
            image_path = os.path.join(IMAGE_FOLDER, f"{email}.jpg")
            img.save(image_path)

            embedding = get_face_embedding(img_np)
            if embedding is None:
                results.append({"email": email, "success": False, "message": "Không tìm thấy khuôn mặt"})
                continue

            save_to_db(email, full_name, image_path, embedding)
            results.append({"email": email, "success": True})
        except Exception as e:
            results.append({"email": emails[i], "success": False, "message": str(e)})

    return jsonify({"success": True, "results": results})

@app.route("/recognize-face", methods=["POST"])
def recognize_face():
    if 'image' not in request.files:
        return jsonify({"error": "Thiếu ảnh"}), 400
    type_check = request.form.get("type");
    if type_check == "Checkin sáng" or type_check == "Checkin chiều":
        type_check = "Checkin"
    elif type_check == "Checkout sáng" or type_check == "Checkout chiều":
        type_check = "Checkout"
    
    image_file = request.files['image']
    img = Image.open(image_file.stream).convert("RGB")
    img_np = np.array(img)
    image_bytes_io = BytesIO()
    img.save(image_bytes_io, format="JPEG")
    image_bytes = image_bytes_io.getvalue()

    input_emb = get_face_embedding(img_np)
    if input_emb is None:
        return jsonify({"error": "Không tìm thấy khuôn mặt"}), 400

    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("SELECT email, full_name, embedding FROM face_data")
    rows = cursor.fetchall()
    conn.close()

    best = None
    best_sim = -1
    for email, name, emb_str in rows:
        known_emb = np.fromstring(emb_str, sep=',')
        sim = cosine_similarity(input_emb, known_emb)
        if sim > best_sim:
            best_sim = sim
            best = {
                "email": email,
                "full_name": name,
                "cosine_similarity": round(sim, 4)
            }
    # Trả kết quả ngay cho client (camera)
    response = jsonify({"success": True, "match": best})


    return response

@app.route("/clear-faces", methods=["POST"])
def clear_faces():
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("DELETE FROM face_data")
    conn.commit()
    conn.close()
    return jsonify({"success": True, "message": "Đã xóa toàn bộ bản ghi."})

@app.route("/list-faces", methods=["GET"])
def list_faces():
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("SELECT email, full_name, image_path FROM face_data")
    rows = cursor.fetchall()
    conn.close()
    return jsonify([
        {"email": r[0], "full_name": r[1], "image_path": r[2]} for r in rows
    ])

# ---------------------- Run Server ----------------------
if __name__ == "__main__":
    app.run(port=5000, debug=True)
