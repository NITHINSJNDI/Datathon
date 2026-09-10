import os

# Fix InvestigatorSupport.js
inv_path = r"c:\Users\NITHIN S J\OneDrive\Desktop\datathon\crime_platform_prod\frontend\src\components\InvestigatorSupport.js"
with open(inv_path, 'r', encoding='utf-8') as f:
    content = f.read()

# Replace the destructuring to provide deeper defaults
old_str = "const { activeCase = {}, analysis = {} } = data;"
new_str = "const { activeCase = {}, analysis = { aiSummary: [], recommendations: [], missingEvidence: [], similarCases: [] } } = data;"
content = content.replace(old_str, new_str)

with open(inv_path, 'w', encoding='utf-8') as f:
    f.write(content)
