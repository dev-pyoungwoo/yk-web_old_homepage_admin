package com.yk.brand.app.popup.repository;

import com.yk.brand.entity.CenterInformation;
import com.yk.brand.entity.Popup;
import com.yk.brand.enums.Center;
import com.yk.brand.web.controller.admin.center.popup.dto.PopupResponseDTO;

import java.util.List;
import java.util.Optional;

public interface PopupRepositoryCustom {

    List<PopupResponseDTO> findBySearchOption(String title);

    int findMaxOrderNumber(CenterInformation center);

    int findMaxOrderNumber();

    void moveOrdersUp(int currentOrder, int targetOrder, CenterInformation center);

    void moveOrdersUp(int targetOrder, CenterInformation center);

    void moveOrdersDown(int currentOrder, int targetOrder, CenterInformation center);

    void moveOrdersDown(int currentOrder, CenterInformation center);
}
