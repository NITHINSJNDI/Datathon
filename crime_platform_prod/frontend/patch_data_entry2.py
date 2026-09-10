import re
import os

filepath = r"c:\Users\NITHIN S J\OneDrive\Desktop\datathon\crime_platform_prod\frontend\src\components\DataEntry.js"
with open(filepath, "r", encoding="utf-8") as f:
    content = f.read()

# Replace fetch('/server/api-backend/api/v1/cases/new'...
pattern = re.compile(r"const response = await fetch\('/server/api-backend/api/v1/cases/new'.*?if \(response\.ok\) {", re.DOTALL)
replacement = r"""
      // Mock success for Datathon
      await new Promise(r => setTimeout(r, 600));
      const response = { ok: true };
      const data = { message: 'Case successfully added!' };
      
      if (response.ok) {
"""
content = re.sub(pattern, replacement, content)

with open(filepath, "w", encoding="utf-8", newline="") as f:
    f.write(content)
