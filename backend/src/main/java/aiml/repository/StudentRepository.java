package aiml.repository;

import aiml.entity.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface StudentRepository extends JpaRepository<Student, Long> {

    @Query("SELECT s FROM Student s WHERE " +
           "LOWER(s.name) LIKE LOWER(CONCAT('%',:q,'%')) OR " +
           "LOWER(s.email) LIKE LOWER(CONCAT('%',:q,'%')) OR " +
           "LOWER(s.college) LIKE LOWER(CONCAT('%',:q,'%'))")
    List<Student> search(@Param("q") String query);

    boolean existsByEmail(String email);
}
