package com.yk.brand.app.banner.repository;

import com.yk.brand.app.banner.enums.BannerType;
import com.yk.brand.entity.Banner;
import com.yk.brand.entity.CenterInformation;
import com.yk.brand.enums.UseStatus;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Transactional
public interface BannerRepository extends JpaRepository<Banner, Long>, BannerCustomRepository {
    List<Banner> findByOrderNumberAndCenter(int orderNumber, CenterInformation center);

    List<Banner> findByOrderNumberAndCenterIsNull(int orderNumber);

    void deleteByIdIn(List<Long> bannerIds);

    List<Banner> findAllByOrderByOrderNumberAscIdAsc();

    List<Banner> findByOrderNumberBetweenAndCenter(int targetOrder, int currentOrder, CenterInformation center);

    @EntityGraph(attributePaths = {"center"})
    public Optional<Banner> findFetchById(Long id);

    @EntityGraph(attributePaths = {"center"})
    List<Banner> findFetchAllBy();

    @EntityGraph(attributePaths = {"center", "thumbnail"})
    List<Banner> findAllBy();

    @EntityGraph(attributePaths = {"center", "thumbnail"})
    List<Banner> findFetchAllByStatusAndBannerType(UseStatus status, BannerType bannerType);
}
