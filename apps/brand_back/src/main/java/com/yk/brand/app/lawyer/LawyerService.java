package com.yk.brand.app.lawyer;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.yk.brand.app.lawyer_center_mapping.LawyerCenterMappingService;
import com.yk.brand.app.lawyer_center_mapping.repository.LawyerCenterMappingRepository;
import com.yk.brand.common.service.file.FileSaveDTO;
import com.yk.brand.common.service.file.LocalFileService;
import com.yk.brand.exception.EntityNotFoundException;
import com.yk.brand.entity.Lawyer;
import com.yk.brand.app.lawyer.repository.LawyerRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class LawyerService {
  private final LawyerRepository lawyerRepository;
  private final ObjectMapper objectMapper;
  private final LocalFileService localFileService;
  private final LawyerCenterMappingRepository lawyerCenterMappingRepository;

  //구성원(변호사 추가)
  public Lawyer insertLawyer(Lawyer lawyerDto){
    //TODO 이미지 업로드 base64에서 이미지저장으로 변경해야됨
//    lawyerDto.setBackground(getBackgroundDTOJsonToString(lawyerDto));
//    lawyerDto = fileUpload(lawyerDto);
    return insertDataProcessing(lawyerDto);
  }

  public Lawyer updateLawyer(Long id, Lawyer lawyerDto){
    Lawyer lawyer = lawyerRepository.findById(id).orElseThrow(EntityNotFoundException::new);
    lawyer.toUpdateEntity(lawyerDto);
    //TODO 구성원 수정에서 updateDataProcessing 로직을 제거해도 될것으로 확인 기존 Lawyer(구성원) 순서를 사용안하게됨으로 필요가 없어졌다고 판단
    return lawyerRepository.findById(updateDataProcessing(lawyer).getId()).get();
  }

  //변호사 추가시 순서값이 없으면 그냥 추가 있으면 전체 데이터 불러온후 추가후 순서값 기준으로 +1
  private Lawyer insertDataProcessing(Lawyer lawyer) {
    if(isSingleSave(lawyer.getOrderNumber(), lawyerRepository.findByMaxOrderNumber())){//순서값이 있으면 ++
      lawyer.setOrderNumber(lawyerRepository.findByMaxOrderNumber() + 1);
      lawyerRepository.save(lawyer); // 1번 1번 insert
    }else{
      List<Lawyer> lawyerList = lawyerRepository.findAll(Sort.by("orderNumber"));

      // 더티 체킹
      orderByOrderNumber(lawyerList, lawyer.getOrderNumber());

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
      orderByOrderNumber(lawyerList, lawyer.getOrderNumber());
      return lawyer;
  }

  //순서값이 null이럭나 0이거나 max값을 초과 되면 false 반환
  public boolean isSingleSave(Long targetOrder, Long max) {
    return targetOrder == null || targetOrder < 1 || targetOrder > max;
  }

  //순서값이 존재하면 순서 파라미터 값 기준으로 내림차순 재정렬
  public List<Lawyer> orderByOrderNumber(List<Lawyer> lawyerList, Long targetOrder) {
      // 1. targetOrder 이상인 Lawyer 객체의 orderNumber를 +1 증가
      lawyerList.forEach(lawyer -> {
        if (lawyer.getOrderNumber() > targetOrder) {
          lawyer.setOrderNumber(lawyer.getOrderNumber() + 1); // 순서 증가
        }
      });
    return lawyerList;
  }

  public void deletedByLawyerIds(List<Long> ids){
    for(Long id : ids){
      Lawyer lawyer = lawyerRepository.findById(id)
              .orElseThrow(EntityNotFoundException::new);
      //TODO 추후 센터 및 변호사 맵핑 테이블도 삭제 해야할지 고민할 필요있음
      lawyerCenterMappingRepository.deleteAllByLawyer(lawyer);
    }
    lawyerRepository.deleteAllById(ids);
//    List<Lawyer> findByOrderNumberLawyer = lawyerRepository.findAll(Sort.by("orderNumber"));
//    Lawyer lawyer = lawyerRepository.findById(id)
//            .orElseThrow(EntityNotFoundException::new);
//
//    long orderNumber = 0;
//    for (int i = 0; i < findByOrderNumberLawyer.size(); i++) {
//      Lawyer updateLawyer = findByOrderNumberLawyer.get(i);
//
//      if( updateLawyer == lawyer ) {
//        lawyerRepository.delete(lawyer);
//      }
//      else updateLawyer.setOrderNumber(++orderNumber);
//    }
//
//    return findByOrderNumberLawyer;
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

  public List<Lawyer> getSortedLawyers() {
    return lawyerRepository.findAllSorted();
  }

}
