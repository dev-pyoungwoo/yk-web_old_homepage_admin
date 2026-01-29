package com.yk.brand.app.board.repository;

import com.yk.brand.common.entity.CommonCode;
import com.yk.brand.entity.Board;
import com.yk.brand.enums.CommonGroupType;
import com.yk.brand.enums.UseStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.Set;

@Transactional(readOnly = true)
public interface BoardRepository extends JpaRepository<Board, Long>, BoardRepositoryCustom {

    List<Board> findFetchAllByStatusAndTypeOrderByIdDesc(UseStatus status, CommonGroupType type);

    Page<Board> findContentAllByType(CommonGroupType type, Pageable pageable);

    @EntityGraph(attributePaths = {"businessCategory.parent"})
    Page<Board> findApiContentAllByTypeAndStatus(CommonGroupType type, UseStatus status, Pageable pageable);

    @EntityGraph(attributePaths = {"businessCategory.parent"})
    @Query("SELECT b FROM Board b WHERE b.type = :type AND b.status = :status AND (b.businessCategory.id = :businessCategoryId or b.businessCategory.parent.id = :businessCategoryId)")
    Page<Board> findApiContentAllByTypeAndStatusAndBusinessCategories(
            @Param("type") CommonGroupType type,
            @Param("status") UseStatus status,
            @Param("businessCategoryId") Long businessCategoryId,
            Pageable pageable);

    // 차액 가맹금 전용 조회(processStep)
    @EntityGraph(attributePaths = {"businessCategory.parent"})
    @Query("SELECT b FROM Board b WHERE b.type = :type AND b.status = :status " +
            "ORDER BY CASE WHEN b.processStep = 'IN_PROGRESS' THEN 0 ELSE 1 END")
    Page<Board> findApiClassActionContentAllByTypeAndStatus(
            @Param("type") CommonGroupType type,
            @Param("status") UseStatus status,
            Pageable pageable
    );

    // 차액 가맹금 - 키워드 검색
    @EntityGraph(attributePaths = {"businessCategory.parent"})
    @Query("SELECT b FROM Board b LEFT JOIN BoardContent bc " +
            "ON b.id = bc.board.id " +
            "WHERE b.type = :type AND b.status = :status " +
            "AND ( " +
            "        CONCAT( " +
            "          CONCAT(CONCAT(COALESCE(b.title, ''), ' '), COALESCE(b.content, '')), " +
            "          CONCAT(CONCAT(' ', COALESCE(b.description, '')), CONCAT(' ', COALESCE(bc.value, ''))) " +
            "        ) " +
            "     ) LIKE CONCAT('%', :keyword, '%') " +
            "ORDER BY CASE WHEN b.processStep = 'IN_PROGRESS' THEN 0 ELSE 1 END")
    Page<Board> findApiClassActionContentAllByTypeAndStatus(
            @Param("type") CommonGroupType type,
            @Param("status") UseStatus status,
            @Param("keyword") String keyword,
            Pageable pageable
    );

    @EntityGraph(attributePaths = {"businessCategory.parent"})
    @Query("SELECT b FROM Board b WHERE b.type = :type AND b.status = :status AND (b.businessCategory.id = :businessCategoryId or b.businessCategory.parent.id = :businessCategoryId) " +
            "ORDER BY CASE WHEN b.processStep = 'IN_PROGRESS' THEN 0 ELSE 1 END")
    Page<Board> findApiClassActionContentAllByTypeAndStatusAndBusinessCategories(
            @Param("type") CommonGroupType type,
            @Param("status") UseStatus status,
            @Param("businessCategoryId") Long businessCategoryId,
            Pageable pageable
    );

    // 차액 가맹금 - 업무분야 & 키워드 검색
    @EntityGraph(attributePaths = {"businessCategory.parent"})
    @Query("SELECT b FROM Board b LEFT JOIN BoardContent bc " +
            "ON b.id = bc.board.id " +
            "WHERE b.type = :type AND b.status = :status " +
            "AND (b.businessCategory.id = :businessCategoryId or b.businessCategory.parent.id = :businessCategoryId) " +
            "AND ( " +
            "        CONCAT( " +
            "          CONCAT(CONCAT(COALESCE(b.title, ''), ' '), COALESCE(b.content, '')), " +
            "          CONCAT(CONCAT(' ', COALESCE(b.description, '')), CONCAT(' ', COALESCE(bc.value, ''))) " +
            "        ) " +
            "     ) LIKE CONCAT('%', :keyword, '%') " +
            "ORDER BY CASE WHEN b.processStep = 'IN_PROGRESS' THEN 0 ELSE 1 END")
    Page<Board> findApiClassActionContentAllByTypeAndStatusAndBusinessCategories(
            @Param("type") CommonGroupType type,
            @Param("status") UseStatus status,
            @Param("businessCategoryId") Long businessCategoryId,
            @Param("keyword") String keyword,
            Pageable pageable
    );

    // SubType 공통코드 존재시 조회
    @EntityGraph(attributePaths = {"businessCategory.parent"})
    Page<Board> findApiContentAllByTypeAndSubTypeIdAndStatus(CommonGroupType type, Long subTypeId, UseStatus status, Pageable pageable);

    @EntityGraph(attributePaths = {"businessCategory.parent"})
    @Query("SELECT b FROM Board b WHERE b.type = :type AND b.subType.id = :subTypeId AND b.status = :status AND (b.businessCategory.id = :businessCategoryId or b.businessCategory.parent.id = :businessCategoryId)")
    Page<Board> findApiContentAllByTypeAndSubTypeIdAndStatusAndBusinessCategories(
            @Param("type") CommonGroupType type,
            @Param("subTypeId") Long subTypeId,
            @Param("status") UseStatus status,
            @Param("businessCategoryId") Long businessCategoryId,
            Pageable pageable);

    Optional<Board> findFetchById(Long id);

    Optional<Board> findByTypeAndBusinessCategoryId(CommonGroupType type, Long id);

    @Query("select distinct b.businessCategory.parent from Board b where b.type = :type")
    Set<CommonCode> findDistinctParentBusinessCategoryId(@Param("type") CommonGroupType type);

    @Query("select distinct b.businessCategory from Board b where b.type = :type")
    Set<CommonCode> findDistinctBusinessCategoryId(@Param("type") CommonGroupType type);

    @Query("select distinct b.subType from Board b where b.type = :type")
    Set<CommonCode> findDistinctSubTypeCategoryId(@Param("type") CommonGroupType type);

    @EntityGraph(attributePaths = {"businessCategory", "businessCategory.parent"})
    List<Board> findByTypeAndPinnedTrueAndStatusOrderByIdDesc(CommonGroupType type, UseStatus status);

    @EntityGraph(attributePaths = {"businessCategory", "businessCategory.parent"})
    @Query("select b from Board b where b.type = :type and b.status = :status " +
            "and (b.businessCategory.id = :businessCategoryId or b.businessCategory.parent.id = :businessCategoryId) " +
            "and b.pinned = true " +
            "order by b.id desc")
    List<Board> findByTypeAndPinnedTrueAndStatusAndBusinessCategoriesOrderByIdDesc(
            @Param("type") CommonGroupType type,
            @Param("status") UseStatus status,
            @Param("businessCategoryId") Long businessCategoryId);

    @EntityGraph(attributePaths = {"businessCategory", "businessCategory.parent"})
    Page<Board> findAllByType(CommonGroupType type, Pageable pageable);

    @EntityGraph(attributePaths = {"businessCategory", "businessCategory.parent"})
    Page<Board> findAllByTypeAndStatus(CommonGroupType type, UseStatus status, Pageable pageable);

    @EntityGraph(attributePaths = {"businessCategory", "businessCategory.parent"})
    @Query("select b from Board b where b.type = :type and b.status = :status " +
            "and (b.businessCategory.id = :businessCategoryId or b.businessCategory.parent.id = :businessCategoryId)")
    Page<Board> findAllByTypeAndStatusAndBusinessCategories(
            @Param("type") CommonGroupType type,
            @Param("status") UseStatus status,
            Pageable pageable,
            @Param("businessCategoryId") Long businessCategoryId);

    @EntityGraph(attributePaths = {"businessCategory", "businessCategory.parent"})
    Page<Board> findAllLawyerByTypeAndStatus(CommonGroupType type, UseStatus status, Pageable pageable);

    @EntityGraph(attributePaths = {"businessCategory", "businessCategory.parent"})
    @Query("select b from Board b where b.type = :type and b.status = :status and (b.businessCategory.id = :businessCategoryId or b.businessCategory.parent.id = :businessCategoryId)")
    Page<Board> findAllLawyerByTypeAndStatusAndBusinessCategories(
            @Param("type") CommonGroupType type,
            @Param("status") UseStatus status,
            @Param("businessCategoryId") Long businessCategoryId,
            Pageable pageable);

    // 분사무소 별 게시글 조회
    @EntityGraph(attributePaths = {"businessCategory", "businessCategory.parent"})
    Page<Board> findAllByTypeAndStatusAndBranchInformationId(CommonGroupType type, UseStatus status, Pageable pageable, Long branchInformationId);

    @EntityGraph(attributePaths = {"businessCategory", "businessCategory.parent"})
    Page<Board> findAllByTypeAndLawyersLawyerIdAndStatus(CommonGroupType type, Long id, Pageable pageable, UseStatus useStatus);

    @EntityGraph(attributePaths = {"businessCategory", "businessCategory.parent"})
    @Query("select b from Board b where (b.businessCategory.id = :businessId or b.businessCategory.parent.id = :businessId) and b.type = :type and b.status = :status")
    Page<Board> findByBusinessCategoryIdOrBusinessCategoryParentIdAndTypeAndStatus(
            @Param("businessId") Long businessId,
            @Param("type") CommonGroupType type,
            @Param("status") UseStatus status,
            Pageable pageable);

    @EntityGraph(attributePaths = {"businessCategory", "businessCategory.parent"})
    Page<Board> findAllContentByTypeAndBusinessCategoryIdAndStatus(CommonGroupType type, Long id, UseStatus useStatus, Pageable pageable);

    @EntityGraph(attributePaths = {"subType"})
    Optional<Board> findFetchByIdAndTypeAndStatus(Long id, CommonGroupType type, UseStatus status);

    @EntityGraph(attributePaths = {"subType"})
    @Query("select b from Board b where b.id = :id and b.type = :type and b.status = :status " +
            "and (b.businessCategory.id = :businessCategoryId or b.businessCategory.parent.id = :businessCategoryId)")
    Optional<Board> findFetchByIdAndTypeAndStatusAndBusinessCategories(
            @Param("id") Long id,
            @Param("type") CommonGroupType type,
            @Param("status") UseStatus status,
            @Param("businessCategoryId") Long businessCategoryId);

    Optional<Board> findFirstByBusinessCategoryIdAndTypeAndStatus(Long id, CommonGroupType type, UseStatus status);

    // 이전 글 가져오기: 현재 ID 보다 작은 값 중 가장 큰 값 1건 가져오기 (정렬기준 -> 등록 seq)
    Optional<Board> findFirstByIdLessThanAndTypeAndStatusOrderByIdDesc(Long id, CommonGroupType type, UseStatus status);

    @Query("SELECT b FROM Board b WHERE b.type = :type AND b.status = :status " +
            "AND b.id < :id " +
            "AND (b.businessCategory.id = :businessCategoryId or b.businessCategory.parent.id = :businessCategoryId) " +
            "ORDER BY b.id DESC ")
    Page<Board> findFirstByIdLessThanAndTypeAndStatusAndBusinessCategoriesOrderByIdDesc(
            @Param("id") Long id,
            @Param("type") CommonGroupType type,
            @Param("status") UseStatus status,
            @Param("businessCategoryId") Long businessCategoryId,
            Pageable pageable);
    Optional<Board> findFirstByBusinessCategoryIdLessThanAndTypeAndStatusOrderByBusinessCategoryIdDesc(Long id, CommonGroupType type, UseStatus status);    // 정렬 기준 -> 기사 등록일 순서
    Optional<Board> findFirstByPublishedAtLessThanAndTypeAndStatusOrderByPublishedAtDescIdDesc(LocalDateTime publishedAt, CommonGroupType type, UseStatus status);

    // 다음 글 가져오기: 현재 ID 보다 큰 값 중 가장 작은 값 1건 가져오기 (정렬기준 -> 등록 seq)
    Optional<Board> findFirstByIdGreaterThanAndTypeAndStatusOrderByIdAsc(Long id, CommonGroupType type, UseStatus status);

    @Query("SELECT b FROM Board b WHERE b.type = :type AND b.status = :status " +
            "AND b.id > :id " +
            "AND (b.businessCategory.id = :businessCategoryId or b.businessCategory.parent.id = :businessCategoryId) " +
            "ORDER BY b.id ASC ")
    Page<Board> findFirstByIdGreaterThanAndTypeAndStatusAndBusinessCategoriesOrderByIdAsc(
            @Param("id") Long id,
            @Param("type") CommonGroupType type,
            @Param("status") UseStatus status,
            @Param("businessCategoryId") Long businessCategoryId,
            Pageable pageable);
    Optional<Board> findFirstByBusinessCategoryIdGreaterThanAndTypeAndStatusOrderByBusinessCategoryIdAsc(Long id, CommonGroupType type, UseStatus status);
    // 정렬 기준 -> 기사 등록일 순서
    Optional<Board> findFirstByPublishedAtGreaterThanAndTypeAndStatusOrderByPublishedAtAscIdAsc(LocalDateTime publishedAt, CommonGroupType type, UseStatus status);

    void deleteByIdIn(List<Long> boardIds);

}