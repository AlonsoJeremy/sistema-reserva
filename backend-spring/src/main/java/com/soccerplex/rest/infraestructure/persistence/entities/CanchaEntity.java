package com.soccerplex.rest.infraestructure.persistence.entities;

import com.soccerplex.rest.domain.model.Cancha;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "cancha")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CanchaEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String nombre;

    private String tipo;

    @Column(name = "precio_hora")
    private Double precioHora;

    private String estado;

    @Column(name = "precio_dia")
    private Double precioDia;

    @Column(name = "precio_noche")
    private Double precioNoche;

    // ----- MAPEO -----

    public static CanchaEntity fromDomain(Cancha domain) {
        return CanchaEntity.builder()
                .id(domain.getId())
                .nombre(domain.getNombre())
                .tipo(domain.getTipo())
                .precioHora(domain.getPrecioHora())
                .estado(domain.getEstado())
                .precioDia(domain.getPrecioDia())
                .precioNoche(domain.getPrecioNoche())
                .build();
    }

    public Cancha toDomain() {
        Cancha c = new Cancha();
        c.setId(id);
        c.setNombre(nombre);
        c.setTipo(tipo);
        c.setPrecioHora(precioHora);
        c.setEstado(estado);
        c.setPrecioDia(precioDia);
        c.setPrecioNoche(precioNoche);
        return c;
    }
}
