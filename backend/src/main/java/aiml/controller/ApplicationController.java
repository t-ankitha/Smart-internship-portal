package aiml.controller;

import aiml.entity.Application;
import aiml.service.ApplicationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/applications")
@RequiredArgsConstructor
public class ApplicationController {

    private final ApplicationService applicationService;

    @PostMapping
    public Application apply(@RequestBody Map<String, Object> body) {
        Long studentId    = Long.valueOf(body.get("studentId").toString());
        Long internshipId = Long.valueOf(body.get("internshipId").toString());
        String coverLetter = body.getOrDefault("coverLetter", "").toString();
        return applicationService.apply(studentId, internshipId, coverLetter);
    }

    @GetMapping("/student/{studentId}")
    public List<Application> getByStudent(@PathVariable Long studentId) {
        return applicationService.getByStudent(studentId);
    }

    @GetMapping("/internship/{internshipId}")
    public List<Application> getByInternship(@PathVariable Long internshipId) {
        return applicationService.getByInternship(internshipId);
    }

    @PatchMapping("/{id}/status")
    public Application updateStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        return applicationService.updateStatus(id, body.get("status"));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> withdraw(@PathVariable Long id) {
        applicationService.withdraw(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/stats")
    public Map<String, Object> getStats() {
        return applicationService.getStats();
    }
}
