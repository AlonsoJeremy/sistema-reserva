package com.soccerplex.rest.infraestructure.persistence.repositories;

import com.soccerplex.rest.infraestructure.persistence.entities.PagoEntity;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

    @Repository
    public interface JpaPagoRepository extends JpaRepository<PagoEntity, Long> {

        boolean existsByCodigoAprobacion(String codigoAprobacion);

        Optional<PagoEntity> findByCodigoAprobacion(String codigoAprobacion);
    }