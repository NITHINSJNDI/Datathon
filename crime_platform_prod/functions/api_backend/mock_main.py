import re
import os

filepath = r"c:\Users\NITHIN S J\OneDrive\Desktop\datathon\crime_platform_prod\backend\main.py"
with open(filepath, "r", encoding="utf-8") as f:
    content = f.read()

content = content.replace("ingestor = DataIngestor()", "ingestor = None")
content = content.replace("router_agent = RouterAgent(ingestor.df)", "router_agent = RouterAgent(None)")

with open(filepath, "w", encoding="utf-8", newline="") as f:
    f.write(content)
