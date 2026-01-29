package com.yk.brand.web.controller.api.center;

import com.yk.brand.app.center_information.repository.CenterInformationRepository;
import com.yk.brand.app.menu.repository.UserMenuRepository;
import com.yk.brand.entity.CenterInformation;
import com.yk.brand.entity.mapping.UserMenu;
import com.yk.brand.enums.UseStatus;
import com.yk.brand.exception.EntityNotFoundException;
import com.yk.brand.web.controller.api.center.dto.ApiCenterClientMenuResponseDTO;
import com.yk.brand.web.utils.ResponseDTO;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Comparator;
import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/v1/center/{center}/menu")
@Tag(name = "센터 > 센터별 메뉴")
public class ApiCenterClientMenuController {
    private final UserMenuRepository userMenuRepository;
    private final CenterInformationRepository centerInformationRepository;

    @GetMapping
    @Transactional
    public ResponseDTO<List<ApiCenterClientMenuResponseDTO>> findMenus(@PathVariable("center") Long centerId) {
        CenterInformation center = findCenter(centerId);

        List<UserMenu> joinData = userMenuRepository.findFetchAllByCenterIdAndStatus(centerId, UseStatus.ENABLED);

        return ResponseDTO.<List<ApiCenterClientMenuResponseDTO>>builder()
                .code(200)
                .message("Success")
                .data(joinData.stream()
                        .filter(menu -> menu.getParent() == null)
                        .map(ApiCenterClientMenuResponseDTO::entityToDto)
                        .sorted(Comparator.comparing(ApiCenterClientMenuResponseDTO::getOrderNumber))
                        .toList()
                )
                .build();
    }

    /**
     * center seq validation
     * @param id    seq data
     */
    private CenterInformation findCenter(Long id) {
        return centerInformationRepository.findFetchById(id).orElseThrow(EntityNotFoundException::new);
    }
}
