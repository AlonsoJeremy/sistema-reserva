package com.soccerplex.rest.domain.repository;

import com.soccerplex.rest.domain.model.Reserva;
import com.soccerplex.rest.infraestructure.persistence.entities.ReservaEntity;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;

public interface ReservaRepository {

    Reserva save(Reserva reserva);
    Optional<Reserva> findById(Long id);
    void deleteById(Long id);
    boolean existsById(Long id);

    List<Reserva> findAll();
    List<Reserva> findByClienteId(Long clienteId);

    List<Reserva> findOverlapping(Long canchaId, LocalDate fecha, LocalTime horaInicio, LocalTime horaFin);

    // NUEVOS
    List<ReservaEntity> findByEstadoIn(List<String> estados);
    void deleteAllByEstadoIn(List<String> estados);

    void deleteAll();
}
