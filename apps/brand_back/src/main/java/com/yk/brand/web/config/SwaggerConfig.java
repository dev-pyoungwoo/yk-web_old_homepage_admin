package com.yk.brand.web.config;
import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import io.swagger.v3.oas.models.servers.Server;
import org.springdoc.core.models.GroupedOpenApi;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import java.util.List;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.core.annotation.Order;

@Configuration
public class SwaggerConfig {

    @Bean
    public OpenAPI customOpenAPI() {
        return new OpenAPI()
                .components(new Components()
                        .addSecuritySchemes("bearerAuth",
                                new SecurityScheme()
                                        .type(SecurityScheme.Type.HTTP)
                                        .scheme("bearer")
                                        .bearerFormat("JWT")))
                // ✅ 전역으로 Bearer 요구 (각 Group의 모든 Operation에 기본 적용)
                .addSecurityItem(new SecurityRequirement().addList("bearerAuth"));
    }

    @Bean @Order(2)
    public GroupedOpenApi adminGroup() {
        return GroupedOpenApi.builder()
                .group("2. 관리자 API")
                .pathsToMatch("/admin/v1/**")
                .addOpenApiCustomizer(openApi -> {
                    addOpenApiCustomizer(openApi, new Info()
                            .title("관리자 프론트 API")
                            .description("프론트용 API")
                            .version("1.0.0"));
                })
                .build();
    }

    @Bean @Order(3)
    public GroupedOpenApi systemGroup() {
        return GroupedOpenApi.builder()
                .group("3. 개발자 API")
                .pathsToMatch("/system/v1/**")
                .addOpenApiCustomizer(openApi -> {
                    addOpenApiCustomizer(openApi, new Info()
                            .title("개발자 프론트 API")
                            .description("개발자 프론트용 API")
                            .version("1.0.0"));
                })
                .build();
    }

    @Bean @Order(1)
    public GroupedOpenApi frontGroup() {
        return GroupedOpenApi.builder()
                .group("1. Front ( 사용자 API )")
                .pathsToMatch("/v1/**")
                .addOpenApiCustomizer(openApi -> {
                    addOpenApiCustomizer(openApi, new Info()
                            .title("사용자 프론트 API")
                            .description("사용자 프론트용 API")
                            .version("1.0.0"));
                })
                .build();
    }

    public void addOpenApiCustomizer(OpenAPI openApi, Info info) {
        List<Server> servers = openApi.getServers();

        openApi.setInfo(info);
        openApi.setServers(List.of(
                servers.get(0),
                new Server().url("https://dev-api.yklawfirm.co.kr").description("[ **** 개발 **** ]"),
                new Server().url("https://stage-api.yklawfirm.co.kr").description("[ **** 스테이징 **** ]"),
                new Server().url("https://api.yklawfirm.co.kr/").description("[ **** 운영 **** ]")
        ));
    }
}
