package com.apnadda.common.geo;

import java.math.BigDecimal;
import java.math.RoundingMode;

public class GeoUtils {

    private static final double EARTH_RADIUS_KM = 6371.0;

    public static Double calculateDistanceKm(Double lat1, Double lon1, Double lat2, Double lon2) {
        if (lat1 == null || lon1 == null || lat2 == null || lon2 == null) {
            return null;
        }

        double latDistance = Math.toRadians(lat2 - lat1);
        double lonDistance = Math.toRadians(lon2 - lon1);

        double a = Math.sin(latDistance / 2) * Math.sin(latDistance / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.sin(lonDistance / 2) * Math.sin(lonDistance / 2);

        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        double distance = EARTH_RADIUS_KM * c;

        return BigDecimal.valueOf(distance).setScale(2, RoundingMode.HALF_UP).doubleValue();
    }

    public static boolean isWithinRadius(Double lat1, Double lon1, Double lat2, Double lon2, Double maxRadiusKm) {
        Double distance = calculateDistanceKm(lat1, lon1, lat2, lon2);
        if (distance == null || maxRadiusKm == null) {
            return false;
        }
        return distance <= maxRadiusKm;
    }

    public static BigDecimal computeDeliveryFee(Double distanceKm, BigDecimal baseFee, BigDecimal freeThreshold, BigDecimal itemTotal) {
        if (baseFee == null) {
            baseFee = BigDecimal.valueOf(30.00);
        }
        if (freeThreshold != null && itemTotal != null && itemTotal.compareTo(freeThreshold) >= 0) {
            return BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        }
        if (distanceKm == null || distanceKm <= 3.0) {
            return baseFee.setScale(2, RoundingMode.HALF_UP);
        }
        double extraKm = Math.ceil(distanceKm - 3.0);
        BigDecimal extraFee = BigDecimal.valueOf(extraKm * 10.0);
        return baseFee.add(extraFee).setScale(2, RoundingMode.HALF_UP);
    }
}
