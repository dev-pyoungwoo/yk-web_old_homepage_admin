package com.yk.brand.common.service.file;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

@Configuration
@Getter @Setter
// TODO - 추후 설정 파일에서 매핑
@ConfigurationProperties(prefix = "file")
public class FileConfig {
    private String rootPath;
}