# Kiosco de Acceso

Sistema de control de acceso desarrollado con **NestJS**, **Angular 17** y **PostgreSQL**.

---

## Estructura del Proyecto

```
kiosco-acceso/
├── backend/          # API REST con NestJS
├── frontend/         # SPA con Angular 17
├── schema.sql        # Esquema de base de datos + datos de prueba
└── README.md
```

---

## Requisitos Previos

| Herramienta | Versión  |
|-------------|----------|
| Node.js     | ≥ 18.x   |
| npm         | ≥ 9.x    |
| PostgreSQL  | ≥ 12     |

---

## 1. Base de Datos

Ejecuta el script SQL incluido para crear la base de datos, tablas, índices y datos de prueba:

```bash
psql -U postgres -f schema.sql
```

El script crea la base de datos `kiosco_acceso` con las siguientes tablas:

**Tabla `members`**
```sql
CREATE TABLE members (
    id          SERIAL PRIMARY KEY,
    name        VARCHAR(100) NOT NULL,
    access_code VARCHAR(50)  NOT NULL UNIQUE,
    status      VARCHAR(10)  NOT NULL DEFAULT 'active'
                    CHECK (status IN ('active', 'inactive')),
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);
```

**Tabla `access_logs`**
```sql
CREATE TABLE access_logs (
    id        SERIAL PRIMARY KEY,
    member_id INT         REFERENCES members(id) ON DELETE SET NULL,
    timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    result    VARCHAR(10) NOT NULL CHECK (result IN ('granted', 'denied'))
);
```

Datos de prueba incluidos:

| Nombre          | Código     | Estado   |
|-----------------|------------|----------|
| Alice Johnson   | 102856     | active   |
| Bob Smith       | 203967     | active   |
| Carol Williams  | 304078     | inactive |
| David Brown     | 405089     | active   |

---

## 2. Backend (NestJS)

```bash
cd backend

# Copiar y configurar variables de entorno
cp .env.example .env
# Editar .env y colocar la contraseña de PostgreSQL

# Instalar dependencias
npm install

# Modo desarrollo (hot reload)
npm run start:dev

# Ejecutar pruebas unitarias
npm test

# Build producción
npm run build && npm start
```

La API queda disponible en `http://localhost:3000`.

### Variables de Entorno (`.env`)

```env
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=contraseña
DB_NAME=kiosco_acceso
ALLOWED_ORIGINS=http://localhost:4200
```

### Endpoint Principal

**POST** `/api/check-in`

```json
// Request
{ "access_code": "104856" }

// Respuesta — acceso concedido
{ "access": "granted", "message": "Welcome, Alice Johnson!", "member_name": "Alice Johnson" }

// Respuesta — acceso denegado
{ "access": "denied", "message": "Invalid access code." }
```

### Seguridad Implementada

- **Helmet** — cabeceras HTTP seguras
- **Rate Limiting** — máximo 30 peticiones/minuto por IP (`@nestjs/throttler`)
- **CORS** — restringido al origen definido en `ALLOWED_ORIGINS`
- **ValidationPipe** — `whitelist: true` elimina campos no declarados; `forbidNonWhitelisted` rechaza la petición con 400
- **Validación de access_code** — solo alfanumérico + guiones/guiones bajos, máximo 50 caracteres

---

## 3. Frontend - Angular 17

```bash
cd frontend

# Instalar dependencias
npm install

# Servidor de desarrollo
npm start
# → http://localhost:4200

# Ejecutar pruebas unitarias
npm test

# Build producción
npm run build
```

### Control de Concurrencia

Se utiliza el operador **`exhaustMap`** de RxJS. Mientras existe una petición HTTP en vuelo, cualquier nuevo intento de envío es ignorado automáticamente. Esto previene el problema clásico de los kioscos donde el usuario presiona el botón repetidamente.

```typescript
this.submitSubject.pipe(
  tap(() => this.feedbackState.set('loading')),
  exhaustMap((code) => this.kioskService.checkIn(code)),
)
```

### Comportamiento de la UI

- Muestra **"ACCESS GRANTED"** en verde o **"ACCESS DENIED"** en rojo según la respuesta del backend
- Limpia el input y el mensaje automáticamente después de **3 segundos**
- El botón permanece deshabilitado mientras hay una petición activa

---

## 4. Pregunta Teórica — Agente de IA para Detección de Anomalías

### Pregunta
> Imagina que queremos implementar un agente de IA que corra en la consola de nuestro servidor local (para proteger estrictamente la privacidad de los datos) y que analice de forma asíncrona los `access_logs` en busca de anomalías. Pensando en herramientas de ejecución local (por ejemplo, Ollama, levantar agentes como Hermes directamente en la consola, o usar modelos eficientes de la familia Qwen), ¿cómo diseñarías a alto nivel la arquitectura para que este agente lea los registros y reporte anomalías sin afectar el rendimiento del endpoint principal?

### Respuesta

El principio central del diseño es el **desacoplamiento total**: la API nunca conoce la existencia del agente, y el agente nunca bloquea el ciclo de vida de ninguna petición HTTP.

#### Diagrama de Arquitectura

```
┌──────────────────────────────────────────────────────┐
│  PROCESO PRINCIPAL — NestJS API                      │
│                                                      │
│  POST /api/check-in  →  INSERT en access_logs        │
│                              │                       │
│                         NOTIFY 'new_log'             │
└──────────────────────────────┼───────────────────────┘
                               │  
                               |        (fire-and-forget, microsegundos)
                               ▼
┌──────────────────────────────────────────────────────┐
│  PROCESO SEPARADO — Agente de Detección              │
│                                                      │
│  1. pg LISTEN 'new_log'  ←── conexión dedicada       │
│  2. Buffer acumulador                                │
│  3. Ollama HTTP  →  qwen2.5:7b / hermes-3:8b         │
│     localhost:11434/api/generate                     │
│  4. Escritura de reporte  →  tabla anomalies / .log  │
└──────────────────────────────────────────────────────┘
```

#### Cómo Funciona Cada Capa

**Capa 1 — Trigger de Eventos (PostgreSQL NOTIFY/LISTEN)**
Se crea un trigger en la tabla `access_logs` que ejecuta `NOTIFY 'new_log'` luego de cada INSERT. El agente mantiene una conexión `pg` dedicada escuchando ese canal. El costo para la API es prácticamente cero: `NOTIFY` es una operación interna de PostgreSQL que no espera ninguna respuesta.

**Capa 2 — Buffer Acumulador**
En lugar de invocar al modelo LLM en cada evento individual (costoso en tiempo de inferencia), el agente acumula registros en memoria y construye un batch. El batch se envía al modelo cuando se cumple una de dos condiciones: se acumularon 50 eventos o transcurrieron 60 segundos. Esto reduce drásticamente las llamadas de inferencia.

**Capa 3 — Inferencia Local con Ollama**
El agente realiza una petición HTTP a `http://localhost:11434/api/generate` con un prompt estructurado que contiene el batch de logs. Se recomienda usar **Qwen2.5:7b** o **Hermes-3:8b** por su eficiencia en CPU/GPU de uso general y su capacidad de seguir instrucciones y devolver JSON estructurado. El prompt instruye al modelo a identificar anomalías como: múltiples intentos denegados desde el mismo código en ventana corta, intentos en horarios inusuales, o frecuencia anormalmente alta que sugiera un ataque de repetición.

**Capa 4 — Reporte**
Las anomalías detectadas se escriben en una tabla `anomalies` de PostgreSQL o en un archivo `.log` local, completamente fuera del flujo principal. Si se requiere alertas inmediatas, el agente puede disparar un webhook o email de forma independiente.

#### Por Qué Este Diseño No Afecta el Rendimiento del Endpoint

| Factor | Impacto |
|--------|---------|
| Proceso separado | No comparte event loop con NestJS |
| NOTIFY asíncrono | Agrega microsegundos al INSERT, imperceptible |
| Inferencia en batch | El LLM corre fuera del ciclo request/response |
| Fallo del agente | La API sigue funcionando sin interrupciones |

La privacidad de los datos se garantiza porque el modelo corre íntegramente en el servidor local mediante Ollama, ningún dato sale de la infraestructura propia.
