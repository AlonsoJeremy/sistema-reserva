package com.soccerplex.rest.infraestructure.web;

import com.soccerplex.rest.application.services.ClienteService;
import com.soccerplex.rest.domain.dtos.ActualizarClienteRequest;
import com.soccerplex.rest.domain.dtos.ClienteResponse;
import com.soccerplex.rest.domain.dtos.LoginRequest;
import com.soccerplex.rest.domain.dtos.RegistrarClienteRequest;
import com.soccerplex.rest.domain.model.Cliente;

import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;

@RestController
@RequestMapping("/api/clientes")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class ClienteController {

    private final ClienteService clienteService;

    @GetMapping
    public ResponseEntity<?> listarTodos() {
        return ResponseEntity.ok(
                clienteService.listarTodos().stream()
                        .map(ClienteResponse::fromDomain)
                        .toList()
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> obtenerPorId(@PathVariable Long id) {
        return clienteService.buscarPorId(id)
                .map(ClienteResponse::fromDomain)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/registrar")
    public ResponseEntity<?> registrar(@RequestBody RegistrarClienteRequest request) {
        try {
            Cliente clienteGuardado = clienteService.registrar(request);
            ClienteResponse response = ClienteResponse.fromDomain(clienteGuardado);
            return ResponseEntity.status(HttpStatus.CREATED).body(response);

        } catch (DataIntegrityViolationException ex) {

            // Detectamos duplicados según el campo que falló
            String msg = ex.getMessage();

            if (msg.contains("correo")) {
                return ResponseEntity.badRequest().body("El correo ya está registrado");
            }
            if (msg.contains("documento")) {
                return ResponseEntity.badRequest().body("El documento ya está registrado");
            }
            if (msg.contains("username")) {
                return ResponseEntity.badRequest().body("El nombre de usuario ya está registrado");
            }

            // mensaje por defecto
            return ResponseEntity.badRequest().body("Datos duplicados: ya existe un cliente con esos datos");

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {
        Optional<Cliente> encontrado = clienteService.login(request);

        if (encontrado.isPresent()) {
            ClienteResponse response = ClienteResponse.fromDomain(encontrado.get());
            return ResponseEntity.ok(response);
        } else {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Credenciales incorrectas o usuario inactivo");
        }
    }

    @PutMapping("/actualizar/{id}")
    public ResponseEntity<?> actualizar(@PathVariable Long id, @RequestBody ActualizarClienteRequest request) {
        try {
            Cliente clienteActualizado = clienteService.actualizar(id, request);
            ClienteResponse response = ClienteResponse.fromDomain(clienteActualizado);
            return ResponseEntity.ok(response);

        } catch (DataIntegrityViolationException ex) {

            String msg = ex.getMessage();

            if (msg.contains("correo")) {
                return ResponseEntity.badRequest().body("El correo ya está registrado");
            }
            if (msg.contains("documento")) {
                return ResponseEntity.badRequest().body("El documento ya está registrado");
            }
            if (msg.contains("username")) {
                return ResponseEntity.badRequest().body("El nombre de usuario ya está registrado");
            }

            return ResponseEntity.badRequest().body("Datos duplicados al actualizar");

        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
        }
    }

    @GetMapping("/buscar/{correo}")
    public ResponseEntity<ClienteResponse> buscarPorCorreo(@PathVariable String correo) {
        return clienteService.buscarPorCorreo(correo)
                .map(ClienteResponse::fromDomain)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/eliminar/{id}")
    public ResponseEntity<?> eliminar(@PathVariable Long id) {
        try {
            clienteService.eliminar(id);
            return ResponseEntity.ok("Cliente eliminado correctamente");
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
        }
    }
}
