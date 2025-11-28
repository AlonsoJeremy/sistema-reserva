package com.soccerplex.rest.infraestructure.persistence.entities;

import com.soccerplex.rest.domain.model.Reserva;
import jakarta.persistence.*;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.LocalDateTime;

@Entity
@Table(name = "reserva")
@Data
public class ReservaEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String codigo;
    private String estado;
    private Double precio;

    private LocalDate fecha;
    private LocalTime horaInicio;
    private LocalTime horaFin;

    private Long canchaId;
    private Long clienteId;

    @Column(name = "fecha_creacion")
    private LocalDateTime fechaCreacion;

    // -------------------------------

    public static ReservaEntity fromDomain(Reserva r) {
        ReservaEntity e = new ReservaEntity();
        e.setId(r.getId());
        e.setCodigo(r.getCodigo());
        e.setEstado(r.getEstado());
        e.setPrecio(r.getPrecio());
        e.setFecha(r.getFecha());
        e.setHoraInicio(r.getHoraInicio());
        e.setHoraFin(r.getHoraFin());
        e.setCanchaId(r.getCanchaId());
        e.setClienteId(r.getClienteId());
        e.setFechaCreacion(r.getFechaCreacion());
        return e;
    }

    public Reserva toDomain() {
        Reserva r = new Reserva();
        r.setId(id);
        r.setCodigo(codigo);
        r.setEstado(estado);
        r.setPrecio(precio);
        r.setFecha(fecha);
        r.setHoraInicio(horaInicio);
        r.setHoraFin(horaFin);
        r.setCanchaId(canchaId);
        r.setClienteId(clienteId);
        r.setFechaCreacion(fechaCreacion);
        return r;
    }
}
