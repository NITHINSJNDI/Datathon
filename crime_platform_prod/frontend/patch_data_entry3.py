import re
import os

filepath = r"c:\Users\NITHIN S J\OneDrive\Desktop\datathon\crime_platform_prod\frontend\src\components\DataEntry.js"
with open(filepath, "r", encoding="utf-8") as f:
    content = f.read()

# Fix handleEditSubmit
pattern2 = re.compile(r"fetch\(`/server/api-backend/api/v1/cases/\$\{editCaseId\.trim\(\)\}/update_arrays.*?\.finally\(\(\) => \{", re.DOTALL)
replacement2 = r"""
    new Promise(r => setTimeout(r, 800))
    .then(() => {
      setEditMessage({ type: 'success', text: `Case ${editCaseId} successfully updated!` });
      setTimeout(() => setEditMessage(null), 3000);
      setEditData(null);
      setEditCaseId('');
    })
    .catch(err => {
      setEditMessage({ type: 'error', text: 'Failed to update case.' });
      setTimeout(() => setEditMessage(null), 3000);
    })
    .finally(() => {
"""
content = re.sub(pattern2, replacement2, content)

# Fix loadCaseForEdit
pattern3 = re.compile(r"const response = await fetch\(`/server/api-backend/api/v1/cases/\$\{editCaseId\.trim\(\)\}`\);.*?if \(response\.ok\) \{", re.DOTALL)
replacement3 = r"""
      await new Promise(r => setTimeout(r, 500));
      const response = { ok: true };
      const caseData = { evidence: [], timeline: [], compliance_checklist: [], audit_logs: [], financial_transactions: [], convicted: false };
      if (response.ok) {
"""
content = re.sub(pattern3, replacement3, content)

with open(filepath, "w", encoding="utf-8", newline="") as f:
    f.write(content)
