import os

# 1. Fix main.py
main_py_path = r"c:\Users\NITHIN S J\OneDrive\Desktop\datathon\crime_platform_prod\backend\main.py"
with open(main_py_path, 'r', encoding='utf-8') as f:
    lines = f.readlines()

new_lines = []
skip = False
for i, line in enumerate(lines):
    if 'os.environ.get("APP_ENV") != "development"' in line:
        skip = True
    elif skip and 'raise HTTPException' in line:
        skip = False
        continue
    elif skip:
        continue
    else:
        new_lines.append(line)

with open(main_py_path, 'w', encoding='utf-8') as f:
    f.writelines(new_lines)


# 2. Fix AuditLogs.js
audit_js_path = r"c:\Users\NITHIN S J\OneDrive\Desktop\datathon\crime_platform_prod\frontend\src\components\AuditLogs.js"
with open(audit_js_path, 'r', encoding='utf-8') as f:
    audit_content = f.read()

audit_content = audit_content.replace('const filteredLogs = data.logs.filter(log =>', 'const filteredLogs = (data.logs || []).filter(log =>')

with open(audit_js_path, 'w', encoding='utf-8') as f:
    f.write(audit_content)


# 3. Fix HotspotMap.js
hotspot_js_path = r"c:\Users\NITHIN S J\OneDrive\Desktop\datathon\crime_platform_prod\frontend\src\components\HotspotMap.js"
with open(hotspot_js_path, 'r', encoding='utf-8') as f:
    hotspot_content = f.read()

hotspot_content = hotspot_content.replace('const filteredModalCrimes = (data.crimes || []).filter(c => {', 'const filteredModalCrimes = (data.crimes || []).filter(c => {')
# Wait, HotspotMap.js already has `(data.crimes || [])`! Let me check where the error is.
