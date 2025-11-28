package com.soccerplex.rest.domain.model;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class Pago {

    private Long id;
    private Long reservaId;
    private Double monto;
    private String codigoAprobacion;
    private String metodo;  // YAPE, PLIN, EFECTIVO
    private String estado;  // EN_REVISION, CONFIRMADO, RECHAZADO
    private LocalDateTime fechaRegistro;
}
