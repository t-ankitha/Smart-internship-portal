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
public class InternshipService {

    private final InternshipRepository internshipRepo;
    private final StudentRepository studentRepo;

    public List<Internship> getAll(String status) {
        if (status != null && !status.isBlank()) {
            try {
                return internshipRepo.findByStatus(Internship.InternshipStatus.valueOf(status.toUpperCase()));
            } catch (IllegalArgumentException e) {
                return internshipRepo.findAll();
            }
        }
        return internshipRepo.findAll();
    }

    public Internship getById(Long id) {
        return internshipRepo.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Internship not found: " + id));
    }

    public Internship create(Internship internship) {
        return internshipRepo.save(internship);
    }

    public Internship update(Long id, Internship updated) {
        Internship existing = getById(id);
        updated.setId(existing.getId());
        return internshipRepo.save(updated);
    }

    public void delete(Long id) {
        if (!internshipRepo.existsById(id)) throw new NoSuchElementException("Internship not found: " + id);
        internshipRepo.deleteById(id);
    }

    public List<String> search(String q) {
        return internshipRepo.search(q).stream().map(Internship::getTitle).collect(Collectors.toList());
    }

    public List<Internship> searchAll(String q) {
        return internshipRepo.search(q);
    }

    public List<String> getDomains() {
        return internshipRepo.findAllDomains();
    }

    /** Return students whose skills match this internship's required skills */
    public List<Student> getMatchedStudents(Long internshipId) {
        Internship internship = getById(internshipId);
        if (internship.getRequiredSkills() == null || internship.getRequiredSkills().isBlank())
            return Collections.emptyList();

        Set<String> required = Arrays.stream(internship.getRequiredSkills().split("[,;\\s]+"))
                .map(String::toLowerCase).filter(s -> !s.isBlank()).collect(Collectors.toSet());

        return studentRepo.findAll().stream()
                .filter(s -> s.getStatus() == Student.StudentStatus.ACTIVE)
                .filter(s -> {
                    if (s.getSkills() == null) return false;
                    Set<String> studentSkills = Arrays.stream(s.getSkills().split("[,;\\s]+"))
                            .map(String::toLowerCase).filter(sk -> !sk.isBlank()).collect(Collectors.toSet());
                    return studentSkills.stream().anyMatch(required::contains);
                })
                .collect(Collectors.toList());
    }
}
