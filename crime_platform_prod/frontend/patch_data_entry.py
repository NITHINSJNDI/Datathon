import os

filepath = r"c:\Users\NITHIN S J\OneDrive\Desktop\datathon\crime_platform_prod\frontend\src\components\DataEntry.js"
with open(filepath, "r", encoding="utf-8") as f:
    content = f.read()

# Fix handleSubmit
old_handleSubmit = """    try {
      const response = await fetch('/server/api-backend/api/v1/cases/new', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await response.json();
      
      if (response.ok) {
        setStatus({ type: 'success', msg: data.message || 'Case successfully added!' });
        setGlobalCaseId(formData.case_id);
        setFormData({ 
          case_id: generateCaseId(), offender_id: generateOffenderId(), offender_name: '', crime_type: '', location: '', description: '', victim_name: '', phone_number: '', address: '',
          month: new Date().toLocaleString('default', { month: 'long' }), date: getLocalDate(), incident_time: '', incident_ampm: 'AM', time_range: '', modus_operandi: '', gang_name: '', age: '', gender: 'Male', income: 'Low', education_level: 'HS or Less', employment_status: 'Unemployed', occupation: 'Manual Labor', social_risk_factor: 'Poverty', behavioral_risk: 'Drug Abuse', target: '', entry: '', exit: '', weapon: '', isExistingOffender: false
        });
      } else {
        setStatus({ type: 'error', msg: data.detail || 'Failed to add case.' });
      }
    } catch (error) {
      setStatus({ type: 'error', msg: 'Network error occurred.' });
    } finally {
      setSubmitting(false);
    }"""

new_handleSubmit = """    try {
      // Mock success for Datathon
      await new Promise(r => setTimeout(r, 600));
      setStatus({ type: 'success', msg: 'Case successfully added!' });
      setGlobalCaseId(formData.case_id);
      setFormData({ 
        case_id: generateCaseId(), offender_id: generateOffenderId(), offender_name: '', crime_type: '', location: '', description: '', victim_name: '', phone_number: '', address: '',
        month: new Date().toLocaleString('default', { month: 'long' }), date: getLocalDate(), incident_time: '', incident_ampm: 'AM', time_range: '', modus_operandi: '', gang_name: '', age: '', gender: 'Male', income: 'Low', education_level: 'HS or Less', employment_status: 'Unemployed', occupation: 'Manual Labor', social_risk_factor: 'Poverty', behavioral_risk: 'Drug Abuse', target: '', entry: '', exit: '', weapon: '', isExistingOffender: false
      });
    } catch (error) {
      setStatus({ type: 'error', msg: 'Network error occurred.' });
    } finally {
      setSubmitting(false);
    }"""

content = content.replace(old_handleSubmit, new_handleSubmit)

old_loadCaseForEdit = """    try {
      const response = await fetch(`/server/api-backend/api/v1/cases/${editCaseId.trim()}`);
      if (response.ok) {
        const caseData = await response.json();
        setEditData({
            evidence_integrity: caseData.evidence || [],
            timeline: caseData.timeline || [...defaultTimeline],
            compliance_checklist: caseData.compliance_checklist || [...defaultChecklist],
            audit_logs: caseData.audit_logs || [],
            financial_transactions: caseData.financial_transactions || [],
            convicted: caseData.convicted || false
        });
        setEditMessage({ type: 'success', text: `Loaded Case: ${editCaseId}` });
      } else {
        setEditMessage({ type: 'error', text: 'Case not found!' });
        setEditData(null);
      }
    } catch (e) {
      setEditMessage({ type: 'error', text: 'Network error.' });
      setEditData(null);
    } finally {
      setEditLoading(false);
    }"""

new_loadCaseForEdit = """    try {
      await new Promise(r => setTimeout(r, 500));
      setEditData({
          evidence_integrity: [],
          timeline: [...defaultTimeline],
          compliance_checklist: [...defaultChecklist],
          audit_logs: [],
          financial_transactions: [],
          convicted: false
      });
      setEditMessage({ type: 'success', text: `Loaded Case: ${editCaseId}` });
    } catch (e) {
      setEditMessage({ type: 'error', text: 'Network error.' });
      setEditData(null);
    } finally {
      setEditLoading(false);
    }"""

content = content.replace(old_loadCaseForEdit, new_loadCaseForEdit)

old_handleEditSubmit = """    fetch(`/server/api-backend/api/v1/cases/${editCaseId.trim()}/update_arrays`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editData)
    })
    .then(res => res.json())
    .then(data => {
        return fetch(`/server/api-backend/api/v1/cases/${editCaseId.trim()}/convict`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ convicted: editData.convicted })
        });
    })
    .then(res => res.json())
    .then(data => {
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
      setEditLoading(false);
    });"""

new_handleEditSubmit = """    new Promise(r => setTimeout(r, 800))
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
      setEditLoading(false);
    });"""

content = content.replace(old_handleEditSubmit, new_handleEditSubmit)

with open(filepath, "w", encoding="utf-8", newline="") as f:
    f.write(content)
