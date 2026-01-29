package com.yk.brand.app.branch_information.repository;

import org.springframework.transaction.annotation.Transactional;

@Transactional
public interface BranchInformationRepositoryCustom {

    int findMaxOrderNumber();

    void moveOrdersUp(int currentOrder, int targetOrder);

    void moveOrdersDown(int currentOrder, int targetOrder);

    void resetOrderValues(int orderNumber);
}
