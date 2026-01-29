package com.yk.brand.app.board.businessCategory;

import com.yk.brand.app.board.BoardService;
import com.yk.brand.app.board.repository.BoardRepository;
import com.yk.brand.app.business_process.repository.BusinessProcessRepository;
import com.yk.brand.common.entity.CommonCode;
import com.yk.brand.common.entity.FileGroup;
import com.yk.brand.common.service.file.FileSaveDTO;
import com.yk.brand.common.service.file.FileService;
import com.yk.brand.entity.BusinessProcess;
import com.yk.brand.enums.CommonGroupType;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@Service
@Transactional
@RequiredArgsConstructor
public class BusinessCategoryBoardService {

    private final FileService fileService;
    private final BoardService boardService;
    private final BoardRepository boardRepository;
    private final BusinessProcessRepository businessProcessRepository;

    /**
     * 업무분야 게시글 등록 전 validation
     * @param businessCategoryId :: 업무분야 seq
     */
    public CommonCode validateBusinessField(Long businessCategoryId) {
        /* 1. 업무분야 validation */
        CommonCode businessCategory =  boardService.isValidBusinessCategorySeq(businessCategoryId);

        /* 2. 업무분야 게시판 중복 체크 */
        boardRepository.findByTypeAndBusinessCategoryId(CommonGroupType.BUSINESS_CATEGORY, businessCategoryId)
                .ifPresent(board -> {
                    throw new IllegalStateException("이미 등록되어 있습니다.");
                });

        return businessCategory;
    }

    /**
     * 이미지 업로드(콘텐츠 구분전용)
     * @param file :: 업로드 이미지
     */
    public String uploadBusinessFieldImage(MultipartFile file) {
        // 이미지 업로드 로직 구현
        FileSaveDTO uploadFile = FileSaveDTO.builder().file(file).build();
        FileGroup upload = fileService.upload(uploadFile);
        return upload.getFiles().getFirst().getPath();
    }

    /**
     * 업무분야 -> 프로세스 영역 저장
     * @param businessProcesses  :: 업무 프로세스 데이터
     */
    public void saveBusinessProcess(List<BusinessProcess> businessProcesses) {
        businessProcessRepository.saveAll(businessProcesses);
    }

}
