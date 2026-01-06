package com.yk.brand.app.counselor;

import com.yk.brand.app.counselor.repository.CounselorRepository;
import com.yk.brand.entity.Counselor;
import com.yk.brand.exception.EntityNotFoundException;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.validation.annotation.Validated;

@Service
@Validated
@RequiredArgsConstructor
public class CounselorService {

    private final CounselorRepository counselorRepository;

    public Counselor createCounselor(@Valid SaveCounselor createCounselor) {
        Counselor counselor = createCounselor.createCounselor();
        counselorRepository.save(counselor);
        return counselor;
    }

    public Counselor updateCounselor(Long id, @Valid SaveCounselor saveCounselor) {
        Counselor counselor = counselorRepository.findById(id).orElseThrow(EntityNotFoundException::new);
        counselor.update(saveCounselor);
        return counselorRepository.save(counselor);
    }
}

