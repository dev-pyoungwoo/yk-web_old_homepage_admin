package com.yk.brand.app.banner.repository;

import com.yk.brand.entity.CenterInformation;

public interface BannerCustomRepository {

    int findMaxOrderNumber(CenterInformation center);

    int findMaxOrderNumber();

    void moveOrdersUp(int currentOrder, int targetOrder, CenterInformation center);

    void moveOrdersUp(int targetOrder, CenterInformation center);

    void moveOrdersDown(int currentOrder, int targetOrder, CenterInformation center);

    void moveOrdersDown(int currentOrder, CenterInformation center);

}
