import os

target = 'https://api-backend-50044189054.development.catalystappsail.in/api/v1'
replacement = '/server/api-backend/api/v1'
directory = r'c:\Users\NITHIN S J\OneDrive\Desktop\datathon\crime_platform_prod\frontend\src'

count = 0
for root, _, files in os.walk(directory):
    for file in files:
        if file.endswith('.js'):
            filepath = os.path.join(root, file)
            with open(filepath, 'r', encoding='utf-8') as f:
                content = f.read()
            
            if target in content:
                content = content.replace(target, replacement)
                with open(filepath, 'w', encoding='utf-8') as f:
                    f.write(content)
                print(f"Replaced in {filepath}")
                count += 1

print(f"Total files modified: {count}")
