package com.example.admissions.domain;

import jakarta.persistence.*;

@Entity
@Table(name = "application_departments")
public class ApplicationDepartment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "application_id", nullable = false)
    private Application application;

    // XOR: departmentId(마스터) 또는 customName(직접입력) 중 하나만 (스펙 4절 제약)
    @Column(name = "department_id")
    private Long departmentId;

    @Column(name = "custom_name", length = 200)
    private String customName;

    @Column(name = "preference_order", nullable = false)
    private int preferenceOrder;

    protected ApplicationDepartment() {}

    public ApplicationDepartment(Long departmentId, String customName, int preferenceOrder) {
        this.departmentId = departmentId;
        this.customName = customName;
        this.preferenceOrder = preferenceOrder;
    }

    public Long getId() { return id; }
    public Application getApplication() { return application; }
    public void setApplication(Application application) { this.application = application; }
    public Long getDepartmentId() { return departmentId; }
    public String getCustomName() { return customName; }
    public int getPreferenceOrder() { return preferenceOrder; }
}
