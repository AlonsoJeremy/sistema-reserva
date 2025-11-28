package com.soccerplex.rest.infraestructure.persistence.repositories;

import com.soccerplex.rest.domain.model.Reserva;
import com.soccerplex.rest.domain.repository.ReservaRepository;
import com.soccerplex.rest.infraestructure.persistence.entities.ReservaEntity;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Repository
@RequiredArgsConstructor
public class JpaReservaRepository implements ReservaRepository {

    private final SpringDataReservaRepository springDataRepo;

    @Override
    public Reserva save(Reserva reserva) {
        ReservaEntity entity = ReservaEntity.fromDomain(reserva);
        return springDataRepo.save(entity).toDomain();
    }

    @Override
    public Optional<Reserva> findById(Long id) {
        return springDataRepo.findById(id).map(ReservaEntity::toDomain);
    }

    @Override
    public void deleteById(Long id) {
        springDataRepo.deleteById(id);
    }

    @Override
    public boolean existsById(Long id) {
        return springDataRepo.existsById(id);
    }

    @Override
    public void deleteAll() {
        springDataRepo.deleteAll();
    }

    @Override
    public List<Reserva> findAll() {
        return springDataRepo.findAll()
                .stream()
                .map(ReservaEntity::toDomain)
                .collect(Collectors.toList());
    }

    @Override
    public List<Reserva> findByClienteId(Long clienteId) {
        return springDataRepo.findByClienteId(clienteId)
                .stream()
                .map(ReservaEntity::toDomain)
                .collect(Collectors.toList());
    }

    // 🔥 DETECCIÓN DE HORARIOS OCUPADOS — CORREGIDO
    @Override
    public List<Reserva> findOverlapping(Long canchaId, LocalDate fecha, LocalTime horaInicio, LocalTime horaFin) {

        List<ReservaEntity> entities = springDataRepo.findOverlappingFiltered(
                canchaId,
                fecha,
                horaInicio,
                horaFin
        );

        return entities.stream()
                .map(ReservaEntity::toDomain)
                .collect(Collectors.toList());
    }

    @Override
    public List<ReservaEntity> findByEstadoIn(List<String> estados) {
        return springDataRepo.findByEstadoIn(estados);
    }

    @Override
    public void deleteAllByEstadoIn(List<String> estados) {
        springDataRepo.deleteAllByEstadoIn(estados);
    }
}
    