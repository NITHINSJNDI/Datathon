import os

src_dir = r"c:\Users\NITHIN S J\OneDrive\Desktop\datathon\crime_platform_prod\frontend\src\components"
search_url = "https://api-backend-50044189054.development.catalystappsail.in/api/v1"
replace_url = "/server/api-backend/api/v1"

for filename in os.listdir(src_dir):
    if filename.endswith(".js"):
        filepath = os.path.join(src_dir, filename)
        with open(filepath, "r", encoding="utf-8") as f:
            content = f.read()
            
        if search_url in content:
            content = content.replace(search_url, replace_url)
            with open(filepath, "w", encoding="utf-8", newline="") as f:
                f.write(content)
