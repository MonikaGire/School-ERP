package com.schoolerp.controller;

import com.schoolerp.dto.response.ApiResponse;
import com.schoolerp.entity.TransportRoute;
import com.schoolerp.entity.TransportVehicle;
import com.schoolerp.exception.ResourceNotFoundException;
import com.schoolerp.repository.TransportRouteRepository;
import com.schoolerp.repository.TransportVehicleRepository;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/transport")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Transport")
public class TransportController {

    private final TransportRouteRepository routeRepo;
    private final TransportVehicleRepository vehicleRepo;

    // ---- Routes ----

    @GetMapping("/routes")
    public ResponseEntity<ApiResponse<List<TransportRoute>>> listRoutes() {
        return ResponseEntity.ok(ApiResponse.success(
                routeRepo.findAll().stream().filter(r -> !r.isDeleted()).toList()));
    }

    @PostMapping("/routes")
    @Transactional
    public ResponseEntity<ApiResponse<TransportRoute>> createRoute(@RequestBody Map<String, Object> body) {
        TransportRoute route = TransportRoute.builder()
                .routeName(body.get("routeName").toString())
                .routeCode(body.containsKey("routeCode") ? (String) body.get("routeCode") : null)
                .startPoint(body.containsKey("startPoint") ? (String) body.get("startPoint") : null)
                .endPoint(body.containsKey("endPoint") ? (String) body.get("endPoint") : null)
                .distanceKm(body.containsKey("distanceKm") && body.get("distanceKm") != null
                        ? new BigDecimal(body.get("distanceKm").toString()) : null)
                .monthlyFee(body.containsKey("monthlyFee") && body.get("monthlyFee") != null
                        ? new BigDecimal(body.get("monthlyFee").toString()) : null)
                .build();
        return ResponseEntity.ok(ApiResponse.success("Route created", routeRepo.save(route)));
    }

    @PutMapping("/routes/{id}")
    @Transactional
    public ResponseEntity<ApiResponse<TransportRoute>> updateRoute(@PathVariable Long id,
                                                                    @RequestBody Map<String, Object> body) {
        TransportRoute route = routeRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("TransportRoute", id));
        if (body.containsKey("routeName")) route.setRouteName(body.get("routeName").toString());
        if (body.containsKey("startPoint")) route.setStartPoint((String) body.get("startPoint"));
        if (body.containsKey("endPoint")) route.setEndPoint((String) body.get("endPoint"));
        if (body.containsKey("distanceKm") && body.get("distanceKm") != null)
            route.setDistanceKm(new BigDecimal(body.get("distanceKm").toString()));
        if (body.containsKey("monthlyFee") && body.get("monthlyFee") != null)
            route.setMonthlyFee(new BigDecimal(body.get("monthlyFee").toString()));
        return ResponseEntity.ok(ApiResponse.success("Updated", routeRepo.save(route)));
    }

    @DeleteMapping("/routes/{id}")
    @Transactional
    public ResponseEntity<ApiResponse<Void>> deleteRoute(@PathVariable Long id) {
        TransportRoute route = routeRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("TransportRoute", id));
        route.softDelete();
        routeRepo.save(route);
        return ResponseEntity.ok(ApiResponse.success("Deleted", null));
    }

    // ---- Vehicles ----

    @GetMapping("/vehicles")
    public ResponseEntity<ApiResponse<List<TransportVehicle>>> listVehicles() {
        return ResponseEntity.ok(ApiResponse.success(
                vehicleRepo.findAll().stream().filter(v -> !v.isDeleted()).toList()));
    }

    @PostMapping("/vehicles")
    @Transactional
    public ResponseEntity<ApiResponse<TransportVehicle>> createVehicle(@RequestBody Map<String, Object> body) {
        TransportRoute route = null;
        if (body.containsKey("routeId") && body.get("routeId") != null) {
            Long routeId = Long.valueOf(body.get("routeId").toString());
            route = routeRepo.findById(routeId)
                    .orElseThrow(() -> new ResourceNotFoundException("TransportRoute", routeId));
        }
        TransportVehicle vehicle = TransportVehicle.builder()
                .vehicleNumber(body.get("vehicleNumber").toString())
                .vehicleType(body.containsKey("vehicleType") && body.get("vehicleType") != null
                        ? TransportVehicle.VehicleType.valueOf(body.get("vehicleType").toString())
                        : TransportVehicle.VehicleType.BUS)
                .capacity(body.containsKey("capacity") && body.get("capacity") != null
                        ? Integer.valueOf(body.get("capacity").toString()) : null)
                .route(route)
                .driverName(body.containsKey("driverName") ? (String) body.get("driverName") : null)
                .driverPhone(body.containsKey("driverPhone") ? (String) body.get("driverPhone") : null)
                .driverLicense(body.containsKey("driverLicense") ? (String) body.get("driverLicense") : null)
                .conductorName(body.containsKey("conductorName") ? (String) body.get("conductorName") : null)
                .conductorPhone(body.containsKey("conductorPhone") ? (String) body.get("conductorPhone") : null)
                .insuranceExpiry(body.containsKey("insuranceExpiry") && body.get("insuranceExpiry") != null
                        ? LocalDate.parse(body.get("insuranceExpiry").toString()) : null)
                .fitnessExpiry(body.containsKey("fitnessExpiry") && body.get("fitnessExpiry") != null
                        ? LocalDate.parse(body.get("fitnessExpiry").toString()) : null)
                .build();
        return ResponseEntity.ok(ApiResponse.success("Vehicle created", vehicleRepo.save(vehicle)));
    }

    @PutMapping("/vehicles/{id}")
    @Transactional
    public ResponseEntity<ApiResponse<TransportVehicle>> updateVehicle(@PathVariable Long id,
                                                                        @RequestBody Map<String, Object> body) {
        TransportVehicle vehicle = vehicleRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("TransportVehicle", id));
        if (body.containsKey("vehicleNumber")) vehicle.setVehicleNumber(body.get("vehicleNumber").toString());
        if (body.containsKey("capacity") && body.get("capacity") != null)
            vehicle.setCapacity(Integer.valueOf(body.get("capacity").toString()));
        if (body.containsKey("driverName")) vehicle.setDriverName((String) body.get("driverName"));
        if (body.containsKey("driverPhone")) vehicle.setDriverPhone((String) body.get("driverPhone"));
        if (body.containsKey("conductorName")) vehicle.setConductorName((String) body.get("conductorName"));
        if (body.containsKey("conductorPhone")) vehicle.setConductorPhone((String) body.get("conductorPhone"));
        if (body.containsKey("routeId") && body.get("routeId") != null) {
            Long routeId = Long.valueOf(body.get("routeId").toString());
            TransportRoute route = routeRepo.findById(routeId)
                    .orElseThrow(() -> new ResourceNotFoundException("TransportRoute", routeId));
            vehicle.setRoute(route);
        }
        if (body.containsKey("insuranceExpiry") && body.get("insuranceExpiry") != null)
            vehicle.setInsuranceExpiry(LocalDate.parse(body.get("insuranceExpiry").toString()));
        if (body.containsKey("fitnessExpiry") && body.get("fitnessExpiry") != null)
            vehicle.setFitnessExpiry(LocalDate.parse(body.get("fitnessExpiry").toString()));
        return ResponseEntity.ok(ApiResponse.success("Updated", vehicleRepo.save(vehicle)));
    }
}
