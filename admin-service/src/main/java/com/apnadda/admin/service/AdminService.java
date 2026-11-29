package com.apnadda.admin.service;

import com.apnadda.admin.client.CatalogAdminClient;
import com.apnadda.admin.client.SellerAdminClient;
import com.apnadda.admin.entity.AuditLog;
import com.apnadda.admin.repository.AuditLogRepository;
import com.apnadda.common.dto.ApiResponse;
import com.apnadda.common.dto.ShopDto;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class AdminService {

    private final SellerAdminClient sellerClient;
    private final CatalogAdminClient catalogClient;
    private final AuditLogRepository auditLogRepository;

    public List<ShopDto> getPendingSellers() {
        ApiResponse<List<ShopDto>> resp = sellerClient.getPendingShops();
        return resp != null ? resp.getData() : List.of();
    }

    public List<ShopDto> getAllSellers() {
        ApiResponse<List<ShopDto>> resp = sellerClient.getAllShops();
        return resp != null ? resp.getData() : List.of();
    }

    @Transactional
    public ShopDto approveSeller(Long adminId, String adminEmail, Long shopId) {
        ApiResponse<ShopDto> resp = sellerClient.approveShop(shopId);
        ShopDto approved = resp != null ? resp.getData() : null;

        AuditLog log = AuditLog.builder()
                .adminUserId(adminId)
                .adminEmail(adminEmail)
                .action("SELLER_APPROVED")
                .targetEntity("Shop")
                .targetId(String.valueOf(shopId))
                .details("Approved seller shop: " + (approved != null ? approved.getShopName() : shopId))
                .build();
        auditLogRepository.save(log);

        return approved;
    }

    @Transactional
    public ShopDto rejectSeller(Long adminId, String adminEmail, Long shopId, String reason) {
        ApiResponse<ShopDto> resp = sellerClient.rejectShop(shopId, reason);
        ShopDto rejected = resp != null ? resp.getData() : null;

        AuditLog log = AuditLog.builder()
                .adminUserId(adminId)
                .adminEmail(adminEmail)
                .action("SELLER_REJECTED")
                .targetEntity("Shop")
                .targetId(String.valueOf(shopId))
                .details("Rejected seller shop with reason: " + reason)
                .build();
        auditLogRepository.save(log);

        return rejected;
    }

    public Map<String, Object> getOverviewMetrics() {
        Map<String, Object> metrics = new HashMap<>();
        List<ShopDto> allShops = getAllSellers();
        List<ShopDto> pendingShops = getPendingSellers();

        metrics.put("totalSellers", allShops.size());
        metrics.put("pendingVerificationCount", pendingShops.size());
        metrics.put("activeShopsCount", allShops.stream().filter(s -> "ACTIVE".equals(String.valueOf(s.getStatus()))).count());
        metrics.put("totalAuditEvents", auditLogRepository.count());

        return metrics;
    }

    public List<AuditLog> getAuditLogs() {
        return auditLogRepository.findAllByOrderByCreatedAtDesc();
    }
}
