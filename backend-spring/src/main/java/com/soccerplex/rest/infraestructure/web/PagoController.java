package com.soccerplex.rest.infraestructure.web;

import com.soccerplex.rest.application.services.PagoService;
import com.soccerplex.rest.domain.model.Pago;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

import okhttp3.MediaType;
import okhttp3.OkHttpClient;
import okhttp3.Request;
import okhttp3.Response;
import org.springframework.beans.factory.annotation.Value;
import org.json.JSONObject;

@RestController
@RequestMapping("/api/pagos")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class PagoController {

    @Value("${culqi.secretKey}")
    private String culqiSecretKey;

    private final PagoService pagoService;

    /**
     * Registrar pago manual (no Culqi)
     */
    @PostMapping("/registrar")
    public ResponseEntity<?> registrar(@RequestBody Pago pago) {
        try {
            Pago guardado = pagoService.registrarPago(pago);
            return ResponseEntity.ok(guardado);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Error: " + e.getMessage());
        }
    }

    /**
     * Crear un cargo Culqi y marcar la reserva como PAGADO
     */
  @PostMapping("/culqi")
        public ResponseEntity<?> pagarConCulqi(@RequestBody Map<String, Object> data) {
            try {
                String token = data.get("token").toString();
                Double monto = Double.valueOf(data.get("monto").toString());
                Long reservaId = Long.valueOf(data.get("reservaId").toString());

                OkHttpClient client = new OkHttpClient();

                JSONObject charge = new JSONObject();
                charge.put("amount", Math.round(monto * 100));
                charge.put("currency_code", "PEN");
                charge.put("email", "cliente@soccerplex.com");
                charge.put("source_id", token);

                MediaType JSON = MediaType.parse("application/json; charset=utf-8");
                okhttp3.RequestBody body = okhttp3.RequestBody.create(charge.toString(), JSON);

                Request request = new Request.Builder()
                        .url("https://api.culqi.com/v2/charges")
                        .post(body)
                        .addHeader("Authorization", "Bearer " + culqiSecretKey)
                        .addHeader("Content-Type", "application/json")
                        .build();

                Response response = client.newCall(request).execute();
                String responseBody = response.body().string();

                if (!response.isSuccessful()) {
                    return ResponseEntity.badRequest().body("Error Culqi: " + responseBody);
                }

                JSONObject rpta = new JSONObject(responseBody);

                // Validar venta_exitosa
                String outcome = rpta.getJSONObject("outcome").getString("type");
                if (!outcome.equals("venta_exitosa")) {
                    return ResponseEntity.badRequest().body("Pago rechazado");
                }

                // Validar monto devuelto por Culqi
                double amountCulqi = rpta.getDouble("amount") / 100.0;
                if (amountCulqi != monto) {
                    return ResponseEntity.badRequest().body("Monto alterado");
                }

                String chargeId = rpta.getString("id");

                // Registrar pago
                Pago pago = new Pago();
                pago.setReservaId(reservaId);
                pago.setMonto(monto);
                pago.setMetodo("CULQI");
                pago.setCodigoAprobacion(chargeId);
                pagoService.registrarPago(pago);

                return ResponseEntity.ok(Map.of(
                        "status", "ok",
                        "chargeId", chargeId
                ));

            } catch (Exception e) {
                return ResponseEntity.badRequest().body("Error Culqi: " + e.getMessage());
            }
        }


    /**
     * Webhook (opcional)
     */
    @PostMapping("/webhook")
    public ResponseEntity<?> recibirWebhook(@RequestBody Map<String, Object> evento) {

        System.out.println("===== WEBHOOK DE CULQI RECIBIDO =====");
        System.out.println(evento);
        System.out.println("=====================================");

        return ResponseEntity.ok().build();
    }
}
