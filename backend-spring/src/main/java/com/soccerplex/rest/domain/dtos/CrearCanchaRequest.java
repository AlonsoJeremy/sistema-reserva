package com.soccerplex.rest.domain.dtos;

import lombok.Data;

@Data
public class CrearCanchaRequest {
    private String nombre;
    private String tipo;
    private Double precioHora;
    private String estado;

    private Double precioDia;
    private Double precioNoche;
}
