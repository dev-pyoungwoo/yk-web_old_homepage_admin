package com.yk.brand.common.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import lombok.*;

@Entity
@Builder
@Getter @Setter
@ToString( callSuper = true ,exclude = "fileGroup" )
@AllArgsConstructor @NoArgsConstructor(access = AccessLevel.PROTECTED)
public class FileStore extends BaseEntity {
    private String name;
    private String path;
    private String originalFileName;
    private String description;
    private int orderNumber;
    private boolean isMobile;

    @ManyToOne
    @JoinColumn(name = "file_group_id")
    private FileGroup fileGroup;

    public void addFileGroup(FileGroup fileGroup) {
        this.fileGroup = fileGroup;
        fileGroup.getFiles().add(this);
    }

    // TODO - 추후 alt 용으로 변경
    public String getDescription() {
        return this.originalFileName;
    }
}
