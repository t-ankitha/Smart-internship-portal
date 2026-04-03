package aiml.repository;

import aiml.entity.Application;
import aiml.entity.Application.ApplicationStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Map;

public interface ApplicationRepository extends JpaRepository<Application, Long> {

    List<Application> findByStudentId(Long studentId);

    List<Application> findByInternshipId(Long internshipId);

    boolean existsByStudentIdAndInternshipId(Long studentId, Long internshipId);

    long countByStatus(ApplicationStatus status);

    @Query("SELECT COUNT(DISTINCT a.student.id) FROM Application a WHERE a.status = 'ACCEPTED'")
    long countPlacedStudents();
}
