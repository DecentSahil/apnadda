package com.apnadda.common.geo;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;

import static org.junit.jupiter.api.Assertions.*;

class GeoUtilsTest {

    @Test
    @DisplayName("Haversine formula computes accurate distance between Delhi Connaught Place and India Gate (~2.5km)")
    void testCalculateDistanceKm() {
        Double distance = GeoUtils.calculateDistanceKm(28.6315, 77.2167, 28.6129, 77.2295);
        assertNotNull(distance);
        assertTrue(distance > 2.0 && distance < 3.0, "Distance should be approximately 2.4-2.6 km");
    }

    @Test
    @DisplayName("Null coordinates return null safely without throwing NPE")
    void testCalculateDistanceWithNulls() {
        assertNull(GeoUtils.calculateDistanceKm(null, 77.2167, 28.6129, 77.2295));
        assertNull(GeoUtils.calculateDistanceKm(28.6315, null, 28.6129, 77.2295));
    }

    @Test
    @DisplayName("isWithinRadius correctly checks boundary conditions")
    void testIsWithinRadius() {
        assertTrue(GeoUtils.isWithinRadius(28.6315, 77.2167, 28.6129, 77.2295, 5.0));
        assertFalse(GeoUtils.isWithinRadius(28.6315, 77.2167, 28.6129, 77.2295, 1.0));
    }

    @Test
    @DisplayName("computeDeliveryFee returns zero when order value exceeds free delivery threshold")
    void testComputeDeliveryFeeFreeThreshold() {
        BigDecimal fee = GeoUtils.computeDeliveryFee(
                4.5,
                BigDecimal.valueOf(30.00),
                BigDecimal.valueOf(499.00),
                BigDecimal.valueOf(550.00)
        );
        assertEquals(0, BigDecimal.ZERO.compareTo(fee));
    }

    @Test
    @DisplayName("computeDeliveryFee calculates base fee within 3km and per-km surcharge beyond 3km")
    void testComputeDeliveryFeeWithSurcharge() {
        BigDecimal feeUnder3Km = GeoUtils.computeDeliveryFee(
                2.5,
                BigDecimal.valueOf(30.00),
                BigDecimal.valueOf(500.00),
                BigDecimal.valueOf(200.00)
        );
        assertEquals(0, BigDecimal.valueOf(30.00).compareTo(feeUnder3Km));

        BigDecimal feeOver3Km = GeoUtils.computeDeliveryFee(
                5.5,
                BigDecimal.valueOf(30.00),
                BigDecimal.valueOf(500.00),
                BigDecimal.valueOf(200.00)
        );
        assertEquals(0, BigDecimal.valueOf(60.00).compareTo(feeOver3Km));
    }
}
