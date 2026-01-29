package com.yk.brand.app.center_information.repository;

import org.springframework.transaction.annotation.Transactional;

@Transactional
public interface CenterInformationRepositoryCustom{

    int findMaxOrderNumber();

    void resetOrderValues(int orderNumber);

    void moveOrdersUp(int currentOrder, int targetOrder);

    void moveOrdersDown(int currentOrder, int targetOrder);
}
