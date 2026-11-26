INSERT OR IGNORE INTO tickets_convivencia
  (id, radicado, copropiedad_id, denunciante_titular_id, unidad_reportada, categoria, severidad, articulo_rph_citado, descripcion_hechos, borrador_notificacion_infractor, borrador_respuesta_denunciante, estado, fecha_limite_sla)
VALUES
  ('99999999-9999-4999-8999-000000000001', 'PQR-2026-0018', '11111111-1111-4111-8111-111111111111', '33333333-3333-4333-8333-333333333333', 'Torre 2 - Apto 102', 'RUIDO', 'ALTA', 'Art. 42 RPH - Horarios y descanso',
   'Se reporta alto volumen de música y reuniones después de las 11:30 p. m. en días laborales.',
   'Cordial saludo, Unidad Torre 2 - Apto 102. La Administración recuerda respetuosamente lo dispuesto en el Art. 42 del Reglamento de Propiedad Horizontal sobre niveles de ruido y descanso nocturno, solicitando su amable colaboración para mantener la sana convivencia.',
   'Su reporte fue radicado bajo el código PQR-2026-0018. Por protección de datos personales (Ley 1581 de 2012), su identidad se mantiene reservada y se tramitó el aviso preventivo conforme al RPH.',
   'PENDIENTE', '2026-11-29T18:00:00Z'),

  ('99999999-9999-4999-8999-000000000002', 'PQR-2026-0019', '11111111-1111-4111-8111-111111111111', '55555555-5555-4555-8555-000000000004', 'Torre 4 - Apto 104', 'MASCOTAS', 'MEDIA', 'Art. 48 RPH - Tenencia responsable y zonas comunes',
   'Se reporta mascota transitando sin correa en pasillos y zonas verdes comunes.',
   'Cordial saludo, Unidad Torre 4 - Apto 104. Conforme al Art. 48 del Reglamento de Propiedad Horizontal y normas de tenencia responsable, le recordamos que las mascotas deben circular con traílla/correa en áreas comunes y recoger de inmediato sus residuos.',
   'Su reporte PQR-2026-0019 ha sido registrado y se enviará recordatorio normativo a la unidad reportada preservando su identidad.',
   'PENDIENTE', '2026-11-30T18:00:00Z');
