package com.yk.brand.common.service.file;

import com.yk.brand.common.entity.FileGroup;
import com.yk.brand.common.entity.FileStore;
import com.yk.brand.common.service.file.repository.FileGroupRepository;
import com.yk.brand.common.service.file.repository.FileStoreRepository;
import com.yk.brand.exception.EntityNotFoundException;
import jakarta.servlet.ServletOutputStream;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StreamUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.zip.ZipEntry;
import java.util.zip.ZipOutputStream;

@Service
@Transactional
@RequiredArgsConstructor
public class LocalFileService implements FileService {

    private final FileGroupRepository fileGroupRepository;
    private final FileStoreRepository fileStoreRepository;
    private final FileConfig fileConfig;
    private final ObjectProvider<HttpServletResponse> responseProvider;

    @Override
    public FileGroup upload(FileSaveDTO fileDto) {
        FileGroup saveFileGroup = new FileGroup();
        fileGroupRepository.save(saveFileGroup);

        uploadFile(saveFileGroup, List.of(fileDto));

        return saveFileGroup;
    }

    //폴더 구분 (lawyer, poup 등등 구분 지을 폴더명)
    @Override
    public FileGroup upload(FileSaveDTO fileDto, String folderType) {
        FileGroup saveFileGroup = new FileGroup();
        fileGroupRepository.save(saveFileGroup);

        uploadFile(saveFileGroup, List.of(fileDto), folderType);

        return saveFileGroup;
    }

    @Override
    public FileGroup upload(List<FileSaveDTO> fileDtoList) {
        FileGroup saveFileGroup = new FileGroup();
        fileGroupRepository.save(saveFileGroup);

        uploadFile(saveFileGroup, fileDtoList);

        return saveFileGroup;
    }

    /**
     * 파일 추가 업로드
     * @param fileDto     :: 업로드 파일
     * @param fileGroupId :: 그룹 seq
     */
    @Override
    public FileGroup upload(FileSaveDTO fileDto, Long fileGroupId) {
        FileGroup updateFileGroup = findFileGroup(fileGroupId);

        uploadFile(updateFileGroup, List.of(fileDto));

        return updateFileGroup;
    }

    /**
     * 파일 추가 업로드
     * @param fileDtoList :: 업로드 파일
     * @param fileGroupId :: 그룹 seq
     */
    @Override
    public FileGroup upload(List<FileSaveDTO> fileDtoList, Long fileGroupId) {
        FileGroup updateFileGroup = findFileGroup(fileGroupId);

        uploadFile(updateFileGroup, fileDtoList);

        return updateFileGroup;
    }

    //폴더 구분 (lawyer, poup 등등 구분 지을 폴더명)
    @Override
    public FileGroup upload(List<FileSaveDTO> fileDtoList, String folderType) {
        FileGroup saveFileGroup = new FileGroup();
        fileGroupRepository.save(saveFileGroup);

        uploadFile(saveFileGroup, fileDtoList);

        return saveFileGroup;
    }

    @Override
    public void download(Long fileGroupId) {
        // 파일 그룹의 파일 가져오기
        List<FileStore> fileList = fileGroupRepository.findFetchById(fileGroupId)
                .orElseThrow(EntityNotFoundException::new)
                .getFiles();

        if (fileList.size() == 1) {
            downloadSingleFile(fileList.getFirst());
        } else if (fileList.size() > 1) {
            downloadAsZip(fileList);
        }
    }

    private void downloadSingleFile(FileStore fileInfo) {
        // The file to be downloaded.
        Path path = Paths.get(getPhysicalPath(fileInfo.getName()));
        HttpServletResponse response = responseProvider.getObject();

        // set File Response
        setResponseAttachmentSingle(response, fileInfo.getName());

        // Response data to the client
        try (ServletOutputStream out = response.getOutputStream()) {
            Files.copy(path, out);
        } catch (IOException e) {
            throw new IllegalStateException(e);
        }

    }

    private void downloadAsZip(List<FileStore> fileList) {
        HttpServletResponse response = responseProvider.getObject();
        // List of files to be downloaded
        List<Path> pathList = fileList.stream()
                .map(FileStore::getPath)
                .map(Paths::get)
                .toList();

        setResponseAttachmentMultiFile(response, "download.zip");

        // Archiving multiple files and responding to the client
        try (ZipOutputStream zipOutputStream = new ZipOutputStream(response.getOutputStream())) {
            for (Path path : pathList) {
                try (InputStream inputStream = Files.newInputStream(path)) {
                    zipOutputStream.putNextEntry(new ZipEntry(path.getFileName().toString()));
                    StreamUtils.copy(inputStream, zipOutputStream);
                    zipOutputStream.flush();
                }
            }
        } catch (IOException e) {
            throw new IllegalStateException(e);
        }
    }

    /**
     * 서버에 저장할 파일명을 생성
     * @return yyyyMMdd_HHmmssSSS
     */
    private String generateFileName() {
//        return "klsdjfkljdsflk" + Math.random();
        LocalDateTime now = LocalDateTime.now();
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyyMMdd_HHmmssSSS");
        return now.format(formatter);
    }

    /**
     * 물리 파일 경로를 가져옴
     * @param fileName fileName.txt
     * @return upload_file/fileName.txt
     */
    private String getPhysicalPath(String fileName) {
        return "/upload_file/" + fileName;
    }

    /**
     * 물리 파일 경로를 가져옴
     * @param fileName fileName.txt
     * @param folderType lawyer, poup(이미지 파일 구분)
     * @return upload_file/lawyer/2025/04/25/fileName.txt
     */
    private String getPhysicalPath(String fileName, String folderType) {
        return "/upload_file/" + folderType + "/" + getUploadFileDatePath() + fileName;
    }

    /**
     * 물리적으로 파일을 저장
     * @param multipartFile    form-data 로 넘어온 파일 객체
     * @param physicalFilePath c:/upload/fileName.txt
     */
    private void physicalFileUpload(MultipartFile multipartFile, String physicalFilePath) {
        try {
            createDirectory(fileConfig.getRootPath());
            multipartFile.transferTo(Path.of(fileConfig.getRootPath() + physicalFilePath));
        } catch (IOException e) {
            throw new RuntimeException(e);
        }
    }

    /**
     * 물리적으로 파일을 저장
     * @param multipartFile    form-data 로 넘어온 파일 객체
     * @param physicalFilePath upload/fileName.txt
     * @param folderType 폴더 구분 (lawyer, poup 등등 구분 지을 폴더명)
     */
    private void physicalFileUpload(MultipartFile multipartFile, String physicalFilePath, String folderType) {
        String path = fileConfig.getRootPath() + folderType + "/" + getUploadFileDatePath();
        try {
            createDirectory(path);
            multipartFile.transferTo(Path.of(path + physicalFilePath));
        } catch (IOException e) {
            throw new RuntimeException(e);
        }
    }

    /**
     * Root 디렉토리가 없을 경우 생성
     * @param directoryPath c:/upload
     */
    private void createDirectory(String directoryPath) {
        File directory = new File(directoryPath);
        if (!directory.exists()) {
            boolean isCreated = directory.mkdirs(); // 디렉토리 생성
            if (!isCreated) {
                throw new IllegalStateException("파일 저장 경로를 생성할 수 없습니다: " + directoryPath);
            }
        }
    }

    private void uploadFile(FileGroup fileGroup, List<FileSaveDTO> files) {
        AtomicInteger idx = new AtomicInteger();
        files.forEach((dto) -> {
            MultipartFile multipartFile = dto.getFile();
            assert multipartFile.getOriginalFilename() != null;

            String extension = getFileExtension(multipartFile.getOriginalFilename());
            String physicalFileName = String.format("%s.%s", generateFileName(), extension);
            FileStore newFileStore = FileStore.builder()
                    .name(physicalFileName)
                    .path(getPhysicalPath(physicalFileName))
                    .originalFileName(multipartFile.getOriginalFilename())
                    .isMobile(dto.isMobile())
                    .orderNumber(idx.incrementAndGet())
                    .build();

            // 양방향 객체 setting
            newFileStore.addFileGroup(fileGroup);

//            TODO - 임시 비활성화 ( 테스트는 완료 )
            physicalFileUpload(multipartFile, physicalFileName);
            fileStoreRepository.save(newFileStore);
        });
    }

    private void uploadFile(FileGroup fileGroup, List<FileSaveDTO> files, String folderType) {
        AtomicInteger idx = new AtomicInteger();
        files.forEach((dto) -> {
            MultipartFile multipartFile = dto.getFile();
            assert multipartFile.getOriginalFilename() != null;

            String extension = getFileExtension(multipartFile.getOriginalFilename());
            String physicalFileName = String.format("%s.%s", generateFileName(), extension);
            FileStore newFileStore = FileStore.builder()
                    .name(physicalFileName)
                    .path(getPhysicalPath(physicalFileName, folderType))
                    .originalFileName(multipartFile.getOriginalFilename())
                    .isMobile(dto.isMobile())
                    .orderNumber(idx.incrementAndGet())
                    .build();

            // 양방향 객체 setting
            newFileStore.addFileGroup(fileGroup);

//            TODO - 임시 비활성화 ( 테스트는 완료 )
            physicalFileUpload(multipartFile, physicalFileName, folderType);
            fileStoreRepository.save(newFileStore);
        });
    }

    private void setResponseAttachmentSingle(HttpServletResponse response, String filename) {
        response.setContentType(MediaType.APPLICATION_OCTET_STREAM_VALUE);
        setResponseAttachment(response, filename);
    }

    private void setResponseAttachmentMultiFile(HttpServletResponse response, String filename) {
        response.setContentType("application/zip"); // zip archive format
        setResponseAttachment(response, filename);
    }

    private void setResponseAttachment(HttpServletResponse response, String filename) {
        response.setHeader(HttpHeaders.CONTENT_DISPOSITION, ContentDisposition.attachment()
                .filename(filename, StandardCharsets.UTF_8)
                .build()
                .toString());
    }

    /**
     * 파일명으로 파일의 확장자를 가져옴
     * @param fileName test.jpg
     * @return jpg
     */
    private String getFileExtension(String fileName) {
        return fileName.substring(fileName.lastIndexOf(".") + 1);
    }

    /**
     * 그룹 id 값으로 업로드 파일 찾기
     * @param fileGroupId   파일 그룹 id
     * @return              그룹에 속한 모든 파일 return
     */
    @Override
    public List<FileResponseDTO> selectFileList(Long fileGroupId) {
        List<FileStore> fileList = fileGroupRepository.findFetchById(fileGroupId)
                .orElseThrow(EntityNotFoundException::new)
                .getFiles();

        return fileList.stream()
                .map(data -> FileResponseDTO.builder()
                        .id(data.getId())
                        .groupId(fileGroupId)
                        .name(data.getName())
                        .path(data.getPath())
                        .originalFileName(data.getOriginalFileName())
                        .isMobile(data.isMobile())
                        .build())
                .toList();
    };

    @Override
    public void deleteByIdIn(Long fileGroupId, List<Long> imgIds) {
        fileStoreRepository.deleteByFileGroupIdAndSeqNotIn(fileGroupId, imgIds);
    }

    private String getUploadFileDatePath(){
        LocalDateTime now = LocalDateTime.now();
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy/MM/dd/");
        return now.format(formatter);
    }

    /**
     * 파일 그룹 찾기
     * @param fileGroupId :: seq
     */
    private FileGroup findFileGroup(Long fileGroupId) {
        return fileGroupRepository.findById(fileGroupId).orElseThrow(EntityNotFoundException::new);
    }

}
