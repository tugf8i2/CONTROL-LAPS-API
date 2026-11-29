# Sesión 6 — JWT y RBAC

Base: feat/sesion5-prisma-postgres-modulos. Referencia: https://github.com/jfajardobsena/controllabs77/tree/feat/autenticacion_roles_rbac

## Preparación local (PowerShell)

1. Usa Node 22 LTS y PostgreSQL. Conserva tu .env anterior o copia .env.example y completa las variables PG.
2. Ejecuta `npm install` (el lockfile heredado de sesión 5 no incluía Prisma 7; npm debe actualizarlo). No uses npm ci hasta regenerarlo.
3. Si la BD ya tiene tablas, ejecuta `npm run db:patch:auth`. Si es nueva, carga bd.sql una sola vez con psql o pgAdmin. No reinicies ni borres tablas.
4. Ejecuta `npm run db:generate`, `npm run build` y `npm test`.
5. Asigna una contraseña a cada una de las tres cuentas semilla. En PowerShell, para cada correo:

```powershell
$secure = Read-Host "Contraseña temporal" -AsSecureString
$ptr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
try {
  $env:INITIAL_PASSWORD = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr)
  npm run auth:password -- guarda.seguridad@sena.edu.co
} finally {
  Remove-Item Env:INITIAL_PASSWORD -ErrorAction SilentlyContinue
  [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr)
}
```

Repite con instructor.ti@sena.edu.co y admin.sena@sena.edu.co. No publiques contraseñas ni hashes.
6. Genera el secreto y arranca en la misma terminal:

```powershell
$env:JWT_SECRET = node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"
npm run dev
```

## Pruebas HTTP

En otra terminal:
```powershell
$base = "http://localhost:5000/api/v1"
Invoke-RestMethod "$base/health"
$guard = Invoke-RestMethod "$base/auth/login" -Method Post -ContentType "application/json" -Body (@{email="guarda.seguridad@sena.edu.co";password=(Read-Host "Contraseña guarda")} | ConvertTo-Json)
$gh = @{Authorization="Bearer $($guard.data.accessToken)"}
Invoke-RestMethod "$base/auth/me" -Headers $gh
$rooms = Invoke-RestMethod "$base/ambientes/consulta" -Headers $gh
$roomId = $rooms.data[0].id
$instructor = Invoke-RestMethod "$base/auth/login" -Method Post -ContentType "application/json" -Body (@{email="instructor.ti@sena.edu.co";password=(Read-Host "Contraseña instructor")} | ConvertTo-Json)
$ih = @{Authorization="Bearer $($instructor.data.accessToken)"}
$body = @{roomId=$roomId;instructorId=$instructor.data.user.id;numeroPc=12} | ConvertTo-Json
$loan = Invoke-RestMethod "$base/loans" -Method Post -Headers $gh -ContentType "application/json" -Body $body
$id = $loan.data.id
Invoke-RestMethod "$base/loans/search" -Headers $gh
Invoke-RestMethod "$base/loans/$id/accept" -Method Put -Headers $ih
```

Postman: usa baseUrl=http://localhost:5000/api/v1. Login sin autorización, guarda data.accessToken en una variable de entorno y usa Authorization > Bearer Token en las rutas protegidas. Guarda data.id del préstamo para PUT /loans/{{loanId}}/accept.

| Caso | HTTP |
|---|---|
| Login válido, perfil válido | 200 |
| Login incorrecto, cuenta inactiva o token ausente/alterado/expirado | 401 |
| Crear préstamo como guarda, instructor activo | 201 |
| Crear como ADMIN o INSTRUCTOR | 403 |
| Aceptar como guarda o instructor no asignado | 403 |
| Consultar préstamo ajeno | 403 |
| Enviar guardaId en JSON o instructor no válido | 400 |
| Consultar ID válido inexistente | 404 |
| Aceptar dos veces el mismo préstamo | 409 |

## Módulos previos

Usuarios y dashboard: ADMIN. Ambientes, equipos e incidencias: requieren identidad autenticada; la guía no define una matriz específica de permisos para sus operaciones. Préstamos aplica la matriz exacta del instructor. Los hashes no se incluyen en las respuestas de usuarios. Los JWT existentes siguen válidos hasta 15 minutos aunque una cuenta se desactive o cambie de rol. Para producción faltan políticas adicionales de autorización, limitación de intentos y HTTPS.

La guía del instructor utiliza Prisma 6 y rutas CommonJS; aquí se mantiene Prisma 7 y NodeNext con imports .js. El parche utiliza prisma.config.ts y no necesita --schema.
