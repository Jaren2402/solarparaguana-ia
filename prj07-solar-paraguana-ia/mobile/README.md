# Móvil · Solar Paraguaná IA

Kotlin nativo (Android Studio) con MVVM, Retrofit y corrutinas.

- Paquete: `ve.edu.unefa.solarparaguana`
- API: `https://solar-paraguana.atd-latam.com/api`

## Estructura esperada

```text
mobile/app/src/main/java/ve/edu/unefa/solarparaguana/
├── data/          # Retrofit, DTOs, repositorios
├── domain/        # casos de uso y modelos
├── ui/            # Activities/Fragments + ViewModels
└── di/            # inyección de dependencias
```

## Reglas

- MVVM: la vista no llama a Retrofit; lo hace el ViewModel.
- Token JWT en `EncryptedSharedPreferences`.
- Permisos de GPS, cámara/QR y notificaciones declarados y justificados.
- Sin `.jks` ni APK en Git.
