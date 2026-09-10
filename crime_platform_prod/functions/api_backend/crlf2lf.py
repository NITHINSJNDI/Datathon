import os

filepath = r"c:\Users\NITHIN S J\OneDrive\Desktop\datathon\crime_platform_prod\backend\run.sh"
with open(filepath, "rb") as f:
    content = f.read()

content = content.replace(b"\r\n", b"\n")

with open(filepath, "wb") as f:
    f.write(content)
