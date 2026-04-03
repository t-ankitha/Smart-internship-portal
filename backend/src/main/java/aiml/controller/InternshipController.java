package aiml.controller;

import aiml.entity.Internship;
import aiml.entity.Student;
import aiml.service.InternshipService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/internships")
@RequiredArgsConstructor
public class InternshipController {

    private final InternshipService internshipService;

    @GetMapping
    public List<Internship> getAll(@RequestParam(required = false) String status) {
        return internshipService.getAll(status);
    }

    @GetMapping("/{id}")
    public Internship getById(@PathVariable Long id) {
        return internshipService.getById(id);
    }

    @PostMapping
    public Internship create(@RequestBody Internship internship) {
        return internshipService.create(internship);
    }

    @PutMapping("/{id}")
    public Internship update(@PathVariable Long id, @RequestBody Internship internship) {
        return internshipService.update(id, internship);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        internshipService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/search")
    public List<Internship> search(@RequestParam String q) {
        return internshipService.searchAll(q);
    }

    @GetMapping("/domains")
    public List<String> getDomains() {
        return internshipService.getDomains();
    }

    @GetMapping("/{id}/matched-students")
    public List<Student> getMatchedStudents(@PathVariable Long id) {
        return internshipService.getMatchedStudents(id);
    }
}
