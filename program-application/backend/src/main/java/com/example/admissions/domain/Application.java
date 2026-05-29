package com.example.admissions.domain;

import jakarta.persistence.*;
import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "applications")
public class Application {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "program_id", nullable = false)
    private Long programId;

    @Column(name = "requested_date", nullable = false)
    private LocalDate requestedDate;

    @Column(name = "school_name", nullable = false, length = 200)
    private String schoolName;

    @Column(name = "teacher_name", nullable = false, length = 100)
    private String teacherName;

    @Column(name = "teacher_email", nullable = false, length = 200)
    private String teacherEmail;

    @Column(name = "teacher_phone", nullable = false, length = 30)
    private String teacherPhone;

    @Column(name = "participant_count", nullable = false)
    private int participantCount;

    @Column(name = "preferred_time_slot", nullable = false, length = 100)
    private String preferredTimeSlot;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Venue venue;

    @Column(name = "venue_other", length = 200)
    private String venueOther;

    @Column(name = "target_grade_1", nullable = false)
    private boolean targetGrade1 = false;

    @Column(name = "target_grade_2", nullable = false)
    private boolean targetGrade2 = false;

    @Column(name = "target_grade_3", nullable = false)
    private boolean targetGrade3 = false;

    @Column(columnDefinition = "text")
    private String memo;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private ApplicationStatus status = ApplicationStatus.PENDING;

    @Column(name = "admin_memo", columnDefinition = "text")
    private String adminMemo;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    @Column(name = "updated_at")
    private Instant updatedAt;

    @OneToMany(mappedBy = "application", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<ApplicationDepartment> desiredDepartments = new ArrayList<>();

    public Application() {}

    public void addDesiredDepartment(ApplicationDepartment d) {
        d.setApplication(this);
        desiredDepartments.add(d);
    }

    public Long getId() { return id; }
    public Long getProgramId() { return programId; }
    public void setProgramId(Long programId) { this.programId = programId; }
    public LocalDate getRequestedDate() { return requestedDate; }
    public void setRequestedDate(LocalDate requestedDate) { this.requestedDate = requestedDate; }
    public String getSchoolName() { return schoolName; }
    public void setSchoolName(String schoolName) { this.schoolName = schoolName; }
    public String getTeacherName() { return teacherName; }
    public void setTeacherName(String teacherName) { this.teacherName = teacherName; }
    public String getTeacherEmail() { return teacherEmail; }
    public void setTeacherEmail(String teacherEmail) { this.teacherEmail = teacherEmail; }
    public String getTeacherPhone() { return teacherPhone; }
    public void setTeacherPhone(String teacherPhone) { this.teacherPhone = teacherPhone; }
    public int getParticipantCount() { return participantCount; }
    public void setParticipantCount(int participantCount) { this.participantCount = participantCount; }
    public String getPreferredTimeSlot() { return preferredTimeSlot; }
    public void setPreferredTimeSlot(String preferredTimeSlot) { this.preferredTimeSlot = preferredTimeSlot; }
    public Venue getVenue() { return venue; }
    public void setVenue(Venue venue) { this.venue = venue; }
    public String getVenueOther() { return venueOther; }
    public void setVenueOther(String venueOther) { this.venueOther = venueOther; }
    public boolean isTargetGrade1() { return targetGrade1; }
    public void setTargetGrade1(boolean v) { this.targetGrade1 = v; }
    public boolean isTargetGrade2() { return targetGrade2; }
    public void setTargetGrade2(boolean v) { this.targetGrade2 = v; }
    public boolean isTargetGrade3() { return targetGrade3; }
    public void setTargetGrade3(boolean v) { this.targetGrade3 = v; }
    public String getMemo() { return memo; }
    public void setMemo(String memo) { this.memo = memo; }
    public ApplicationStatus getStatus() { return status; }
    public void setStatus(ApplicationStatus status) { this.status = status; }
    public String getAdminMemo() { return adminMemo; }
    public void setAdminMemo(String adminMemo) { this.adminMemo = adminMemo; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
    public List<ApplicationDepartment> getDesiredDepartments() { return desiredDepartments; }
}
