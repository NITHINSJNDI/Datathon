import re
import os

filepath = r"c:\Users\NITHIN S J\OneDrive\Desktop\datathon\crime_platform_prod\backend\main.py"
with open(filepath, "r", encoding="utf-8") as f:
    content = f.read()

# Replace StripPrefixMiddleware instantiation with nothing
pattern = re.compile(r"class StripPrefixMiddleware:.*?app = StripPrefixMiddleware\(app\)", re.DOTALL)
content = re.sub(pattern, "", content)

# Update FastAPI initialization to include root_path
content = content.replace(
    'app = FastAPI(title="Crime Analytics Web Gateway")',
    'app = FastAPI(title="Crime Analytics Web Gateway", root_path="/server/api-backend")'
)

# Since uvicorn.run was passing the StripPrefixMiddleware, now it will just pass app.
# And inside __main__, wait... 
# The original code: uvicorn.run(app, host="0.0.0.0", port=port)
# BUT passing the app INSTANCE to uvicorn.run inside the module can cause reloading issues, 
# although without workers it's fine. It's better to pass "main:app".
content = content.replace(
    'uvicorn.run(app, host="0.0.0.0", port=port)',
    'uvicorn.run("main:app", host="0.0.0.0", port=port)'
)

with open(filepath, "w", encoding="utf-8", newline="") as f:
    f.write(content)
