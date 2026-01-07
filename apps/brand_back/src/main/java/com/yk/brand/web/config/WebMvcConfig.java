package com.yk.brand.web.config;

import com.yk.brand.common.service.file.FileConfig;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.web.servlet.config.annotation.CorsRegistration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
@RequiredArgsConstructor
public class WebMvcConfig implements WebMvcConfigurer {

    private final FileConfig fileConfig; // FileConfig 주입

    private void tune(CorsRegistration reg) {
        reg.allowedMethods("GET","POST","PUT","PATCH","DELETE","OPTIONS")
                .allowedHeaders("*")
                .allowCredentials(true);
    }

    @Configuration
    @Profile({"dev", "local"})
    public class DevCorsConfig implements WebMvcConfigurer {
        @Override
        public void addCorsMappings(CorsRegistry registry) {
            tune(registry.addMapping("/**")
                    .allowedOriginPatterns(
                            "http://localhost:*",
                            "http://127.0.0.1:*",
                            "http://0.0.0.0:*",
                            "https://dev.yklawfirm.co.kr",
                            "https://stage.yklawfirm.co.kr",
                            "https://dev-admin.yklawfirm.co.kr",
                            "https://stage-admin.yklawfirm.co.kr",
                            "https://dev-api.yklawfirm.co.kr",
                            "https://stage-crime.yklawfirm.co.kr",
                            "https://dev-crime.yklawfirm.co.kr",
                            "https://www.yklawfirm-crime.co.kr",
                            "http://local-ykos:*",
                            "http://admin.yklawfirm.co.kr/*"
                    )
            );
        }
    }

    @Configuration
    @Profile("!local & !dev")
    public class NonDevCorsConfig implements WebMvcConfigurer {
        @Override public void addCorsMappings(CorsRegistry registry) {
            tune(registry.addMapping("/**")
                    .allowedOriginPatterns(
                            "http://localhost:*",
                            "http://127.0.0.1:*",
                            "http://0.0.0.0:*",
                            "http://13.209.25.13:*",
                            "http://43.200.145.57:*",
                            "https://yklawfirm.co.kr",
                            "https://*.yklawfirm.co.kr",
                            "https://yklawfirm-crime.co.kr",
                            "https://*.yklawfirm-crime.co.kr",
                            "http://local-ykos:*"
                    ));
        }
    }

    // 파일 경로 설정
    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        // FileConfig 에서 rootPath 사용
        String rootPath = fileConfig.getRootPath();

        if (!rootPath.endsWith("/")) {
            rootPath += "/"; // 경로 끝에 '/' 없으면 추가
        }

        // 파일 경로를 URL 형식으로 변환
        String filePath;

        // 운영 체제 감지
        if (System.getProperty("os.name").toLowerCase().contains("win")) {
            filePath = "file:///" + rootPath.replace("\\", "/"); // 꼭 슬래시로 변경
        } else {
            filePath = "file://" + rootPath;
        }

        registry.addResourceHandler("/upload_file/**")
                .addResourceLocations(filePath);

    }

}
