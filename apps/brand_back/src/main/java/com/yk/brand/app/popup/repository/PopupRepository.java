package com.yk.brand.app.popup.repository;

import com.yk.brand.entity.CenterInformation;
import com.yk.brand.entity.Popup;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Transactional
public interface PopupRepository extends JpaRepository<Popup, Long>, PopupRepositoryCustom {

    void deleteByIdIn(List<Long> ids);

    List<Popup> findByOrderNumberAndCenter(int orderNumber, CenterInformation center);

    List<Popup> findByOrderNumberAndCenterIsNull(int orderNumber);

    List<Popup> findByOrderNumberBetweenAndCenter(int orderNumberAfter, int orderNumberBefore, CenterInformation center);

    @EntityGraph(attributePaths = {"center"})
    List<Popup> findFetchAllBy();

    @EntityGraph(attributePaths = {"center"})
    public Optional<Popup> findFetchById(Long id);

    List<Popup> findByCenterOrCenterIsNull(CenterInformation center);

}
