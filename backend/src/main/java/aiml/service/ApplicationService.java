package aiml.service;

import aiml.entity.Application;
import aiml.entity.Application.ApplicationStatus;
import aiml.entity.Internship;
import aiml.entity.Student;
import aiml.repository.ApplicationRepository;
import aiml.repository.InternshipRepository;
import aiml.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
@RequiredArgsConstructor
public class ApplicationService {

    private final ApplicationRepository appRepo;
    private final StudentRepository studentRepo;
    private final InternshipRepository internshipRepo;

    public Application apply(Long studentId, Long internshipId, String coverLetter) {
        if (appRepo.existsByStudentIdAndInternshipId(studentId, internshipId)) {
            throw new IllegalStateException("Already applied to this internship");
        }
        Student student = studentRepo.findById(studentId)
                .orElseThrow(() -> new NoSuchElementException("Student not found"));
        Internship internship = internshipRepo.findById(internshipId)
                .orElseThrow(() -> new NoSuchElementException("Internship not found"));

        Application app = Application.builder()
                .student(student)
                .internship(internship)
                .coverLetter(coverLetter)
                .status(ApplicationStatus.PENDING)
                .build();
        return appRepo.save(app);
    }

    public List<Application> getByStudent(Long studentId) {
        return appRepo.findByStudentId(studentId);
    }

    public List<Application> getByInternship(Long internshipId) {
        return appRepo.findByInternshipId(internshipId);
    }

    public Application updateStatus(Long id, String status) {
        Application app = appRepo.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Application not found: " + id));
        app.setStatus(ApplicationStatus.valueOf(status.toUpperCase()));
        return appRepo.save(app);
    }

    public void withdraw(Long id) {
        if (!appRepo.existsById(id)) throw new NoSuchElementException("Application not found: " + id);
        appRepo.deleteById(id);
    }

    public Map<String, Object> getStats() {
        Map<String, Object> stats = new LinkedHashMap<>();
        stats.put("total",       appRepo.count());
        stats.put("pending",     appRepo.countByStatus(ApplicationStatus.PENDING));
        stats.put("reviewing",   appRepo.countByStatus(ApplicationStatus.REVIEWING));
        stats.put("shortlisted", appRepo.countByStatus(ApplicationStatus.SHORTLISTED));
        stats.put("accepted",    appRepo.countByStatus(ApplicationStatus.ACCEPTED));
        stats.put("rejected",    appRepo.countByStatus(ApplicationStatus.REJECTED));
        return stats;
    }
}
