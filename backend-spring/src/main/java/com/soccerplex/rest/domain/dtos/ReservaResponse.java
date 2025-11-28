package com.soccerplex.rest.domain.dtos;

import com.soccerplex.rest.domain.model.Reserva;
import lombok.Builder;
import lombok.Data;

import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

@Data
@Builder
public class ReservaResponse {

    private Long id;
    private String codigo;
    private String estado;
    private Double precio;

    private LocalDate fecha;
    private LocalTime horaInicio;
    private LocalTime horaFin;

    private Long canchaId;
    private Long clienteId;

    private LocalDateTime fechaCreacion;

    private long segundosRestantes; // 🔥 NUEVO

    // ====================================================
    // 🔥 CONVERTIR DOMINIO → DTO INCLUYENDO TIEMPO REAL
    // ====================================================
    public static ReservaResponse fromDomain(Reserva r) {

        long segundos = 0;

        if (r.getFechaCreacion() != null
                && "PENDIENTE_PAGO".equals(r.getEstado())) {

            LocalDateTime limite = r.getFechaCreacion().plusMinutes(5);
            segundos = Duration.between(LocalDateTime.now(), limite).getSeconds();

            if (segundos < 0)
                segundos = 0;
        }

        return ReservaResponse.builder()
                .id(r.getId())
                .codigo(r.getCodigo())
                .estado(r.getEstado())
                .precio(r.getPrecio())
                .fecha(r.getFecha())
                .horaInicio(r.getHoraInicio())
                .horaFin(r.getHoraFin())
                .canchaId(r.getCanchaId())
                .clienteId(r.getClienteId())
                .fechaCreacion(r.getFechaCreacion())
                .segundosRestantes(segundos)
                .build();
    }
}
