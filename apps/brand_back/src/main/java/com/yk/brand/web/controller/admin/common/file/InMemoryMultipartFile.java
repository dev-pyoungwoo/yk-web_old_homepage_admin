package com.yk.brand.web.controller.admin.common.file;

import org.springframework.web.multipart.MultipartFile;

import java.io.*;

public class InMemoryMultipartFile implements MultipartFile {
    private final String name;              // form-field name
    private final String originalFilename;  // 원본 파일명
    private final String contentType;       // MIME
    private final byte[] content;           // 실제 데이터

    public InMemoryMultipartFile(String name,
                                 String originalFilename,
                                 String contentType,
                                 byte[] content) {
        this.name = name;
        this.originalFilename = originalFilename;
        this.contentType = contentType;
        this.content = content != null ? content : new byte[0];
    }

    @Override public String getName()               { return name; }
    @Override public String getOriginalFilename()   { return originalFilename; }
    @Override public String getContentType()        { return contentType; }
    @Override public boolean isEmpty()              { return content.length == 0; }
    @Override public long getSize()                 { return content.length; }
    @Override public byte[] getBytes()              { return content.clone(); }
    @Override public InputStream getInputStream()   { return new ByteArrayInputStream(content); }

    @Override public void transferTo(File dest) throws IOException {
        try (OutputStream os = new FileOutputStream(dest)) {
            os.write(content);
        }
    }
}