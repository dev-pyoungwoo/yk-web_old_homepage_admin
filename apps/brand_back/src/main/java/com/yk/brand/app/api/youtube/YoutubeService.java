package com.yk.brand.app.api.youtube;

import com.yk.brand.entity.Youtube;
import com.yk.brand.exception.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class YoutubeService {

    private final YoutubeRepository youtubeRepository;

    public Youtube getYoutubeRaw() {
        return youtubeRepository.findTop1ByOrderByIdDesc();
    }

    public Youtube saveYoutube(Youtube youtube) {
        return youtubeRepository.save(youtube);
    }

    @Transactional
    public Youtube updateYoutube(Long id, String mainRaw, String subRaw, String subRaw1, String subRaw2) {
        Youtube youtube = youtubeRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Youtube not found"));
        youtube.update(mainRaw, subRaw, subRaw1, subRaw2, "");
        return youtube;
    }

    
}
