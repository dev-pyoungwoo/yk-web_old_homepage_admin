package com.yk.brand.app.menu.dto;

import com.yk.brand.entity.mapping.MenuMapping;
import lombok.Builder;
import lombok.Getter;
import lombok.Setter;
import org.springframework.web.bind.annotation.GetMapping;

import java.util.ArrayList;
import java.util.List;

@Getter
@Setter
@Builder
public class MenuMappingResponseDTO {
  private Long id;
  private String groupName;
}
