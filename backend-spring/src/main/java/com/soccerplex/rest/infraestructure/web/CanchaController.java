package com.soccerplex.rest.infraestructure.web;

import com.soccerplex.rest.application.services.CanchaService;
import com.soccerplex.rest.domain.model.Cancha;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/canchas")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class CanchaController {

    private final CanchaService canchaService;

            @GetMapping
        public ResponseEntity<List<Cancha>> listarTodas() {
            return ResponseEntity.ok(canchaService.findAll());
        }

        @GetMapping("/{id}")
        public ResponseEntity<Cancha> obtenerPorId(@PathVariable Long id) {
            return canchaService.findById(id)
                    .map(ResponseEntity::ok)
                    .orElse(ResponseEntity.notFound().build());
        }
        @PostMapping("/registrar")
            public ResponseEntity<?> registrarCancha(@RequestBody Cancha nuevaCancha) {
                try {
                    Cancha creada = canchaService.guardar(nuevaCancha);
                    return ResponseEntity.ok(creada);
                } catch (RuntimeException e) {
                    return ResponseEntity.badRequest().body(e.getMessage());
                }
            }

    @PutMapping("/{id}")
    public ResponseEntity<?> actualizarCancha(
            @PathVariable Long id,
            @RequestBody Cancha canchaActualizada
    ) {
        try {
            Cancha cancha = canchaService.actualizar(id, canchaActualizada);
            return ResponseEntity.ok(cancha);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
    @DeleteMapping("/eliminar/{id}")
        public ResponseEntity<?> eliminarCancha(@PathVariable Long id) {
            try {
                canchaService.eliminar(id);
                return ResponseEntity.ok("Cancha eliminada correctamente");
            } catch (RuntimeException e) {
                return ResponseEntity.badRequest().body(e.getMessage());
            }
        }

}