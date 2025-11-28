package com.soccerplex.rest.domain.repository;

import com.soccerplex.rest.domain.model.Cliente;
import java.util.List;
import java.util.Optional;

public interface ClienteRepository {

    Cliente save(Cliente cliente);

    Optional<Cliente> findById(Long id);

    Optional<Cliente> findByCorreo(String correo);

    List<Cliente> findAll();        // 👈 AÑADIR ESTO

    void deleteById(Long id);

    boolean existsById(Long id);
}
