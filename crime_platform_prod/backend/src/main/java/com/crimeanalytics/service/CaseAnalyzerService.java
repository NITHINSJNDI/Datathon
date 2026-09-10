package com.crimeanalytics.service;

import com.crimeanalytics.model.CrimeCase;
import org.springframework.stereotype.Service;
import java.util.*;

@Service
public class CaseAnalyzerService {

    private final CrimeCaseService crimeCaseService;

    public CaseAnalyzerService(CrimeCaseService crimeCaseService) {
        this.crimeCaseService = crimeCaseService;
    }

    public Map<String, Object> analyzeCase(String caseId) {
        CrimeCase crimeCase = crimeCaseService.getCaseById(caseId).orElse(null);
        if (crimeCase == null) {
            return Collections.singletonMap("error", "Case not found in database.");
        }
        return buildAnalysisResult(crimeCase);
    }

    private Map<String, Object> buildAnalysisResult(CrimeCase crimeCase) {
        Map<String, Object> result = new HashMap<>();
        List<String> aiSummary = new ArrayList<>();
        aiSummary.add("Incident: " + crimeCase.getCrimeType() + " reported at " + crimeCase.getLocation());
        aiSummary.add("Key Details: The incident occurred on " + crimeCase.getDate() + ", in the time range of " + crimeCase.getTimeRange() + ".");
        if (crimeCase.getDescription() != null && !crimeCase.getDescription().isEmpty()) {
            List<String> sentences = splitSentences(crimeCase.getDescription());
            if (!sentences.isEmpty()) {
                aiSummary.add("Brief: " + sentences.get(0));
            }
        }
        result.put("aiSummary", aiSummary);
        result.put("similarCases", generateSimilarCases(crimeCase));
        result.put("recommendations", generateRecommendations(crimeCase));
        result.put("missingEvidence", identifyMissingEvidence(crimeCase));
        Map<String, Object> activeCase = new HashMap<>();
        activeCase.put("caseId", crimeCase.getCaseId());
        activeCase.put("timeline", crimeCase.getTimeline());
        result.put("activeCase", activeCase);
        return result;
    }

    private List<String> splitSentences(String text) {
        if (text == null || text.isEmpty()) {
            return Collections.emptyList();
        }
        return Arrays.stream(text.split("\\."))
                .filter(s -> s.trim().length() > 10)
                .collect(java.util.stream.Collectors.toList());
    }

    @SuppressWarnings("unchecked")
    private List<Map<String, Object>> generateSimilarCases(CrimeCase targetCase) {
        List<CrimeCase> allCases = (List<CrimeCase>) crimeCaseService.getAllCases();
        if (allCases.size() <= 1) {
            return Collections.emptyList();
        }
        Set<String> targetWords = extractWords(
                targetCase.getCrimeType() + " " + targetCase.getDescription() + " " +
                        targetCase.getLocation() + " " + targetCase.getModusOperandi()
        );
        List<Map<String, Object>> similarCases = new ArrayList<>();
        for (CrimeCase crimeCase : allCases) {
            if (crimeCase.getCaseId().equals(targetCase.getCaseId())) {
                continue;
            }
            Set<String> words = extractWords(
                    crimeCase.getCrimeType() + " " + crimeCase.getDescription() + " " +
                            crimeCase.getLocation() + " " + crimeCase.getModusOperandi()
            );
            double intersection = 0;
            Set<String> union = new HashSet<>(targetWords);
            union.addAll(words);
            if (!union.isEmpty()) {
                intersection = (double) targetWords.size() / union.size();
            }
            if (intersection > 0.05) {
                int matchPercent = (int) (intersection * 100);
                if (matchPercent > 99) {
                    matchPercent = 99;
                }
                List<String> reasons = new ArrayList<>();
                if (crimeCase.getCrimeType().equals(targetCase.getCrimeType())) {
                    reasons.add("Matching crime type: " + crimeCase.getCrimeType());
                }
                if (crimeCase.getLocation().equals(targetCase.getLocation())) {
                    reasons.add("Same location: " + crimeCase.getLocation());
                }
                reasons.add("Contextual text similarity score of " + String.format("%.2f", intersection));
                Map<String, Object> similarCase = new HashMap<>();
                similarCase.put("caseId", crimeCase.getCaseId());
                similarCase.put("matchPercent", matchPercent);
                similarCase.put("reasons", reasons);
                similarCase.put("outcome", matchPercent > 60 ? "Suspects identified and apprehended" : "Investigation ongoing");
                similarCases.add(similarCase);
            }
        }
        similarCases.sort((a, b) -> Integer.compare((int) b.get("matchPercent"), (int) a.get("matchPercent")));
        return similarCases.size() > 3 ? similarCases.subList(0, Math.min(3, similarCases.size())) : similarCases;
    }

    private Set<String> extractWords(String text) {
        Set<String> words = new HashSet<>();
        String[] split = text.split("\\s+");
        for (String word : split) {
            word = word.replaceAll("[^a-zA-Z]", "").toLowerCase();
            if (!word.isEmpty()) {
                words.add(word);
            }
        }
        return words;
    }
}