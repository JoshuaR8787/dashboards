# Guía del Sistema Híbrido de Análisis de IA

## Descripción General

El sistema de análisis de IA ofrece **dos niveles** de análisis para los gráficos del dashboard:

### Nivel 1: Análisis Rápido ⚡ (Automático, Gratuito)

- Procesa datos reales del gráfico con lógica JavaScript local
- Detecta anomalías, tendencias y patrones automáticamente
- Respuesta instantánea (< 100ms)
- **No requiere configuración adicional**

### Nivel 2: Análisis Profundo 🧠 (Opcional, Bajo Demanda)

- Usa GPT-4 de OpenAI para análisis contextual avanzado
- Se activa cuando el usuario hace clic en "Análisis Profundo con IA"
- Costo estimado: ~$0.01 USD por análisis
- Requiere API key de OpenAI

---

## Configuración (Solo para Nivel 2)

### 1. Obtener API Key de OpenAI

1. Visita [https://platform.openai.com/api-keys](https://platform.openai.com/api-keys)
2. Inicia sesión o crea una cuenta
3. Haz clic en "Create new secret key"
4. Copia la clave (empieza con `sk-proj-...`)
5. **Guárdala en un lugar seguro** (solo se muestra una vez)

### 2. Configurar la API Key

Crea un archivo `.env` en la raíz del proyecto (donde está `docker-compose.yml`):

```bash
OPENAI_API_KEY=sk-proj-tu_clave_aqui
```

**Nota:** El archivo `.env` está en `.gitignore` para evitar exponer credenciales.

### 3. Reiniciar el Simulador

```powershell
docker-compose restart simulation
```

### 4. Verificar la Configuración

El simulador mostrará en los logs:

```
[OpenAI] API key configured
```

Si no está configurada, verás:

```
[OpenAI] No API key found - deep analysis disabled
```

---

## Uso del Sistema

### Análisis Rápido (Por Defecto)

1. Haz clic en el botón 🧠 **AI** en cualquier gráfico
2. Selecciona opciones de configuración
3. Haz clic en "Continuar"
4. El análisis rápido se ejecuta automáticamente

**Resultado:**

- Badge: ⚡ Análisis Rápido
- Insights basados en datos reales del gráfico
- Botón "Análisis Profundo con IA" disponible

### Análisis Profundo (Opcional)

1. Después del análisis rápido, haz clic en **"Análisis Profundo con IA"**
2. Espera 2-5 segundos mientras GPT-4 procesa
3. Recibe análisis contextual avanzado

**Resultado:**

- Badge: 🧠 Análisis Profundo IA
- Insights generados por GPT-4
- Información de tokens utilizados

---

## Tipos de Análisis Soportados

### Con Análisis Local Dinámico

1. **Pareto de Defectos** (`defect_pareto`)
   - Detecta concentraciones críticas (>40%)
   - Valida principio 80/20
   - Identifica dispersión de causas

2. **OEE por Línea** (`oee_by_line`)
   - Detecta líneas con OEE < 75%
   - Calcula variabilidad entre líneas
   - Identifica rendimiento ejemplar (>90%)

3. **Carga vs Capacidad** (`workload_capacity`)
   - Detecta sobrecargas (>100%)
   - Identifica subutilización (<60%)
   - Sugiere reasignación de recursos

4. **Tendencia de Confiabilidad** (`reliability_trend`)
   - Calcula tendencia (mejora/deterioro)
   - Mide volatilidad
   - Evalúa nivel actual vs objetivos

5. **Distribución de Inventario** (`inventory_dist`)
   - Detecta concentraciones excesivas
   - Identifica fragmentación
   - Calcula coeficiente de variación

### Otros Gráficos

- Usan análisis estático (simulación)
- El análisis profundo con OpenAI sigue disponible

---

## Manejo de Errores

### Error: "API key no configurada"

**Causa:** La variable `OPENAI_API_KEY` no está definida.

**Solución:**

1. Crea el archivo `.env` con tu API key
2. Reinicia el simulador: `docker-compose restart simulation`

### Error: "API key inválida"

**Causa:** La clave proporcionada no es válida.

**Solución:**

1. Verifica que copiaste la clave completa
2. Genera una nueva clave en OpenAI si es necesario

### Error: "Límite de tasa excedido"

**Causa:** Has alcanzado el límite de solicitudes por minuto.

**Solución:**

- Espera 1-2 minutos antes de intentar nuevamente
- Considera actualizar tu plan de OpenAI para mayor límite

### Error: "Créditos insuficientes"

**Causa:** Tu cuenta de OpenAI no tiene saldo.

**Solución:**

- Agrega créditos en [https://platform.openai.com/account/billing](https://platform.openai.com/account/billing)

---

## Estimación de Costos

### Análisis Rápido (Nivel 1)

- **Costo:** $0.00 (totalmente gratuito)
- **Uso:** Ilimitado

### Análisis Profundo (Nivel 2)

**Modelo utilizado:** GPT-4

**Tokens por análisis:**

- Prompt: ~500 tokens
- Respuesta: ~400 tokens
- Total: ~900 tokens

**Costo por análisis:**

- Entrada: $0.03 / 1K tokens × 0.5 = $0.015
- Salida: $0.06 / 1K tokens × 0.4 = $0.024
- **Total: ~$0.04 USD** por análisis profundo

**Uso estimado mensual:**

- 10 análisis/día × 20 días = 200 análisis/mes
- **Costo mensual:** ~$8 USD

---

## Arquitectura del Sistema

```
┌─────────────────────────────────────────────────────┐
│  Usuario hace clic en 🧠 AI                         │
└────────────────┬────────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────┐
│  AIModal (Frontend)                                  │
│  - Captura datos del gráfico                        │
│  - Estado: useDeepAI = false                        │
└────────────────┬────────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────┐
│  ai_service.js                                       │
│  - Serializa datos: JSON.stringify(chartData)       │
└────────────────┬────────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────┐
│  Simulador: iv_ci_core_sim.js                       │
│  - Parsea datos recibidos                           │
│  - Decide ruta de análisis                          │
└────────────────┬────────────────────────────────────┘
                 │
        ┌────────┴────────┐
        │                 │
        ▼                 ▼
┌──────────────┐  ┌──────────────────┐
│  Nivel 1:    │  │  Nivel 2:        │
│  Local       │  │  OpenAI          │
│  Analysis    │  │  Service         │
│  Engine      │  │  (si useDeepAI)  │
└──────┬───────┘  └────────┬─────────┘
       │                   │
       │                   ▼
       │          ┌──────────────────┐
       │          │  GPT-4 API       │
       │          │  - Prompt        │
       │          │  - Response      │
       │          └────────┬─────────┘
       │                   │
       └─────────┬─────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────┐
│  Resultado JSON                                      │
│  {                                                   │
│    summary: "...",                                   │
│    insights: [...],                                  │
│    analysisType: "local" | "openai",                │
│    tokens: {...}  // solo OpenAI                    │
│  }                                                   │
└────────────────┬────────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────┐
│  AIModal muestra resultados                          │
│  - Badge: ⚡ Rápido o 🧠 Profundo                   │
│  - Botón "Análisis Profundo" si es local            │
└─────────────────────────────────────────────────────┘
```

---

## Seguridad

### API Key

- **Nunca** incluyas la API key directamente en el código
- Usa siempre variables de entorno
- El archivo `.env` debe estar en `.gitignore`

### Datos

- Los datos del gráfico se envían a OpenAI solo si el usuario hace clic en "Análisis Profundo"
- El análisis rápido procesa todo localmente (ningún dato sale del servidor)

---

## Troubleshooting

### El análisis rápido no funciona

**Verificar:**

1. ¿El gráfico tiene datos? → Inspeccionar console.log del navegador
2. ¿El simulador está corriendo? → `docker ps`
3. ¿Hay errores en logs? → `docker-compose logs simulation`

### El botón "Análisis Profundo" no aparece

**Verificar:**

1. ¿El análisis anterior fue type='local'? → Solo aparece después de análisis rápido
2. ¿Hubo error en el análisis? → El botón no aparece si hay error

### OpenAI no responde

**Verificar:**

1. ¿La API key es válida? → Probar en [platform.openai.com](https://platform.openai.com)
2. ¿Hay saldo? → Revisar billing de OpenAI
3. ¿Límites de tasa? → Esperar 1-2 minutos

---

## Soporte

Para reportar problemas o sugerencias:

1. Revisar logs del simulador: `docker-compose logs simulation`
2. Revisar console de navegador (F12)
3. Documentar el error con screenshots
4. Contactar al equipo de desarrollo

---

## Changelog

**v2.0 - Enero 2026**

- Implementado sistema híbrido con dos niveles
- Análisis local dinámico para 5 tipos de gráficos
- Integración completa con OpenAI GPT-4
- Manejo robusto de errores y límites de API

**v1.0 - Diciembre 2025**

- Análisis estático básico (simulación)
