package com.soccerplex.rest.domain.dtos;

import com.soccerplex.rest.domain.model.Cancha;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class CanchaResponse {

    private Long id;
    private String nombre;
    private String tipo;
    private Double precioHora;
    private String estado;

    private Double precioDia;
    private Double precioNoche;

    public static CanchaResponse fromDomain(Cancha domain) {
        return CanchaResponse.builder()
                .id(domain.getId())
                .nombre(domain.getNombre())
                .tipo(domain.getTipo())
                .precioHora(domain.getPrecioHora())
                .estado(domain.getEstado())
                .precioDia(domain.getPrecioDia())
                .precioNoche(domain.getPrecioNoche())
                .build();
    }
}
