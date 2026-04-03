package aiml.repository;

import aiml.entity.Internship;
import aiml.entity.Internship.InternshipStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface InternshipRepository extends JpaRepository<Internship, Long> {

    List<Internship> findByStatus(InternshipStatus status);

    @Query("SELECT DISTINCT i.domain FROM Internship i WHERE i.domain IS NOT NULL ORDER BY i.domain")
    List<String> findAllDomains();

    @Query("SELECT i FROM Internship i WHERE " +
           "LOWER(i.title) LIKE LOWER(CONCAT('%',:q,'%')) OR " +
           "LOWER(i.company) LIKE LOWER(CONCAT('%',:q,'%')) OR " +
           "LOWER(i.domain) LIKE LOWER(CONCAT('%',:q,'%'))")
    List<Internship> search(@Param("q") String query);
}
