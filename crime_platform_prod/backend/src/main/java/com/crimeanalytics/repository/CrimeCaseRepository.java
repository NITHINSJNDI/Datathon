package com.crimeanalytics.repository;

import com.crimeanalytics.model.CrimeCase;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface CrimeCaseRepository extends JpaRepository<CrimeCase, String> {

    @Query("SELECT c FROM CrimeCase c WHERE c.reportingMonth = :month AND c.reportingYear = :year")
    List<CrimeCase> findByMonthAndYear(@Param("month") String month, @Param("year") int year);

    @Query("SELECT c FROM CrimeCase c WHERE c.majorHeads = :majorHeads")
    List<CrimeCase> findByMajorHeads(@Param("majorHeads") String majorHeads);

    @Query("SELECT c FROM CrimeCase c WHERE c.crimeType = :crimeType")
    List<CrimeCase> findByCrimeType(@Param("crimeType") String crimeType);

    @Query("SELECT c FROM CrimeCase c ORDER BY c.reportingYear DESC, c.reportingMonth DESC")
    List<CrimeCase> findRecentCases();

    @Query("SELECT c FROM CrimeCase c WHERE c.ytdCount > 0")
    List<CrimeCase> findCasesWithYtdCount();
}