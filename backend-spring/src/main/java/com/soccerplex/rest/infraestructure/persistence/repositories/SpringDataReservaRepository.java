package com.soccerplex.rest.infraestructure.persistence.repositories;

import com.soccerplex.rest.infraestructure.persistence.entities.ReservaEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

public interface SpringDataReservaRepository extends JpaRepository<ReservaEntity, Long> {

    // 🔥 Consulta CORREGIDA:
    // Detecta cualquier reserva que se cruzan en horario
    // Sea PAGADO o PENDIENTE_PAGO (aún no expirada)
        @Query("""
        SELECT r FROM ReservaEntity r
        WHERE r.canchaId = :canchaId
        AND r.fecha = :fecha
        AND r.estado IN ('PAGADO', 'PENDIENTE_PAGO')
        AND r.horaInicio < :horaFin
        AND r.horaFin > :horaInicio
        """)
        List<ReservaEntity> findOverlappingFiltered(
                @Param("canchaId") Long canchaId,
                @Param("fecha") LocalDate fecha,
                @Param("horaInicio") LocalTime horaInicio,
                @Param("horaFin") LocalTime horaFin
        );

    List<ReservaEntity> findByClienteId(Long clienteId);

    List<ReservaEntity> findByEstadoIn(List<String> estados);

    void deleteAllByEstadoIn(List<String> estados);
}
