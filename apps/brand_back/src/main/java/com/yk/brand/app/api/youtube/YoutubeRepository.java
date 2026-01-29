package com.yk.brand.app.api.youtube;

import com.yk.brand.entity.Youtube;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.transaction.annotation.Transactional;

@Transactional(readOnly = true)
interface YoutubeRepository extends JpaRepository<Youtube, Long> {

    Youtube findTop1ByOrderByIdDesc();
}

