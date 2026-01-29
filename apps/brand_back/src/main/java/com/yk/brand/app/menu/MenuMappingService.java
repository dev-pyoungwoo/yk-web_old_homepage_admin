package com.yk.brand.app.menu;

import com.yk.brand.app.menu.repository.MenuMappingRepository;
import com.yk.brand.app.menu.repository.MenuRepository;
import com.yk.brand.entity.Menu;
import com.yk.brand.entity.mapping.MenuMapping;
import com.yk.brand.web.controller.admin.menu.dto.MenuMappingUpdateDTO;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.Assert;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class MenuMappingService {
    private final MenuRepository menuRepository;
    private final MenuMappingRepository menuMappingRepository;

//    public void update(MenuMapping menuMapping, MenuMappingUpdateDTO menuMappingUpdateDTO) {
//
//    }
}
