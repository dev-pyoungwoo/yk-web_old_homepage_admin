package com.yk.brand.app.lawyer_center_mapping;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.yk.brand.app.center_information.repository.CenterInformationRepository;
import com.yk.brand.app.lawyer.repository.LawyerRepository;
import com.yk.brand.app.lawyer_center_mapping.repository.LawyerCenterMappingRepository;
import com.yk.brand.common.service.file.LocalFileService;
import com.yk.brand.entity.CenterInformation;
import com.yk.brand.entity.Lawyer;
import com.yk.brand.entity.mapping.LawyerCenterMapping;
import com.yk.brand.exception.EntityNotFoundException;
import com.yk.brand.web.controller.admin.lawyer.dto.LawyerCenterUpdateMappingDTO;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataAccessException;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
@Transactional
public class LawyerCenterMappingService {

    private final LawyerRepository lawyerRepository;
    private final ObjectMapper objectMapper;
    private final LocalFileService localFileService;

    private final LawyerCenterMappingRepository lawyerCenterMappingRepository;
    private final CenterInformationRepository centerInformationRepository;


    //구성원(변호사 추가)
    public Lawyer insertLawyer(Lawyer lawyerDto, List<Long> centerIds){
        Lawyer lawyer;
        try {
            lawyer = insertDataProcessing(lawyerDto);
            List<LawyerCenterMapping> lawyerCenterMappingList = getLawyerCenterMappingList(lawyer, centerIds);
            lawyerCenterMappingRepository.saveAll(lawyerCenterMappingList);
            lawyer.setLawyerCenterMapping(lawyerCenterMappingList);
        }catch(DataAccessException e){
            // DB 접근 중 문제 발생 시
            throw new RuntimeException("Batch Insert DB 처리 중 오류가 발생했습니다.");
        }
        return lawyerRepository.findFetchById(lawyer.getId()).get();
    }

    //구성원(변호사 수정)
    public Lawyer updateLawyer(Long id, Lawyer lawyerDto, List<Long> centerIds){
        Lawyer lawyer = lawyerRepository.findFetchById(id).orElseThrow(EntityNotFoundException::new);
        lawyer.toUpdateEntity(lawyerDto);

        // 수정시 센터별 체크 있으면 기존대로 없으면 추가 또는 삭제
        addOrDelCenterMapping(lawyer, centerIds);

//  수정시 센터별 정렬 미처리로 수정
//        try {
//            lawyerCenterMappingRepository.deleteByLawyer(lawyer);
//            List<LawyerCenterMapping> lawyerCenterMappingList = getLawyerCenterMappingList(lawyer, centerIds);
//            lawyerCenterMappingRepository.saveAll(lawyerCenterMappingList);
//            lawyer.setLawyerCenterMapping(lawyerCenterMappingList);
//        }catch(DataAccessException e){
//            // DB 접근 중 문제 발생 시
//            throw new RuntimeException("Batch Insert DB 처리 중 오류가 발생했습니다.");
//        }

//        return lawyerRepository.findById(updateDataProcessing(lawyer).getId()).get(); // 구버전 Lawyer Table에 순서 업데이트 기능 임시 주석 처리 신규 기능 개발로 변경 가능성 있음
//        return lawyerRepository.findById(updateDataProcessing(lawyer).getId()).get(); // 수정시 센터별 정렬 미처리로 수정
        return lawyerRepository.findById(lawyer.getId()).get();
    }

    //구성원 센터별 순서 변경
    public List<LawyerCenterMapping> updateLawyerCenterMappingOrder(CenterInformation centerInformation, List<LawyerCenterUpdateMappingDTO> lawyerCenterUpdateMappingDTOList) {
        validationLawyerCenterMapping(centerInformation, lawyerCenterUpdateMappingDTOList);
        List<LawyerCenterMapping> lawyerCenterList = lawyerCenterMappingRepository.findByCenterInformationId(centerInformation.getId(), Sort.by(Sort.Direction.ASC, "orderNumber"));
        for( LawyerCenterUpdateMappingDTO lawyerCenterUpdateMappingDTO : lawyerCenterUpdateMappingDTOList ) {
            lawyerCenterList.stream().filter(lawyerCenterMapping -> lawyerCenterMapping.getLawyer().getId().equals(lawyerCenterUpdateMappingDTO.getLawyerId())).findFirst().ifPresent(lawyerCenterMapping -> {
                lawyerCenterMapping.setOrderNumber(lawyerCenterUpdateMappingDTO.getOrderNumber());
            });
        }
//        return lawyerCenterMappingRepository.saveAll(lawyerCenterList);
        return lawyerCenterList;
    }

    //변호사 추가시 순서값이 없으면 그냥 추가 있으면 전체 데이터 불러온후 추가후 순서값 기준으로 +1
    private Lawyer insertDataProcessing(Lawyer lawyer) {
        if(isSingleSave(lawyer.getOrderNumber(), lawyerRepository.findByMaxOrderNumber())){//순서값이 있으면 ++
            lawyer.setOrderNumber(lawyerRepository.findByMaxOrderNumber() + 1);
            lawyerRepository.save(lawyer); // 1번 1번 insert
        }else{
            List<Lawyer> lawyerList = lawyerRepository.findAll(Sort.by("orderNumber"));

            // 더티 체킹
            orderByOrderNumber(lawyerList, lawyer);
//      lawyerList.add(lawyer);
            lawyerRepository.save(lawyer);
//      return lawyer;
        }
        return lawyer;
    }

    //변호사 수정시 순서값 유무만 체크후 데이터 추가삭제
    private Lawyer updateDataProcessing(Lawyer lawyer) {
        if(isSingleSave(lawyer.getOrderNumber(), lawyerRepository.findByMaxOrderNumber())) lawyer.setOrderNumber(lawyerRepository.findByMaxOrderNumber());
        List<Lawyer> lawyerList = lawyerRepository.findAll(Sort.by("orderNumber"));

        // 더티 체킹
        orderByOrderNumber(lawyerList, lawyer);

        if (!lawyer.getLawyerCenterMapping().isEmpty()) {
            List<LawyerCenterMapping> lawyerCenterMappingList = new ArrayList<>();
            for(LawyerCenterMapping lawyerCenterMapping : lawyer.getLawyerCenterMapping()) {
                if (isSingleSave(lawyer.getOrderNumber(), lawyerCenterMappingRepository.findByMaxOrderNumber(lawyerCenterMapping.getCenterInformation().getId())))
                    lawyer.setOrderNumber(lawyerCenterMappingRepository.findByMaxOrderNumber(lawyerCenterMapping.getCenterInformation().getId()));
                    lawyerCenterMappingList = lawyerCenterMappingRepository.findByCenterInformation_IdOrderByOrderNumberAsc(lawyerCenterMapping.getCenterInformation().getId()); //센터별 고유 번호로 리스트 가져옴
                    // 더티 체킹
                lawyerCenterMappingRepository.saveAll(LawyerCenterMappingOrderByOrderNumber(lawyerCenterMappingList, lawyer.getOrderNumber()));
                lawyerCenterMapping.setOrderNumber(lawyer.getOrderNumber());
            }
        }
        return lawyer;
    }

    //순서값이 null이럭나 0이거나 max값을 초과 되면 false 반환
    public boolean isSingleSave(Long targetOrder, Long max) {
        return targetOrder == null || targetOrder < 1 || targetOrder > max;
    }

    //순서값이 존재하면 순서 파라미터 값 기준으로 내림차순 재정렬
    public List<Lawyer> orderByOrderNumber(List<Lawyer> lawyerList, Lawyer lawyerTargetOrder) {
        // 1. targetOrder 이상인 Lawyer 객체의 orderNumber를 +1 증가
        lawyerList.forEach(lawyer -> {
            if (lawyer != lawyerTargetOrder && lawyer.getOrderNumber() >= lawyerTargetOrder.getOrderNumber()) {
                lawyer.setOrderNumber(lawyer.getOrderNumber() + 1); // 순서 증가
            }
        });
        return lawyerList;
    }

    //Lawyer Center Mapping 테이블에서 센터별 정렬 순서값이 존재하면 순서 파라미터 값 기준으로 내림차순 재정렬
    public List<LawyerCenterMapping> LawyerCenterMappingOrderByOrderNumber(List<LawyerCenterMapping> lawyerCenterMappingList, Long targetOrder) {
        // 1. targetOrder 이상인 Lawyer 객체의 orderNumber를 +1 증가
        lawyerCenterMappingList.forEach(lawyerCenterMapping -> {
            if (lawyerCenterMapping.getOrderNumber() >= targetOrder) {
                lawyerCenterMapping.setOrderNumber(lawyerCenterMapping.getOrderNumber() + 1); // 순서 증가

            }
        });
        return lawyerCenterMappingList;
    }

    public List<Lawyer> deletedLawyer(Long id){
        List<Lawyer> findByOrderNumberLawyer = lawyerRepository.findAll(Sort.by("orderNumber"));
        Lawyer lawyer = lawyerRepository.findById(id)
                .orElseThrow(EntityNotFoundException::new);

        long orderNumber = 0;
        for (int i = 0; i < findByOrderNumberLawyer.size(); i++) {
            Lawyer updateLawyer = findByOrderNumberLawyer.get(i);

            if( updateLawyer == lawyer ) {
                lawyerRepository.delete(lawyer);
            }
            else updateLawyer.setOrderNumber(++orderNumber);
//
//      lawyerRepository.save(updateLawyer);
        }

        return findByOrderNumberLawyer;
    }

//  private Lawyer fileUpload(Lawyer lawyerDto){
//    localFileService.upload(
//    FileSaveDTO.builder()
//            .file(lawyerDto.getImagesUrl())
//            .isMobile(false)
//            .build()
//            );
//  }

    //BackgroundDTO Json 타입에서 문자열로
    private String getBackgroundDTOJsonToString(Lawyer lawyer) {
        try {
            return objectMapper.writeValueAsString(lawyer.getBackground());
        } catch (JsonProcessingException e) {
            throw new IllegalArgumentException(e);
        }
    }

    //LawyerCenterMappingList 리스트 반환
    private List<LawyerCenterMapping> getLawyerCenterMappingList(Lawyer lawyerDto, List<Long> centerIds) {
        List<CenterInformation> foundCenters = centerInformationRepository.findAllById(centerIds);
        List<LawyerCenterMapping> lawyerCenterMappingList = new ArrayList<>();
        for (CenterInformation centerInformation : foundCenters){
            lawyerCenterMappingList.add(
                    LawyerCenterMapping.builder()
                            .centerInformation(centerInformation)
                            .lawyer(lawyerDto)
                            //TODO 여기 구성원 기준이 아니라 lawyercentermapping 기준으로 순서 값 매겨야해
                            .orderNumber(lawyerDto.getOrderNumber())
                            .build()
            );
        }
        return lawyerCenterMappingList;
    }

    private void validationLawyerCenterMapping(CenterInformation centerInformation, List<LawyerCenterUpdateMappingDTO> lawyerCenterUpdateMappingDTOList) {
        for( LawyerCenterUpdateMappingDTO lawyerCenterUpdateMappingDTO : lawyerCenterUpdateMappingDTOList ) {
            lawyerCenterMappingRepository.findByCenterInformationIdAndLawyerId(centerInformation.getId(), lawyerCenterUpdateMappingDTO.getLawyerId()).orElseThrow(() -> new EntityNotFoundException("can not found lawyerId lawyerCenterMapping."));
        }
    }

    //센터 검증 (없으면 추가, 있으면 PASS)
    public void addOrDelCenterMapping(Lawyer lawyer, List<Long> centerIds) {
        if (centerIds == null) centerIds = List.of();
        Set<Long> targetCenterIds = new HashSet<>(centerIds);

        // 현재 변호사에 연결된 매핑 가져오기
        List<LawyerCenterMapping> existingMappings = lawyerCenterMappingRepository.findAllByLawyer(lawyer);

        // 삭제와 유지를 위한 리스트 생성
        List<LawyerCenterMapping> toDelete = new ArrayList<>();
        Set<Long> existingCenterIds = new HashSet<>();

        for (LawyerCenterMapping mapping : existingMappings) {
            Long centerId = mapping.getCenterInformation().getId();
            if (!targetCenterIds.contains(centerId)) {
                // centerIds에 없는 centerId 삭제 대상
                toDelete.add(mapping);
            } else {
                // centerIds에 있는 centerId는 유지 대상
                existingCenterIds.add(centerId);
            }
        }

        // 매핑 삭제
        if (!toDelete.isEmpty()) {
            lawyerCenterMappingRepository.deleteAll(toDelete);
        }

        // 추가 대상 계산: targetCenterIds 중 기존 매핑에 없는 ID
        targetCenterIds.removeAll(existingCenterIds);

        // 새롭게 추가할 LawyerCenterMapping 생성
        List<LawyerCenterMapping> toAdd = new ArrayList<>();
        for (Long newCenterId : targetCenterIds) {
            CenterInformation center = centerInformationRepository.findById(newCenterId)
                    .orElseThrow(() -> new IllegalArgumentException("존재하지 않는 센터 ID: " + newCenterId));
            LawyerCenterMapping newMapping = LawyerCenterMapping.builder()
                    .lawyer(lawyer)
                    .centerInformation(center)
                    //TODO 여기 구성원 기준이 아니라 lawyercentermapping 기준으로 순서 값 매겨야해
                    .orderNumber(lawyerCenterMappingRepository.findByMaxOrderNumber(center.getId()) + 1) // 필요하다면 순서를 지정
                    .build();
            toAdd.add(newMapping);
        }

        // 매핑 추가
        if (!toAdd.isEmpty()) {
            lawyerCenterMappingRepository.saveAll(toAdd);
        }
    }

}
