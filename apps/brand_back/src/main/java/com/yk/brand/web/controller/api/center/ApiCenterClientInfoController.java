package com.yk.brand.web.controller.api.center;

import com.yk.brand.app.center_information.repository.CenterInformationRepository;
import com.yk.brand.app.menu.repository.UserMenuRepository;
import com.yk.brand.app.popup.repository.PopupRepository;
import com.yk.brand.app.website_information.repository.WebsiteInformationRepository;
import com.yk.brand.entity.CenterInformation;
import com.yk.brand.entity.Popup;
import com.yk.brand.enums.UseStatus;
import com.yk.brand.exception.EntityNotFoundException;
import com.yk.brand.web.controller.api.center.dto.ApiCenterInformationResponseDTO;
import com.yk.brand.web.controller.api.center.dto.ApiCenterPopupResponseDTO;
import com.yk.brand.web.controller.api.center.dto.ApiSnsResponseDTO;
import com.yk.brand.web.controller.api.center.dto.ApiWebsiteInformationResponseDTO;
import com.yk.brand.web.utils.ResponseDTO;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Objects;

@Transactional
@RestController
@RequiredArgsConstructor
@RequestMapping("/v1/center/{center}")
@Tag(name = "센터 > 센터별 정보")
public class ApiCenterClientInfoController {
    private final UserMenuRepository userMenuRepository;
    private final CenterInformationRepository centerInformationRepository;
    private final WebsiteInformationRepository websiteInformationRepository;
    private final PopupRepository popupRepository;

    @GetMapping("/info")
    @Transactional
    public ResponseDTO<?> findMenus(@PathVariable("center") Long centerId) {
        HashMap<String, Object> result = new HashMap<String, Object>();
        /* sns 정보 */
        List<ApiSnsResponseDTO> snsList = new ArrayList<>();

        /* 센터(SNS/SEO 포함) SELECT */
        CenterInformation center = findCenter(centerId);
        ApiCenterInformationResponseDTO centerData = ApiCenterInformationResponseDTO.toDTO(center);
        List<ApiCenterPopupResponseDTO> centerPopupList = popupRepository.findByCenterOrCenterIsNull(center).stream()
                .filter(popup -> popup.getStatus().equals(UseStatus.ENABLED))
                .map(ApiCenterPopupResponseDTO::entityToDto)
                .filter(Objects::nonNull)
                .toList();

        /* 사이트 정보(공통) */
        List<ApiWebsiteInformationResponseDTO> websiteInfo = websiteInformationRepository.findFetchAllByStatusOrderByIdDesc(UseStatus.ENABLED).stream()
                .map(ApiWebsiteInformationResponseDTO::toDTO)
                .toList();

        if(center.getSnsList() != null) snsList = center.getSnsList().stream().map(ApiSnsResponseDTO::toDTO).toList();

        result.put("sns", snsList);
        result.put("center", centerData);
        result.put("websiteInfoLogs", websiteInfo);
        result.put("websiteInfo", websiteInfo.getFirst());
        result.put("popups", centerPopupList);

        return ResponseDTO.builder()
                .code(200)
                .message("Success")
                .data(result)
                .build();
    }

    /**
     * center seq validation
     * @param id seq data
     */
    private CenterInformation findCenter(Long id) {
        return centerInformationRepository.findFetchById(id).orElseThrow(EntityNotFoundException::new);
    }
}
