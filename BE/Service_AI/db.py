import sqlite3
import unicodedata
import re

DB_PATH = "face_data.db"

def fetch_all_faces():
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("SELECT email, full_name, image_path FROM face_data")
    rows = cursor.fetchall()
    conn.close()
    return rows

def remove_accents(input_str):
    nfkd_form = unicodedata.normalize('NFKD', input_str)
    no_accent = ''.join([c for c in nfkd_form if not unicodedata.combining(c)])
    # Thay thế đ/Đ thành d/D
    no_accent = no_accent.replace('đ', 'd').replace('Đ', 'D')
    return no_accent

def name_to_email(full_name):
    parts = full_name.strip().split()
    if len(parts) < 2:
        return None
    last = remove_accents(parts[-1]).lower()
    rest = remove_accents(''.join(parts[:-1])).lower()
    # Loại bỏ ký tự không phải chữ cái, số
    last = re.sub(r'[^a-z0-9]', '', last)
    rest = re.sub(r'[^a-z0-9]', '', rest)
    email = f"{last}.{rest}@ncc.asia"
    return email

def update_emails_from_fullname():
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("SELECT rowid, full_name FROM face_data")
    rows = cursor.fetchall()
    for rowid, full_name in rows:
        email = name_to_email(full_name)
        if email:
            cursor.execute("UPDATE face_data SET email = ? WHERE rowid = ?", (email, rowid))
    conn.commit()
    conn.close()
    print("Đã cập nhật email cho tất cả bản ghi theo tên.")

def rename_personid_to_email():
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("ALTER TABLE face_data RENAME COLUMN person_id TO email;")
    conn.commit()
    conn.close()
    print("Đã đổi tên cột person_id thành email.")

def delete_face_by_email(email):
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("DELETE FROM face_data WHERE email = ?", (email,))
    conn.commit()
    conn.close()
    print(f"Đã xóa bản ghi với email: {email}")

if __name__ == "__main__":
    # rename_personid_to_email()  # Chỉ chạy 1 lần nếu chưa đổi tên cột
    # update_emails_from_fullname()
    faces = fetch_all_faces()
    print("📋 Danh sách dữ liệu trong bảng face_data (email, full_name, image_path):\n")
    for row in faces:
        print(f"✉️ Email: {row[0]} | 👤 Tên: {row[1]} | �� Ảnh: {row[2]}")

    # Thêm chức năng xóa bản ghi theo email
    email_to_delete = input("Nhập email muốn xóa (hoặc bỏ trống để bỏ qua): ").strip()
    if email_to_delete:
        delete_face_by_email(email_to_delete)
        print("Sau khi xóa:")
        faces = fetch_all_faces()
        for row in faces:
            print(f"✉️ Email: {row[0]} | 👤 Tên: {row[1]} |  Ảnh: {row[2]}")

