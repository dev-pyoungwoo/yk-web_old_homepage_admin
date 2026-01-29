package com.yk.brand.embedded;

import com.yk.brand.common.entity.FileGroup;
import com.yk.brand.common.entity.FileStore;
import com.yk.brand.entity.Board;
import org.springframework.util.CollectionUtils;

public record ImageFile (
    Long groupId,
    String name,
    String path,
    String description // alt 태그
){

    /**
     * Board 테이블 속 썸네일 찾기
     * @param board : Board 엔티티
     * @return : ImageFile 객체
     */
    public static ImageFile getBoardThumbnail(Board board) {
        if (board.getThumbnail() != null) {
            FileGroup fileGroup = board.getThumbnail();
            if(!CollectionUtils.isEmpty(fileGroup.getFiles())) {
                FileStore file = fileGroup.getFiles().getFirst();
                return new ImageFile(fileGroup.getId(), file.getOriginalFileName(), file.getPath(), file.getDescription());
            }
        }

        return new ImageFile(null, null, null, null);
    }
}
