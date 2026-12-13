---
name: Móvil Kotlin + MVVM
description: Verifica la app Android de Solar Paraguaná IA
---

## Checklist

1. Paquete `ve.edu.unefa.solarparaguana`.
2. MVVM: la vista observa al ViewModel; el ViewModel usa el repositorio.
3. Retrofit con timeouts y `baseUrl` de `https://solar-paraguana.atd-latam.com/api`.
4. Token en `EncryptedSharedPreferences`.
5. Corrutinas con `viewModelScope`.
6. Sin `.jks` ni APK en Git.

## Señales de alerta

- Llamadas de red dentro de una Activity.
- `GlobalScope`.
- Token en texto plano o en logs.
