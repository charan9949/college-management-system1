package com.college.service;

import com.college.dto.*;
import com.college.entity.*;
import com.college.exception.*;
import com.college.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class FacultyService {

    private final FacultyRepository facultyRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public Page<FacultyDTO> getAllFaculty(String search, Pageable pageable) {
        Page<Faculty> facultyPage;
        if (search != null && !search.isEmpty()) {
            facultyPage = facultyRepository.searchFaculty(search, pageable);
        } else {
            facultyPage = facultyRepository.findAll(pageable);
        }
        return facultyPage.map(this::mapToDTO);
    }

    public FacultyDTO getFacultyById(Long id) {
        Faculty faculty = facultyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Faculty", "id", id));
        return mapToDTO(faculty);
    }

    public FacultyDTO getFacultyByUserId(Long userId) {
        Faculty faculty = facultyRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Faculty", "userId", userId));
        return mapToDTO(faculty);
    }

    @Transactional
    public FacultyDTO createFaculty(FacultyCreateRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new DuplicateResourceException("Email already exists: " + request.getEmail());
        }
        if (facultyRepository.existsByEmployeeId(request.getEmployeeId())) {
            throw new DuplicateResourceException("Employee ID already exists: " + request.getEmployeeId());
        }

        User user = User.builder()
                .name(request.getName())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(Role.FACULTY)
                .active(true)
                .build();
        user = userRepository.save(user);

        Faculty faculty = Faculty.builder()
                .user(user)
                .employeeId(request.getEmployeeId())
                .department(request.getDepartment())
                .designation(request.getDesignation())
                .qualification(request.getQualification())
                .experienceYears(request.getExperienceYears())
                .phone(request.getPhone())
                .dateOfJoining(request.getDateOfJoining())
                .build();
        faculty = facultyRepository.save(faculty);

        return mapToDTO(faculty);
    }

    @Transactional
    public FacultyDTO updateFaculty(Long id, FacultyCreateRequest request) {
        Faculty faculty = facultyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Faculty", "id", id));
        User user = faculty.getUser();

        user.setName(request.getName());
        if (!user.getEmail().equals(request.getEmail())) {
            if (userRepository.existsByEmail(request.getEmail())) {
                throw new DuplicateResourceException("Email already exists: " + request.getEmail());
            }
            user.setEmail(request.getEmail());
        }
        if (request.getPassword() != null && !request.getPassword().isEmpty()) {
            user.setPassword(passwordEncoder.encode(request.getPassword()));
        }
        userRepository.save(user);

        faculty.setDepartment(request.getDepartment());
        faculty.setDesignation(request.getDesignation());
        faculty.setQualification(request.getQualification());
        faculty.setExperienceYears(request.getExperienceYears());
        faculty.setPhone(request.getPhone());
        faculty.setDateOfJoining(request.getDateOfJoining());
        faculty = facultyRepository.save(faculty);

        return mapToDTO(faculty);
    }

    @Transactional
    public void deleteFaculty(Long id) {
        Faculty faculty = facultyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Faculty", "id", id));
        userRepository.delete(faculty.getUser());
    }

    private FacultyDTO mapToDTO(Faculty faculty) {
        User user = faculty.getUser();
        return FacultyDTO.builder()
                .id(faculty.getId())
                .userId(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .employeeId(faculty.getEmployeeId())
                .department(faculty.getDepartment())
                .designation(faculty.getDesignation())
                .qualification(faculty.getQualification())
                .experienceYears(faculty.getExperienceYears())
                .phone(faculty.getPhone())
                .dateOfJoining(faculty.getDateOfJoining())
                .profileImage(user.getProfileImage())
                .active(user.getActive())
                .build();
    }
}
