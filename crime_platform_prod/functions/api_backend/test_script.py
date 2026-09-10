import sys
sys.path.append('c:/Users/NITHIN S J/OneDrive/Desktop/datathon/crime_platform_prod/backend')
import quickml_catalyst

prompt='''You are a helpful crime analytics assistant.
CRITICALLY IMPORTANT: Answer ONLY the specific data requested. If asked for a specific value (like a score), output ONLY that value. Do not include conversational filler, IDs, names, or other unsolicited attributes.

CONTEXT (Database & ML Model Data):
{"genderData": [{"name": "Male", "value": 78}]}

USER QUESTION:
Is any particular gender person guilty of committing a lot of crimes?

ANSWER (in English, direct and minimal):'''

res = quickml_catalyst.generate_quickml_response(prompt)
with open('test_llm_answer.txt', 'w', encoding='utf-8') as f:
    f.write(res)
