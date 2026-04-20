package com.studentmanagement.backend.repository;

import com.studentmanagement.backend.entity.Enrollment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface EnrollmentRepository extends JpaRepository<Enrollment, Integer> {
    List<Enrollment> findByCourse_CourseId(Integer courseId);
    List<Enrollment> findByStudent_StudentId(Integer studentId);
}
