package com.soccerplex.rest.domain.model;

import lombok.Data;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.LocalDateTime;

@Data
public class Reserva {
    private Long id;
    private String codigo;
    private String estado;
    private Double precio;

    private LocalDate fecha;
    private LocalTime horaInicio;
    private LocalTime horaFin;

    private Long canchaId;
    private Long clienteId;

    private LocalDateTime fechaCreacion; // NUEVO
}
