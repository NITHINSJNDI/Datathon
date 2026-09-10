import re
import os

filepath = r"c:\Users\NITHIN S J\OneDrive\Desktop\datathon\crime_platform_prod\backend\database_catalyst.py"
with open(filepath, "r", encoding="utf-8") as f:
    content = f.read()

content = content.replace("app = None # get_catalyst_app()", "app = get_catalyst_app()")

with open(filepath, "w", encoding="utf-8", newline="") as f:
    f.write(content)
