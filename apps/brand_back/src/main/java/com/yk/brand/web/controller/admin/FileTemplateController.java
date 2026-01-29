package com.yk.brand.web.controller.admin;

import com.yk.brand.common.entity.FileGroup;
import com.yk.brand.common.entity.FileStore;
import com.yk.brand.common.service.file.FileSaveDTO;
import com.yk.brand.common.service.file.FileService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.*;
import java.nio.file.Path;
import java.util.Base64;
import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/test/file/template")
public class FileTemplateController {
    private final FileService fileService;

    @PostMapping
    public List<String> fileTemplate(@RequestBody String base64String) {
        CopyMultipartFile testFile = new CopyMultipartFile(base64String, "testFile");

        FileGroup fileGroup = fileService.upload(FileSaveDTO.builder()
                .file(testFile)
                .isMobile(false)
                .build());

        return fileGroup.getFiles().stream().map(FileStore::getPath).toList();
    }

    public class CopyMultipartFile implements MultipartFile, Serializable {
        private final String part;  // Base64 문자열
        private final String filename;
        private final String extension;

        public CopyMultipartFile(String base64String, String filename) {
            String[] split = base64String.split(",");
            this.extension = getFileExtensionFromBase64(split[0]);
            this.part = split[1];
            this.filename = filename;
        }

        @Override
        public String getName() {
            return filename+ "." + extension;
        }

        @Override
        public String getOriginalFilename() {
            return this.getName();
        }

        @Override
        public String getContentType() {
            // MIME 타입이 필요한 경우 유효성을 확인하거나 하드코딩 가능합니다.
            return "";
        }

        @Override
        public boolean isEmpty() {
            return part.isEmpty();
        }

        @Override
        public long getSize() {
            return part.length();
        }

        @Override
        public byte[] getBytes() throws IOException {
            return Base64.getDecoder().decode(part); // Base64 디코드
        }

        @Override
        public InputStream getInputStream() throws IOException {
            return new ByteArrayInputStream(getBytes()); // ByteArrayInputStream으로 변환
        }

        @Override
        public void transferTo(File dest) throws IOException, IllegalStateException {
            try (FileOutputStream outputStream = new FileOutputStream(dest)) {
                outputStream.write(getBytes());
            }
        }

        @Override
        public void transferTo(Path dest) throws IOException, IllegalStateException {
            try (FileOutputStream outputStream = new FileOutputStream(dest.toFile())) {
                outputStream.write(getBytes());
            } catch (IOException e) {
                throw new IOException("파일 저장 중 오류가 발생했습니다: " + dest.toString(), e);
            }
        }

        public String getFileExtensionFromBase64(String base64String) {
            if (base64String == null || !base64String.contains("data:")) {
                throw new IllegalArgumentException("올바르지 않은 Base64 데이터입니다.");
            }
            // data:image/png;base64,... 형식에서 image/png 추출
            String mimeType = base64String.substring(base64String.indexOf(":") + 1, base64String.indexOf(";"));
            // 확장자 추출
            return switch (mimeType) {
                case "image/png" -> "png";
                case "image/jpeg", "image/jpg" -> "jpg";
                case "image/gif" -> "gif";
                default -> throw new IllegalStateException("지원하지 않는 MIME 타입입니다: " + mimeType);
            };
        }
    }

}
