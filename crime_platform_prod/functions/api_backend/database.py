import sqlite3
import os

DB_PATH = os.path.join(os.path.dirname(__file__), "secure_db.sqlite")

def init_db():
    if os.environ.get("APP_ENV") != "development":
        return
        
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    # Create users table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            hashed_password TEXT NOT NULL,
            role TEXT NOT NULL
        )
    """)
    
    # Create sensitive case data table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS sensitive_case_data (
            case_id TEXT PRIMARY KEY,
            victim_name TEXT,
            phone_number TEXT,
            address TEXT
        )
    """)
    
    # Seed mock admin user if table is empty
    cursor.execute("SELECT COUNT(*) FROM users")
    if cursor.fetchone()[0] == 0:
        cursor.execute(
            "INSERT INTO users (username, hashed_password, role) VALUES (?, ?, ?)",
            ("admin", "disabled_auth_password", "Supervisor")
        )
        
    # Seed mock sensitive case data
    cursor.execute("SELECT COUNT(*) FROM sensitive_case_data")
    if cursor.fetchone()[0] == 0:
        mock_data = [
            ("FIR-2026-00154", "Ramesh K.", "+91-9876543210", "45, Anna Nagar East, Chennai"),
            ("FIR-2026-001023", "Suresh P.", "+91-9988776655", "12, Mount Road, Chennai")
        ]
        cursor.executemany(
            "INSERT INTO sensitive_case_data (case_id, victim_name, phone_number, address) VALUES (?, ?, ?, ?)",
            mock_data
        )
        
    conn.commit()
    conn.close()

def get_db_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

# Initialize the database when this module is imported
init_db()
