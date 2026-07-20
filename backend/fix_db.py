import sqlite3
conn = sqlite3.connect('gramvikas.db')
conn.execute("UPDATE users SET role='SUPER_ADMIN' WHERE role='PANCHAYAT_ADMIN'")
conn.execute("INSERT OR IGNORE INTO users (name, phone_number, role, is_active) VALUES ('admin_demo', '9999999999', 'SUPER_ADMIN', 1)")
conn.commit()
conn.close()
print("Database updated.")
