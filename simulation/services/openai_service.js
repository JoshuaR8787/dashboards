/**
 * OpenAI Integration Service
 * Provides deep AI analysis using GPT-4
 */

const API_KEY = process.env.OPENAI_API_KEY;
const API_URL = 'https://api.openai.com/v1/chat/completions';
const MODEL = 'gpt-4';

/**
 * Build specialized prompt for each chart type
 */
function buildPrompt(chartType, data) {
    const baseContext = `Eres un analista experto en manufactura y producción de SISMODE CIA LTDA, especializado en análisis de datos industriales. 
Tu tarea es proporcionar insights accionables basados en los datos del gráfico.

IMPORTANTE:
- Sé específico y cuantitativo
- Identifica anomalías críticas
- Proporciona recomendaciones concretas
- Usa terminología técnica apropiada
- Responde en español profesional`;

    let specificContext = '';
    let dataDescription = '';

    switch (chartType) {
        case 'defect_pareto':
            specificContext = `Analiza este gráfico de Pareto de defectos de calidad en producción.
Enfócate en:
- Identificar las causas raíz principales
- Evaluar cumplimiento del principio 80/20
- Sugerir acciones correctivas prioritarias
- Estimar impacto potencial de mejoras`;
            dataDescription = `Categorías de defectos: ${data.labels?.join(', ')}
Frecuencias: ${data.data?.join(', ')}
Acumulado: ${data.lineData?.join(', ')}%`;
            break;

        case 'oee_by_line':
            specificContext = `Analiza la Eficiencia General de Equipos (OEE) por línea de producción.
Evalúa:
- Líneas con rendimiento crítico
- Variabilidad entre líneas
- Oportunidades de estandarización
- Factores limitantes (disponibilidad, rendimiento, calidad)`;
            dataDescription = `Líneas: ${data.labels?.join(', ')}
OEE %: ${data.datasets?.[0]?.data?.join(', ')}`;
            break;

        case 'workload_capacity':
            specificContext = `Analiza el balance entre carga de trabajo y capacidad disponible.
Identifica:
- Áreas sobrecargadas (riesgo de cuello de botella)
- Áreas subutilizadas (oportunidad de optimización)
- Desequilibrios críticos
- Sugerencias de reasignación`;
            dataDescription = `Áreas: ${data.labels?.join(', ')}
Carga actual: ${data.datasets?.[0]?.data?.join(', ')}
Capacidad: ${data.datasets?.[1]?.data?.join(', ')}`;
            break;

        case 'reliability_trend':
            specificContext = `Analiza la tendencia de confiabilidad de equipos en el tiempo.
Evalúa:
- Tendencia general (mejora/deterioro)
- Volatilidad y estabilidad
- Eventos anómalos
- Efectividad del mantenimiento preventivo`;
            dataDescription = `Periodos: ${data.labels?.join(', ')}
Confiabilidad %: ${data.values?.join(', ')}`;
            break;

        case 'inventory_dist':
            specificContext = `Analiza la distribución de inventario por categoría.
Determina:
- Concentraciones excesivas
- Categorías con posible exceso/faltante
- Optimización de espacio
- Alineación con política de inventarios`;
            dataDescription = `Categorías: ${data.labels?.join(', ')}
Cantidades: ${data.data?.join(', ')}`;
            break;

        default:
            specificContext = `Analiza los siguientes datos y proporciona insights relevantes.`;
            dataDescription = JSON.stringify(data, null, 2);
    }

    return `${baseContext}

${specificContext}

DATOS DEL GRÁFICO:
${dataDescription}

Proporciona tu análisis en el siguiente formato JSON estricto:
{
  "summary": "Resumen ejecutivo en una línea (máximo 150 caracteres)",
  "insights": [
    {
      "id": 1,
      "type": "anomaly",
      "title": "Título del hallazgo",
      "description": "Descripción detallada con números específicos y recomendación"
    }
  ]
}

IMPORTANTE: Responde SOLO con el JSON, sin texto adicional antes o después.`;
}

/**
 * Parse OpenAI response to extract structured data
 */
function parseOpenAIResponse(apiResponse) {
    try {
        if (!apiResponse.choices || apiResponse.choices.length === 0) {
            throw new Error('No choices in OpenAI response');
        }

        const content = apiResponse.choices[0].message.content;

        // Try to extract JSON from response (in case there's extra text)
        const jsonMatch = content.match(/\{[\s\S]*\}/);
        if (!jsonMatch) {
            throw new Error('No JSON found in response');
        }

        const parsed = JSON.parse(jsonMatch[0]);

        return {
            summary: parsed.summary || 'Análisis completado',
            insights: parsed.insights || [],
            analysisType: 'openai',
            model: apiResponse.model,
            tokens: {
                prompt: apiResponse.usage?.prompt_tokens || 0,
                completion: apiResponse.usage?.completion_tokens || 0,
                total: apiResponse.usage?.total_tokens || 0
            },
            timestamp: new Date().toISOString()
        };
    } catch (error) {
        console.error('[OpenAI] Failed to parse response:', error);
        throw new Error('Error al interpretar respuesta de IA: ' + error.message);
    }
}

/**
 * Analyze data using OpenAI GPT-4
 */
async function analyzeWithOpenAI(chartType, data) {
    // Check API key
    if (!API_KEY) {
        return {
            error: 'API key no configurada',
            suggestion: 'Configure la variable de entorno OPENAI_API_KEY para habilitar análisis profundo',
            analysisType: 'error'
        };
    }

    // Validate data
    if (!data) {
        return {
            error: 'Datos no disponibles',
            suggestion: 'El análisis profundo requiere datos del gráfico',
            analysisType: 'error'
        };
    }

    const prompt = buildPrompt(chartType, data);

    console.log('[OpenAI] Sending request for chart:', chartType);
    console.log('[OpenAI] Prompt length:', prompt.length);

    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${API_KEY}`
            },
            body: JSON.stringify({
                model: MODEL,
                messages: [
                    {
                        role: 'user',
                        content: prompt
                    }
                ],
                temperature: 0.7,
                max_tokens: 1000
            })
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));

            // Handle specific errors
            if (response.status === 401) {
                return {
                    error: 'API key inválida',
                    suggestion: 'Verifique que la API key de OpenAI sea correcta',
                    analysisType: 'error'
                };
            } else if (response.status === 429) {
                return {
                    error: 'Límite de tasa excedido',
                    suggestion: 'Ha alcanzado el límite de consultas. Intente nuevamente en unos minutos.',
                    analysisType: 'error'
                };
            } else if (response.status === 402) {
                return {
                    error: 'Créditos insuficientes',
                    suggestion: 'Su cuenta de OpenAI no tiene créditos suficientes.',
                    analysisType: 'error'
                };
            }

            throw new Error(`OpenAI API error: ${response.status} - ${errorData.error?.message || 'Unknown error'}`);
        }

        const result = await response.json();
        console.log('[OpenAI] Response received. Tokens:', result.usage?.total_tokens);

        return parseOpenAIResponse(result);

    } catch (error) {
        console.error('[OpenAI] Request failed:', error);
        return {
            error: 'Error de conexión',
            suggestion: 'No se pudo conectar con OpenAI. Verifique su conexión a internet.',
            details: error.message,
            analysisType: 'error'
        };
    }
}

module.exports = {
    analyzeWithOpenAI,
    buildPrompt,
    parseOpenAIResponse
};
