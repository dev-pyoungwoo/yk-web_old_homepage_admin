package com.yk.brand.common.service.file;

import com.yk.brand.web.controller.admin.common.file.InMemoryMultipartFile;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.*;
import java.nio.charset.Charset;
import java.nio.file.*;
import java.util.HashMap;
import java.util.Map;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;

@Service
@Transactional
@RequiredArgsConstructor
public class BusinessCaseFileService {

    private final FileConfig fileConfig;

    /**
     * 압축파일(zip) 일괄 업로드
     * @param zip 판결문 이미지 압축파일
     */
    public Map<String, String> extractAndUploadZip(MultipartFile zip) throws IOException {

        final int BUF_SIZE = 8 * 1024;
        byte[] buffer = new byte[BUF_SIZE];

        Map<String, String> mappingData = new HashMap<>();

        try (ZipInputStream zis = new ZipInputStream(zip.getInputStream(), Charset.forName("CP949"))) {

            ZipEntry entry;
            while ((entry = zis.getNextEntry()) != null) {
                /* 1) 디렉터리면 패스 */
                if (entry.isDirectory()) continue;

                /* 2) 경로 파싱 : [engId]/파일명 (하위폴더가 몇 단계든 OK) */
                String fullPath = entry.getName();                    // ex) 123124124/foo/bar.png

                int firstSlash  = fullPath.indexOf('/');
                if (firstSlash < 0) continue;                         // engId 없는 엔트리 skip

                String engId    = fullPath.substring(0, firstSlash);  // 123124124
                String fileName = fullPath.substring(fullPath.lastIndexOf('/') + 1); // bar.png

                /* 3) 엔트리 바이트 읽기 */
                ByteArrayOutputStream baos = new ByteArrayOutputStream(
                        entry.getSize() > 0 && entry.getSize() < Integer.MAX_VALUE
                                ? (int) entry.getSize() : BUF_SIZE
                );
                int len;
                while ((len = zis.read(buffer)) != -1) {
                    baos.write(buffer, 0, len);
                }

                /* 4) MultipartFile 생성 (테스트용 Mock 의존 X) */
                MultipartFile mf = new InMemoryMultipartFile(
                        "file",                       // form-field name
                        fileName,                     // 원본 파일명 그대로
                        Files.probeContentType(Path.of(fileName)),
                        baos.toByteArray()            // 파일 데이터
                );

                /* 5) 기존 로직 호출 : 파일 1개 ≠ 1회 업로드 */
                uploadFile(engId, mf);
                String path = String.join("/", "judgments", engId, fileName);
                String fileFullPath = Path.of("/upload_file", path).toString().replace('\\', '/');

                // 논리 파일 path 담기
                mappingData.put(engId, fileFullPath);
            }
        }

        return mappingData;
    }

    /**
     * 파일 업로드
     * @param engId 업로드 파일 폴더경로
     * @param file  파일 정보
     */
    private void uploadFile(String engId, MultipartFile file) {
        Path dirPath = Path.of("/judgments", engId);
        String dir = createDirectory(dirPath.toString());
        String physicalFilePath = Path.of(dir, file.getOriginalFilename()).toString();

        // 파일저장(물리)
        physicalFileUpload(file, physicalFilePath);
    }


    /**
     * 물리적으로 파일을 저장
     * @param multipartFile    form-data 로 넘어온 파일 객체
     * @param physicalFilePath c:/upload/fileName.txt
     */
    private void physicalFileUpload(MultipartFile multipartFile, String physicalFilePath) {
        try {
            Path fullPath = Path.of(fileConfig.getRootPath() + physicalFilePath);
            createDirectory(fullPath.getParent().toString()); // 파일명을 제외한 상위 경로만 전달
            multipartFile.transferTo(fullPath);
        } catch (IOException e) {
            throw new RuntimeException(e);
        }
    }


    /**
     * Root 디렉토리가 없을 경우 생성
     * @param directoryPath c:/upload
     */
    private String createDirectory(String ...directoryPath) {
        String dir = String.join("", directoryPath);
        File directory = new File(dir);
        if (!directory.exists()) {
            boolean isCreated = directory.mkdirs(); // 디렉토리 생성
            if (!isCreated) {
                throw new IllegalStateException("파일 저장 경로를 생성할 수 없습니다: " + dir);
            }
        }

        return dir;
    }

}
