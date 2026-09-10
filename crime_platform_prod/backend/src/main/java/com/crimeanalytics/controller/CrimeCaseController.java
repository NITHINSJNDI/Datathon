package com.crimeanalytics.controller;

import com.crimeanalytics.model.CrimeCase;
import com.crimeanalytics.service.CrimeCaseService;
import com.crimeanalytics.service.CaseAnalyzerService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/cases")
public class CrimeCaseController {

    @Autowired
    private CrimeCaseService crimeCaseService;

    @Autowired
    private CaseAnalyzerService caseAnalyzerService;

    @GetMapping
    public List<CrimeCase> getAllCases() {
        return crimeCaseService.getAllCases();
    }

    @GetMapping("/month/{month}/year/{year}")
    public List<CrimeCase> getCasesByMonthAndYear(@PathVariable String month, @PathVariable int year) {
        return crimeCaseService.getCasesByMonthAndYear(month, year);
    }

    @GetMapping("/major-heads/{majorHeads}")
    public List<CrimeCase> getCasesByMajorHeads(@PathVariable String majorHeads) {
        return crimeCaseService.getCasesByMajorHeads(majorHeads);
    }

    @GetMapping("/crime-type/{crimeType}")
    public List<CrimeCase> getCasesByCrimeType(@PathVariable String crimeType) {
        return crimeCaseService.getCasesByCrimeType(crimeType);
    }

    @GetMapping("/recent")
    public List<CrimeCase> getRecentCases() {
        return crimeCaseService.getRecentCases();
    }

    @GetMapping("/ytd")
    public List<CrimeCase> getCasesWithYtdCount() {
        return crimeCaseService.getCasesWithYtdCount();
    }

    @PostMapping
    public CrimeCase createCase(@RequestBody CrimeCase crimeCase) {
        return crimeCaseService.createCase(crimeCase);
    }

    @PutMapping("/{caseId}")
    public CrimeCase updateCase(@PathVariable String caseId, @RequestBody CrimeCase crimeCaseDetails) {
        return crimeCaseService.updateCase(caseId, crimeCaseDetails);
    }

    @DeleteMapping("/{caseId}")
    public ResponseEntity<?> deleteCase(@PathVariable String caseId) {
        crimeCaseService.deleteCase(caseId);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/{caseId}/analyze")
    public ResponseEntity<Map<String, Object>> analyzeCase(@PathVariable String caseId) {
        Map<String, Object> analysis = caseAnalyzerService.analyzeCase(caseId);
        return ResponseEntity.ok(analysis);
    }
}