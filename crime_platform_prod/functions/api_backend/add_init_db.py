import re
import os

filepath = r"c:\Users\NITHIN S J\OneDrive\Desktop\datathon\crime_platform_prod\backend\main.py"
with open(filepath, "r", encoding="utf-8") as f:
    content = f.read()

# Add init_db to imports and call it after app creation
if "from database import init_db" not in content:
    content = content.replace(
        "from database import get_db_connection",
        "from database import get_db_connection, init_db"
    )

if "init_db()" not in content:
    content = content.replace(
        'app = FastAPI(title="Crime Analytics Web Gateway", root_path="/server/api-backend")',
        'app = FastAPI(title="Crime Analytics Web Gateway", root_path="/server/api-backend")\n\ninit_db()\n'
    )

with open(filepath, "w", encoding="utf-8", newline="") as f:
    f.write(content)
