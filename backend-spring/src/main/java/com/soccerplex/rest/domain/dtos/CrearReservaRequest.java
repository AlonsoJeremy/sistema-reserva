package com.soccerplex.rest.domain.dtos;

import lombok.Data;

import java.time.LocalDate;
import java.time.LocalTime;

@Data
public class CrearReservaRequest {
    private Long canchaId;
    private Long clienteId;
    private LocalDate fecha;
    private LocalTime horaInicio;
    private LocalTime horaFin;
}
