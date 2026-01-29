package com.yk.brand.app.website_information;

import com.yk.brand.app.lawyer.repository.LawyerRepository;
import com.yk.brand.app.website_information.repository.WebsiteInformationRepository;
import com.yk.brand.entity.Lawyer;
import com.yk.brand.entity.WebsiteInformation;
import com.yk.brand.exception.EntityNotFoundException;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Objects;
import java.util.function.Consumer;
import java.util.function.Supplier;

@Service
@RequiredArgsConstructor
@Transactional
public class WebsiteInformationService {

    private final WebsiteInformationRepository websiteInformationRepository;
    private final LawyerRepository lawyerRepository;

    /**
     * 웹사이트 정보 수정
     * @param id                       :: seq
     * @param updateWebsiteInformation :: 업데이트 정보
     */
    public WebsiteInformation update(Long id, WebsiteInformation updateWebsiteInformation, Long representativeLawyerId, Long adResponsibleLawyerId){
        WebsiteInformation websiteInformation = findInfoById(id);

        Lawyer representativeLawyer = getLawyer(representativeLawyerId);
        Lawyer adResponsibleLawyer = getLawyer(adResponsibleLawyerId);

        Lawyer currentRepresentativeLawyer = websiteInformation.getRepresentativeLawyerId();
        Lawyer currentAdResponsibleLawyer = websiteInformation.getAdResponsibleLawyerId();

        // 대표 변호사 ID 업데이트
        updateLawyerId(
                currentRepresentativeLawyer != null ? currentRepresentativeLawyer.getId() : null,
                representativeLawyer != null ? representativeLawyer.getId() : null,
                updateWebsiteInformation::setRepresentativeLawyerId,
                websiteInformation::getRepresentativeLawyerId
        );

        // 광고 책임 변호사 ID 업데이트
        updateLawyerId(
                currentAdResponsibleLawyer != null ? currentAdResponsibleLawyer.getId() : null,
                adResponsibleLawyer != null ? adResponsibleLawyer.getId() : null,
                updateWebsiteInformation::setAdResponsibleLawyerId,
                websiteInformation::getAdResponsibleLawyerId
        );

        websiteInformation.updateEntity(updateWebsiteInformation);

        return websiteInformation;
    }

    /**
     * 웹사이트(공통) 정보 등록
     * @param insertInfo             :: 등록 정보
     * @param representativeLawyerId :: 대표 변호사 seq
     * @param adResponsibleLawyerId  :: 광고 책임변호사 seq
     */
    public WebsiteInformation create(WebsiteInformation insertInfo, Long representativeLawyerId, Long adResponsibleLawyerId) {
        Lawyer representativeLawyer = getLawyer(representativeLawyerId);
        Lawyer adResponsibleLawyer = getLawyer(adResponsibleLawyerId);

        insertInfo.setRepresentativeLawyerId(representativeLawyer);
        insertInfo.setAdResponsibleLawyerId(adResponsibleLawyer);

        return websiteInformationRepository.save(insertInfo);
    }

    /**
     * 변호사 검증
     * @param id    :: 변호사 seq 정보
     */
    private Lawyer findByLawyer(Long id) {
        return lawyerRepository.findById(id).orElseThrow(EntityNotFoundException::new);
    }

    /**
     * 변호사 찾기
     * @param lawyerId  :: 변호사 seq 정보 -> seq 값이 null 인 경우 검증을 거치지 않음
     */
    private Lawyer getLawyer(Long lawyerId) {
        return lawyerId != 0 ? findByLawyer(lawyerId) : null;
    }

    /**
     * 홈페이지 정보 찾기
     * @param id :: seq
     */
    private WebsiteInformation findInfoById(Long id) {
        return websiteInformationRepository.findFetchById(id).orElseThrow(EntityNotFoundException::new);
    }

    /**
     * 광고 책임변호사 / 대표 변호사 변경
     * @param previousLawyerId :: 이전 변호사 seq
     * @param newLawyerId      :: 새로운 변호사(담당자) seq
     * @param updateAction     :: 업데이트
     * @param fallbackAction   :: 현행유지
     */
    private void updateLawyerId(Long previousLawyerId, Long newLawyerId,
                                Consumer<Lawyer> updateAction, Supplier<Lawyer> fallbackAction) {
        if (!Objects.equals(previousLawyerId, newLawyerId)) {
            updateAction.accept(getLawyer(newLawyerId)); // 새로운 변호사 설정
        } else {
            updateAction.accept(fallbackAction.get()); // 기존 변호사 유지
        }
    }

    /**
     * 사이트 정보 일괄 삭제
     * @param infoIds   PK []
     */
    public void deleteByIds(List<Long> infoIds) {
        // 일괄 삭제 (In 절)
        websiteInformationRepository.deleteByIdIn(infoIds);
    }
}
