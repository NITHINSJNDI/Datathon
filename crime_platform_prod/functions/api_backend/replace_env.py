import os

filepath = r"c:\Users\NITHIN S J\OneDrive\Desktop\datathon\crime_platform_prod\backend\main.py"
with open(filepath, "r", encoding="utf-8") as f:
    content = f.read()

# Replace all occurrences of the block that raises 501
content = content.replace(
    '    if os.environ.get("APP_ENV") != "development":\n        raise HTTPException(status_code=501, detail="Catalyst NoSQL required for unstructured data in production.")\n',
    ''
)

content = content.replace(
    '    if os.environ.get("APP_ENV") != "development":\n        raise HTTPException(status_code=501, detail="Local authentication disabled in production. Use Catalyst Authentication.")\n',
    ''
)

# Fix port issue
content = content.replace(
    'port_str = os.environ.get("X_ZOHO_CATALYST_LISTEN_PORT", "8000")\n    port = int(port_str) if port_str and port_str.isdigit() else 8000',
    'port_str = os.environ.get("X_ZOHO_CATALYST_LISTEN_PORT", "8000").strip()\n    port = int(port_str) if port_str.isdigit() else 8000'
)

with open(filepath, "w", encoding="utf-8", newline="") as f:
    f.write(content)
