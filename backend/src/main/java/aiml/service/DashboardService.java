package aiml.service;

import aiml.entity.Application.ApplicationStatus;
import aiml.entity.Internship.InternshipStatus;
import aiml.entity.Student.StudentStatus;
import aiml.repository.ApplicationRepository;
import aiml.repository.InternshipRepository;
import aiml.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.LinkedHashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final StudentRepository studentRepo;
    private final InternshipRepository internshipRepo;
    private final ApplicationRepository appRepo;

    public Map<String, Object> getStats() {
        Map<String, Object> stats = new LinkedHashMap<>();
        stats.put("totalStudents",      studentRepo.count());
        stats.put("activeStudents",     studentRepo.findAll().stream()
                .filter(s -> s.getStatus() == StudentStatus.ACTIVE).count());
        stats.put("totalInternships",   internshipRepo.count());
        stats.put("openInternships",    internshipRepo.findByStatus(InternshipStatus.OPEN).size());
        stats.put("totalApplications",  appRepo.count());
        stats.put("pendingApplications",appRepo.countByStatus(ApplicationStatus.PENDING));
        stats.put("acceptedApplications",appRepo.countByStatus(ApplicationStatus.ACCEPTED));
        stats.put("placedStudents",     appRepo.countPlacedStudents());
        return stats;
    }
}
