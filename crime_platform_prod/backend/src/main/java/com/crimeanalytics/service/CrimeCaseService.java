package com.crimeanalytics.service;

import com.crimeanalytics.model.CrimeCase;
import com.crimeanalytics.repository.CrimeCaseRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.Optional;

@Service
public class CrimeCaseService {

    @Autowired
    private CrimeCaseRepository crimeCaseRepository;

    public List<CrimeCase> getAllCases() {
        return crimeCaseRepository.findAll();
    }

    public List<CrimeCase> getCasesByMonthAndYear(String month, int year) {
        return crimeCaseRepository.findByMonthAndYear(month, year);
    }

    public List<CrimeCase> getCasesByMajorHeads(String majorHeads) {
        return crimeCaseRepository.findByMajorHeads(majorHeads);
    }

    public List<CrimeCase> getCasesByCrimeType(String crimeType) {
        return crimeCaseRepository.findByCrimeType(crimeType);
    }

    public List<CrimeCase> getRecentCases() {
        return crimeCaseRepository.findRecentCases();
    }

    public List<CrimeCase> getCasesWithYtdCount() {
        return crimeCaseRepository.findCasesWithYtdCount();
    }

    @Transactional
    public CrimeCase createCase(CrimeCase crimeCase) {
        return crimeCaseRepository.save(crimeCase);
    }

    @Transactional
    public CrimeCase updateCase(String caseId, CrimeCase crimeCaseDetails) {
        CrimeCase crimeCase = crimeCaseRepository.findById(caseId).orElseThrow(
                () -> new RuntimeException("Case not found with id: " + caseId)
        );
        crimeCase.setHeadsOfCrime(crimeCaseDetails.getHeadsOfCrime());
        crimeCase.setMajorHeads(crimeCaseDetails.getMajorHeads());
        crimeCase.setMinorHeads(crimeCaseDetails.getMinorHeads());
        crimeCase.setYtdCount(crimeCaseDetails.getYtdCount());
        crimeCase.setPrevYearMonthCount(crimeCaseDetails.getPrevYearMonthCount());
        crimeCase.setPrevMonthCount(crimeCaseDetails.getPrevMonthCount());
        crimeCase.setCurrentMonthCount(crimeCaseDetails.getCurrentMonthCount());
        crimeCase.setReportingMonth(crimeCaseDetails.getReportingMonth());
        crimeCase.setReportingYear(crimeCaseDetails.getReportingYear());
        crimeCase.setLocation(crimeCaseDetails.getLocation());
        crimeCase.setCrimeType(crimeCaseDetails.getCrimeType());
        crimeCase.setDescription(crimeCaseDetails.getDescription());
        crimeCase.setDate(crimeCaseDetails.getDate());
        crimeCase.setTimeRange(crimeCaseDetails.getTimeRange());
        crimeCase.setModusOperandi(crimeCaseDetails.getModusOperandi());
        crimeCase.setGangName(crimeCaseDetails.getGangName());
        crimeCase.setOffenderName(crimeCaseDetails.getOffenderName());
        crimeCase.setOffenderId(crimeCaseDetails.getOffenderId());
        crimeCase.setAge(crimeCaseDetails.getAge());
        crimeCase.setGender(crimeCaseDetails.getGender());
        crimeCase.setIncome(crimeCaseDetails.getIncome());
        crimeCase.setEducationLevel(crimeCaseDetails.getEducationLevel());
        crimeCase.setOccupation(crimeCaseDetails.getOccupation());
        crimeCase.setSocialRiskFactor(crimeCaseDetails.getSocialRiskFactor());
        crimeCase.setBehavioralRisk(crimeCaseDetails.getBehavioralRisk());
        crimeCase.setTarget(crimeCaseDetails.getTarget());
        crimeCase.setEntry(crimeCaseDetails.getEntry());
        crimeCase.setExit(crimeCaseDetails.getExit());
        crimeCase.setWeapon(crimeCaseDetails.getWeapon());
        crimeCase.setAuditLogs(crimeCaseDetails.getAuditLogs());
        crimeCase.setEvidenceIntegrity(crimeCaseDetails.getEvidenceIntegrity());
        crimeCase.setTimeline(crimeCaseDetails.getTimeline());
        crimeCase.setComplianceChecklist(crimeCaseDetails.getComplianceChecklist());
        crimeCase.setFirNumber(crimeCaseDetails.getFirNumber());
        crimeCase.setConvicts(crimeCaseDetails.getConvicts());
        crimeCase.setStatus(crimeCaseDetails.getStatus());
        return crimeCaseRepository.save(crimeCase);
    }

    @Transactional
    public void deleteCase(String caseId) {
        crimeCaseRepository.deleteById(caseId);
    }

    public Optional<CrimeCase> getCaseById(String caseId) {
        return crimeCaseRepository.findById(caseId);
    }
}