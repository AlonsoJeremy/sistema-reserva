package com.soccerplex.rest.application.services;

import com.soccerplex.rest.domain.dtos.CrearCanchaRequest;
import com.soccerplex.rest.domain.model.Cancha;
import com.soccerplex.rest.domain.repository.CanchaRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Transactional
public class CanchaService {

    private final CanchaRepository canchaRepository;

    public Cancha registrar(CrearCanchaRequest request) {
        Cancha cancha = new Cancha();
        cancha.setNombre(request.getNombre());
        cancha.setTipo(request.getTipo());
        cancha.setPrecioHora(request.getPrecioHora());
        cancha.setEstado(request.getEstado());
        cancha.setPrecioDia(request.getPrecioDia());
        cancha.setPrecioNoche(request.getPrecioNoche());

        return canchaRepository.save(cancha);
    }

    @Transactional(readOnly = true)
    public List<Cancha> findAll() {
        return canchaRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Optional<Cancha> findById(Long id) {
        return canchaRepository.findById(id);
    }
        public Cancha actualizar(Long id, Cancha canchaActualizada) {

        // 1. Buscar la cancha existente
        Cancha existente = canchaRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Cancha no encontrada"));

        // 2. Actualizar campos permitidos
        existente.setNombre(canchaActualizada.getNombre());
        existente.setTipo(canchaActualizada.getTipo());
        existente.setPrecioHora(canchaActualizada.getPrecioHora());
        existente.setPrecioDia(canchaActualizada.getPrecioDia());
        existente.setPrecioNoche(canchaActualizada.getPrecioNoche());
        existente.setEstado(canchaActualizada.getEstado());

        // 3. Guardar
        return canchaRepository.save(existente);
    }
    public Cancha guardar(Cancha cancha) {
    return canchaRepository.save(cancha);
}
        public void eliminar(Long id) {
        if (!canchaRepository.existsById(id)) {
            throw new RuntimeException("No existe la cancha con id " + id);
        }
        canchaRepository.deleteById(id);
    }

}
