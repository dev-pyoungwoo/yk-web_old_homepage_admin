//package com.yk.brand.common.utils.convert;
//
//import lombok.experimental.UtilityClass;
//import org.springframework.web.multipart.MultipartFile;
//import org.springframework.mock.web.MockMultipartFile;
//
//import java.util.Base64;
//
//@UtilityClass
//public class Base64FileConvert {
//        public static MultipartFile convertBase64ToMultipartFile(String base64, String fileName, String contentType) throws Exception {
//            if (base64.contains(",")) {
//                base64 = base64.split(",")[1];
//            }
//            byte[] decodedBytes = Base64.getDecoder().decode(base64);
//            return new MockMultipartFile(fileName, fileName, contentType, decodedBytes);
//        }
//}
