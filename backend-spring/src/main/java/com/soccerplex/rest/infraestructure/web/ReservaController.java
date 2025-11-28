package com.soccerplex.rest.infraestructure.web;

import com.soccerplex.rest.application.services.ReservaService;
import com.soccerplex.rest.domain.dtos.CrearReservaRequest;
import com.soccerplex.rest.domain.dtos.ReservaResponse;
import com.soccerplex.rest.domain.model.Reserva;

import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reservas")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class ReservaController {

    private final ReservaService reservaService;

    @PostMapping("/registrar")
    public ResponseEntity<?> registrarReserva(@RequestBody CrearReservaRequest request) {
        try {
            Reserva nueva = reservaService.registrar(request);
            return ResponseEntity.status(HttpStatus.CREATED).body(ReservaResponse.fromDomain(nueva));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }
        @PostMapping("/verificar-estado")
    public ResponseEntity<Boolean> verificarEstado(@RequestBody List<Reserva> reservas) {

        for (Reserva r : reservas) {

            // 1. Buscar la reserva real por ID
            Reserva real = reservaService.buscarPorId(r.getId())
                    .orElse(null);

            // Si no existe → no es válida
            if (real == null) {
                return ResponseEntity.ok(false);
            }

            // 2. Validar si expiró (5 minutos)
            if (reservaService.estaExpirada(real)) {
                reservaService.actualizarEstado(real.getId(), "EXPIRADA");
                return ResponseEntity.ok(false);
            }

            // 3. Validar si ya no está pendiente de pago
            if (!"PENDIENTE_PAGO".equals(real.getEstado())) {
                return ResponseEntity.ok(false);
            }
        }

        // Si todas están válidas
        return ResponseEntity.ok(true);
    }
    @GetMapping("/liberar-expiradas/{clienteId}")
    public ResponseEntity<?> liberarExpiradas(@PathVariable Long clienteId) {
        reservaService.liberarReservasExpiradasDeCliente(clienteId);
        return ResponseEntity.ok("Reservas expiradas liberadas");
    }
    @PostMapping("/registrar-multiples")
    public ResponseEntity<?> registrarMultiples(@RequestBody List<CrearReservaRequest> requests) {
        try {
            List<Reserva> nuevas = reservaService.registrarMultiples(requests);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(nuevas.stream().map(ReservaResponse::fromDomain).toList());
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }

    @GetMapping("/cliente/{clienteId}")
    public ResponseEntity<List<ReservaResponse>> listarPorCliente(@PathVariable Long clienteId) {
        List<Reserva> reservas = reservaService.listarPorCliente(clienteId);
        return ResponseEntity.ok(reservas.stream().map(ReservaResponse::fromDomain).toList());
    }
    @DeleteMapping("/eliminar-todos")
        public ResponseEntity<?> eliminarTodas() {
            try {
                reservaService.eliminarTodas();
                return ResponseEntity.ok("Todas las reservas fueron eliminadas");
            } catch (RuntimeException e) {
                return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(e.getMessage());
            }
        }
    @GetMapping("/{id}")
    public ResponseEntity<ReservaResponse> buscarPorId(@PathVariable Long id) {
        return reservaService.buscarPorId(id)
                .map(r -> ResponseEntity.ok(ReservaResponse.fromDomain(r)))
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping
    public ResponseEntity<List<ReservaResponse>> listarTodas() {
        List<Reserva> reservas = reservaService.listarTodas();
        return ResponseEntity.ok(reservas.stream().map(ReservaResponse::fromDomain).toList());
    }

    @PutMapping("/actualizar-estado")
    public ResponseEntity<?> actualizarEstado(@RequestBody Reserva request) {
        try {
            Reserva actualizado = reservaService.actualizarEstado(request.getId(), request.getEstado());
            return ResponseEntity.ok(actualizado);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
    @DeleteMapping("/eliminar-pendientes")
        public ResponseEntity<?> eliminarPendientes() {
            int eliminadas = reservaService.eliminarPendientes();
            return ResponseEntity.ok("Reservas pendientes eliminadas: " + eliminadas);
        }


    @DeleteMapping("/eliminar/{id}")
    public ResponseEntity<?> eliminar(@PathVariable Long id) {
        try {
            reservaService.eliminar(id);
            return ResponseEntity.ok("Reserva eliminada correctamente");
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
        }
    }

}
