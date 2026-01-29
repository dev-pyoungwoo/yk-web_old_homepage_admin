package com.yk.brand.common.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.OneToMany;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

import java.util.ArrayList;
import java.util.List;

@Entity
@Getter @Setter
@ToString( callSuper = true )
public class FileGroup extends BaseEntity {

    @OneToMany(mappedBy = "fileGroup", fetch = FetchType.EAGER)
    private List<FileStore> files = new ArrayList<>();
}
