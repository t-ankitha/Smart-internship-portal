package aiml.service;

import aiml.entity.Internship;
import aiml.entity.Student;
import aiml.repository.InternshipRepository;
import aiml.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class StudentService {

    private final StudentRepository studentRepo;
    private final InternshipRepository internshipRepo;

    public List<Student> getAll(String search) {
        if (search != null && !search.isBlank()) {
            return studentRepo.search(search.trim());
        }
        return studentRepo.findAll();
    }

    public Student getById(Long id) {
        return studentRepo.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Student not found: " + id));
    }

    public Student create(Student student) {
        return studentRepo.save(student);
    }

    public Student update(Long id, Student updated) {
        Student existing = getById(id);
        updated.setId(existing.getId());
        return studentRepo.save(updated);
    }

    public void delete(Long id) {
        if (!studentRepo.existsById(id)) throw new NoSuchElementException("Student not found: " + id);
        studentRepo.deleteById(id);
    }

    /** Simple skill-based matching: return internships whose requiredSkills overlap with student skills */
    public List<Internship> getMatchedInternships(Long studentId) {
        Student student = getById(studentId);
        if (student.getSkills() == null || student.getSkills().isBlank()) return Collections.emptyList();

        Set<String> studentSkills = Arrays.stream(student.getSkills().split("[,;\\s]+"))
                .map(String::toLowerCase).filter(s -> !s.isBlank()).collect(Collectors.toSet());

        return internshipRepo.findAll().stream()
                .filter(i -> i.getStatus() == Internship.InternshipStatus.OPEN)
                .filter(i -> {
                    if (i.getRequiredSkills() == null) return false;
                    Set<String> required = Arrays.stream(i.getRequiredSkills().split("[,;\\s]+"))
                            .map(String::toLowerCase).filter(s -> !s.isBlank()).collect(Collectors.toSet());
                    return required.stream().anyMatch(studentSkills::contains);
                })
                .collect(Collectors.toList());
    }
}
