package com.soccerplex.rest.application.services;

import com.soccerplex.rest.domain.dtos.LoginUsuarioRequest;
import com.soccerplex.rest.domain.dtos.RegistrarUsuarioRequest;
import com.soccerplex.rest.domain.model.Usuario;
import com.soccerplex.rest.domain.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
/**
 * Patrón aplicado: Facade / Service Layer
 * Rol: Este servicio expone operaciones de negocio al controlador
 * y coordina las reglas de negocio con los repositorios.
 * Justificación: Evita que el controlador acceda directamente al repositorio
 * y mantiene la lógica de negocio centralizada.
 */

@Service
@RequiredArgsConstructor
@Transactional
public class UsuarioService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder; // <-- ¡Inyectamos el Bean!

    public Usuario registrar(RegistrarUsuarioRequest request) {
        if (usuarioRepository.findByUsername(request.getUsername()).isPresent()) {
            throw new RuntimeException("El nombre de usuario ya existe");
        }

        Usuario usuario = new Usuario();
        usuario.setUsername(request.getUsername());
        usuario.setPassword(passwordEncoder.encode(request.getPassword())); // Encriptamos
        usuario.setRol(request.getRol().toUpperCase());
        usuario.setEstado("ACTIVO");

        return usuarioRepository.save(usuario);
    }

        @Transactional(readOnly = true)
public Optional<Usuario> login(LoginUsuarioRequest request) {

    System.out.println("===== LOGIN ADMIN RECIBIDO =====");
    System.out.println("Username recibido: [" + request.getUsername() + "]");
    System.out.println("Password recibido: [" + request.getPassword() + "]");

    Optional<Usuario> usuarioOpt = usuarioRepository.findByUsername(request.getUsername());

    if (usuarioOpt.isEmpty()) {
        System.out.println("❌ NO SE ENCONTRÓ USUARIO CON USERNAME = [" + request.getUsername() + "]");
        return Optional.empty();
    }

            Usuario usuario = usuarioOpt.get();

            System.out.println("===== USUARIO EN BD =====");
            System.out.println("ID: " + usuario.getId());
            System.out.println("Username BD: [" + usuario.getUsername() + "]");
            System.out.println("Password BD: [" + usuario.getPassword() + "]");
            System.out.println("Estado BD: [" + usuario.getEstado() + "]");
            System.out.println("Rol BD: [" + usuario.getRol() + "]");

            boolean activo = usuario.isActivo();
            boolean passOk = passwordEncoder.matches(request.getPassword(), usuario.getPassword());

            System.out.println("Activo: " + activo);
            System.out.println("Password coincide?: " + passOk);

            if (activo && passOk) {
                System.out.println("✔ LOGIN CORRECTO");
                return Optional.of(usuario);
            }

            System.out.println("❌ FALLO LOGIN: activo=" + activo + ", passOk=" + passOk);

            return Optional.empty();
        }



    @Transactional(readOnly = true)
    public List<Usuario> findAll() {
        return usuarioRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Optional<Usuario> findById(Long id) {
        return usuarioRepository.findById(id);
    }

    public void deleteById(Long id) {
        if (!usuarioRepository.existsById(id)) {
            throw new RuntimeException("Usuario no encontrado con id: " + id);
        }
        usuarioRepository.deleteById(id);
    }
}