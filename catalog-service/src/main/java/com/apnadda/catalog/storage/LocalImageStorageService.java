package com.apnadda.catalog.storage;

import com.apnadda.common.exception.BadRequestException;
import com.apnadda.common.exception.ResourceNotFoundException;
import jakarta.annotation.PostConstruct;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.net.MalformedURLException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Set;
import java.util.UUID;

@Slf4j
@Service
@ConditionalOnProperty(name = "storage.provider", havingValue = "local", matchIfMissing = true)
public class LocalImageStorageService implements ImageStorageService {

    private static final Set<String> ALLOWED_EXTENSIONS = Set.of("jpg", "jpeg", "png", "webp", "gif");

    private final Path rootLocation;

    public LocalImageStorageService(@Value("${storage.local.upload-dir:uploads/catalog}") String uploadDir) {
        this.rootLocation = Paths.get(uploadDir).toAbsolutePath().normalize();
    }

    @PostConstruct
    public void init() {
        try {
            Files.createDirectories(rootLocation);
            log.info("Initialized local image storage at {}", rootLocation);
        } catch (IOException e) {
            throw new IllegalStateException("Could not initialize image upload directory: " + rootLocation, e);
        }
    }

    @Override
    public String store(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("Please select an image file to upload.");
        }

        String contentType = file.getContentType();
        if (contentType == null || !contentType.toLowerCase().startsWith("image/")) {
            throw new BadRequestException("Only image files (JPG, PNG, WEBP, GIF) are allowed.");
        }

        String originalFilename = StringUtils.cleanPath(file.getOriginalFilename() != null ? file.getOriginalFilename() : "");
        String extension = extractExtension(originalFilename, contentType);
        if (!ALLOWED_EXTENSIONS.contains(extension)) {
            throw new BadRequestException("Unsupported image format. Allowed: jpg, jpeg, png, webp, gif.");
        }

        String storedFilename = UUID.randomUUID() + "." + extension;
        Path destinationFile = rootLocation.resolve(storedFilename).normalize();
        if (!destinationFile.getParent().equals(rootLocation)) {
            throw new BadRequestException("Cannot store file outside configured upload directory.");
        }

        try (InputStream inputStream = file.getInputStream()) {
            Files.copy(inputStream, destinationFile, StandardCopyOption.REPLACE_EXISTING);
            log.info("Stored catalog image locally: {}", destinationFile);
            return "/api/v1/catalog/images/" + storedFilename;
        } catch (IOException e) {
            throw new IllegalStateException("Failed to store image file: " + storedFilename, e);
        }
    }

    @Override
    public Resource loadAsResource(String filename) {
        try {
            Path file = rootLocation.resolve(filename).normalize();
            if (!file.getParent().equals(rootLocation)) {
                throw new ResourceNotFoundException("Image not found: " + filename);
            }
            Resource resource = new UrlResource(file.toUri());
            if (resource.exists() && resource.isReadable()) {
                return resource;
            }
            throw new ResourceNotFoundException("Image not found: " + filename);
        } catch (MalformedURLException e) {
            throw new ResourceNotFoundException("Image not found: " + filename);
        }
    }

    private String extractExtension(String filename, String contentType) {
        int dotIndex = filename.lastIndexOf('.');
        if (dotIndex >= 0 && dotIndex < filename.length() - 1) {
            return filename.substring(dotIndex + 1).toLowerCase();
        }
        String subType = contentType.substring("image/".length()).toLowerCase();
        if ("jpeg".equals(subType)) {
            return "jpg";
        }
        return subType;
    }
}
