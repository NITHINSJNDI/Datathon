package com.crimeanalytics.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import javax.persistence.Entity;
import javax.persistence.Id;
import javax.persistence.Table;
import java.time.LocalDate;

@Entity
@Table(name = "crime_cases")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class CrimeCase {

    @Id
    private String caseId;

    private String headsOfCrime;

    private String majorHeads;

    private String minorHeads;

    private int ytdCount;

    private int prevYearMonthCount;

    private int prevMonthCount;

    private int currentMonthCount;

    private String reportingMonth;

    private int reportingYear;

    private String location;

    private String crimeType;

    private String description;

    private String date;

    private String timeRange;

    private String modusOperandi;

    private String gangName;

    private String offenderName;

    private String offenderId;

    private String age;

    private String gender;

    private String income;

    private String educationLevel;

    private String occupation;

    private String socialRiskFactor;

    private String behavioralRisk;

    private String target;

    private String entry;

    private String exit;

    private String weapon;

    private String[] auditLogs;

    private String[] evidenceIntegrity;

    private String[] timeline;

    private String[] complianceChecklist;

    private String firNumber;

    private String convicts;

    private String status;
}