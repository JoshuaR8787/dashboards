/**
 * Continuous Improvement Dashboard Simulator
 * Endpoints:
 * - /api/iv_ci_kpis
 * - /api/iv_ci_project_status
 * - /api/iv_ci_reliability_trend
 * - /api/iv_ci_nc_list
 * - /api/iv_ci_oee_daily
 * - /api/iv_ci_downtime_events
 * - /api/iv_ci_actions
 * - /api/iv_ci_suggestions
 * - /api/iv_ci_kaizen_projects
 */
const Random = require('../core/random_engine');
const TimeEngine = require('../core/time_engine');
const LocalAnalysisEngine = require('../services/local_analysis_engine');
const OpenAIService = require('../services/openai_service');

module.exports = {
    kpis: function (query) {
        return {
            active_projects: Random.int(100, 150),
            on_time_pct: Random.int(80, 95),
            savings_est: Random.int(400000, 600000),
            closed_actions_pct: Random.int(85, 98)
        };
    },
    project_status: function (query) {
        return {
            labels: ['En Progreso', 'Completado', 'En Pausa', 'Retrasado'],
            values: [Random.int(50, 70), Random.int(30, 50), Random.int(5, 15), Random.int(2, 10)]
        };
    },
    reliability_trend: function (query) {
        return {
            labels: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul'],
            values: [Random.int(95, 99), Random.int(96, 99), Random.int(94, 98), Random.int(97, 99), Random.int(98, 100), Random.int(97, 99), Random.int(96, 98)]
        };
    },
    nc_list: function (query) {
        const count = Random.int(4, 8);
        const data = [];
        for (let i = 0; i < count; i++) {
            data.push({
                id: i + 1,
                name: Random.pick(['Optimización Proceso', 'Reducción Desperdicio', 'Mejora Soporte', 'Automatización']),
                process: Random.pick(['Operaciones', 'Manufactura', 'Ventas', 'Finanzas']),
                client: Random.pick(['Ana Torres', 'Carlos Ruiz', 'Elena Garcia']),
                area: Random.pick(['Operaciones', 'Manufactura', 'Ventas', 'Finanzas']),
                status: Random.pick(['En Progreso', 'Completado', 'En Pausa', 'Retrasado']),
                savings: `$${Random.int(5000, 25000)}`
            });
        }
        return data;
    },
    oee_daily: function (query) {
        const data = [];
        for (let i = 0; i < 7; i++) {
            data.push({
                fecha: TimeEngine.generateHistoricalDate(i),
                turno: 'Mañana',
                linea_produccion: 'Línea 1',
                maquina_equipo: 'Máquina 1',
                disponibilidad_pct: Math.floor(Math.random() * 10) + 85,
                rendimiento_pct: Math.floor(Math.random() * 10) + 85,
                calidad_pct: Math.floor(Math.random() * 5) + 95,
                oee_pct: Math.floor(Math.random() * 15) + 75,
                tiempo_disponible: 480,
                tiempo_operativo: 420,
                piezas_buenas: 1000,
                piezas_totales: 1050
            });
        }
        return data;
    },
    downtime_events: function (query) {
        const data = [];
        const causes = ['Falla Mecánica', 'Falla Eléctrica', 'Falta Material', 'Ajuste'];
        for (let i = 0; i < 10; i++) {
            const start = TimeEngine.generateHistoricalDate(5);
            data.push({
                paro_id: i + 1,
                fecha: start,
                hora_inicio: '08:00',
                hora_fin: '08:30',
                duracion_min: 30,
                linea_produccion: 'Línea 1',
                maquina_equipo: 'Máquina 1',
                turno: 'Mañana',
                tipo_paro: 'No Planeado',
                categoria_causa: 'Mantenimiento',
                causa_detalle: causes[Math.floor(Math.random() * causes.length)],
                op_id: 1
            });
        }
        return data;
    },
    actions: function (query) {
        const data = [];
        for (let i = 0; i < 10; i++) {
            const start = TimeEngine.generateHistoricalDate(30);
            data.push({
                accion_id: i + 1,
                codigo_accion: `AC-${1000 + i}`,
                titulo_accion: `Acción Correctiva ${i + 1}`,
                area_responsable: 'Producción',
                tipo_accion: 'Correctiva',
                fecha_apertura: start,
                fecha_compromiso_cierre: TimeEngine.addDays(start, 15),
                fecha_cierre: null,
                dias_ciclo_accion: 10,
                estado_accion: 'Abierto',
                responsable: 'Ing. Proceso',
                beneficio_estimado: 1000,
                beneficio_real: 0,
                kpi_asociado: 'OEE'
            });
        }
        return data;
    },
    suggestions: function (query) {
        const data = [];
        for (let i = 0; i < 10; i++) {
            data.push({
                sugerencia_id: i + 1,
                colaborador: `Operador ${i + 1}`,
                area_origen: 'Producción',
                fecha_propuesta: TimeEngine.generateHistoricalDate(30),
                tipo_sugerencia: 'Seguridad',
                estado_sugerencia: 'Evaluación',
                impacto_estimado: 'Medio',
                impacto_real: 'N/A'
            });
        }
        return data;
    },
    kaizen_projects: function (query) {
        const data = [];
        for (let i = 0; i < 5; i++) {
            const start = TimeEngine.generateHistoricalDate(60);
            data.push({
                proyecto_mejora_id: i + 1,
                titulo_proyecto: `Kaizen ${i + 1}`,
                area_responsable: 'Calidad',
                fecha_inicio: start,
                fecha_fin: TimeEngine.addDays(start, 30),
                estado_proyecto: 'En Progreso',
                beneficio_estimado: 5000,
                beneficio_real: 0,
                kpi_objetivo: 'Scrap'
            });
        }
        return data;
    },
    pareto_defects: function (query) {
        return {
            labels: ['Materia Prima', 'Calibración', 'Factor Humano', 'Energía', 'Desgaste', 'Mantenimiento'],
            data: [120, 80, 50, 30, 20, 10],
            lineData: [38.7, 64.5, 80.6, 90.3, 96.8, 100.0]
        };
    },
    ai_analyze: async function (query) {
        const chart = query.chart || 'default';
        const dataStr = query.data;
        const useDeepAI = query.deepAnalysis === 'true';

        console.log("[Simulator] AI Analysis request:", {
            chart,
            hasData: !!dataStr,
            deepAI: useDeepAI
        });

        // Try to parse the data if provided
        let data = null;
        if (dataStr) {
            try {
                data = JSON.parse(dataStr);
                console.log("[Simulator] Parsed data:", data);
            } catch (e) {
                console.error("[Simulator] Failed to parse data:", e);
            }
        }

        // Nivel 1: Análisis Local con datos reales (si están disponibles)
        if (data && !useDeepAI) {
            let localResult = null;

            switch (chart) {
                case 'defect_pareto':
                    localResult = LocalAnalysisEngine.analyzeDefectPareto(data);
                    break;
                case 'oee_by_line':
                    localResult = LocalAnalysisEngine.analyzeOEE(data);
                    break;
                case 'workload_capacity':
                case 'load_distribution':  // Alias para el mismo tipo de análisis
                    localResult = LocalAnalysisEngine.analyzeWorkloadCapacity(data);
                    break;
                case 'reliability_trend':
                    localResult = LocalAnalysisEngine.analyzeReliabilityTrend(data);
                    break;
                case 'inventory_dist':
                    localResult = LocalAnalysisEngine.analyzeInventoryDist(data);
                    break;
            }

            if (localResult) {
                console.log("[Simulator] Local analysis successful for:", chart);
                return localResult;
            }
        }

        // Nivel 2: Análisis Profundo con OpenAI (si se solicita)
        if (useDeepAI) {
            console.log("[Simulator] Requesting deep AI analysis for:", chart);
            return await OpenAIService.analyzeWithOpenAI(chart, data);
        }

        // Fallback: Análisis estático (simulación)
        console.log("[Simulator] Using static analysis for:", chart);

        if (chart === 'defect_pareto') {
            return {
                summary: "Análisis técnico del gráfico de Pareto de Defectos.",
                insights: [
                    {
                        id: 1,
                        type: 'anomaly',
                        title: 'Concentración Crítica de Defectos',
                        description: 'El 64.5% de los problemas se originan en Materia Prima y Calibración. Se requiere intervención inmediata en recepción de materiales.'
                    },
                    {
                        id: 2,
                        type: 'info',
                        title: 'Cumplimiento Regla de Pareto',
                        description: 'Los 3 factores principales representan el 80.6% de los fallos. El enfoque en estos puntos maximizará el impacto de las mejoras.'
                    }
                ]
            };
        }

        if (chart === 'reliability_trend') {
            return {
                summary: "Evaluación de la Variabilidad de Confiabilidad.",
                insights: [
                    {
                        id: 10,
                        type: 'info',
                        title: 'Tendencia Positiva detectada',
                        description: 'La confiabilidad ha subido un 2.4% promedio en la última semana, alcanzando picos del 99% en equipos críticos.'
                    },
                    {
                        id: 11,
                        type: 'anomaly',
                        title: 'Inestabilidad en el Punto Medio',
                        description: 'Se detectó una caída transitoria en el día 4. Se recomienda revisar los registros de mantenimiento preventivo de ese periodo.'
                    }
                ]
            };
        }

        if (chart === 'workload_capacity') {
            return {
                summary: "Diagnóstico de Balance carga/capacidad.",
                insights: [
                    {
                        id: 20,
                        type: 'anomaly',
                        title: 'Sobrecarga en Áreas de Impresión',
                        description: 'El área de Impresión supera su capacidad nominal en un 15%. Existe riesgo de cuellos de botella para las órdenes de la próxima semana.'
                    },
                    {
                        id: 21,
                        type: 'info',
                        title: 'Subutilización en Empaque',
                        description: 'El área de empaque opera al 60%. Es posible reasignar personal temporal para apoyar las áreas críticas de pre-producción.'
                    }
                ]
            };
        }

        if (chart === 'load_distribution') {
            return {
                summary: "Análisis de distribución de carga operativa.",
                insights: [
                    {
                        id: 30,
                        type: 'info',
                        title: 'Balanceo de Carga Óptimo',
                        description: 'Las áreas de Corte y Ensamble están perfectamente balanceadas con una desviación menor al 3%.'
                    },
                    {
                        id: 31,
                        type: 'anomaly',
                        title: 'Concentración en Diseño',
                        description: 'Se observa que el 40% de la carga pendiente se encuentra estancada en Diseño. Se sugiere revisión de aprobaciones.'
                    }
                ]
            };
        }

        if (chart === 'production_trend') {
            return {
                summary: "Evaluación de cumplimiento de meta de producción.",
                insights: [
                    {
                        id: 40,
                        type: 'info',
                        title: 'Proyección de Cumplimiento',
                        description: 'Al ritmo actual, se superará la meta mensual en un 5.2%. Estabilidad detectada en los últimos 10 días.'
                    }
                ]
            };
        }

        if (chart === 'oee_by_line') {
            return {
                summary: "Diagnóstico de Eficiencia General de Equipos (OEE).",
                insights: [
                    {
                        id: 50,
                        type: 'anomaly',
                        title: 'Baja Calidad en Línea 2',
                        description: 'La Línea 2 presenta una caída del 8% en el indicador de Calidad, impactando el OEE global. Revisar parámetros de temperatura.'
                    },
                    {
                        id: 51,
                        type: 'info',
                        title: 'Rendimiento Récord en Línea 1',
                        description: 'Línea 1 mantiene un rendimiento del 95%. Se recomienda estandarizar sus procesos en las demás líneas.'
                    }
                ]
            };
        }

        if (chart === 'inventory_dist') {
            return {
                summary: "Análisis de composición de inventarios.",
                insights: [
                    {
                        id: 60,
                        type: 'info',
                        title: 'Optimización de Espacio',
                        description: 'La categoría de Accesorios ocupa el 40% del volumen pero solo representa el 12% del valor. Posible exceso de stock.'
                    }
                ]
            };
        }

        if (chart === 'efficiency_trend') {
            return {
                summary: "Análisis de Tendencia de Eficiencia Global de Ingeniería.",
                insights: [
                    {
                        id: 70,
                        type: 'info',
                        title: 'Mejora Sostenida Detectada',
                        description: 'La eficiencia global ha mejorado un 7.3% en los últimos 3 meses. El cumplimiento de SLA de solicitudes alcanza el 94%.'
                    },
                    {
                        id: 71,
                        type: 'anomaly',
                        title: 'Variabilidad en Pruebas',
                        description: 'Se observan picos de retraso en las pruebas de validación durante las últimas 2 semanas. Revisar disponibilidad de recursos de testing.'
                    }
                ]
            };
        }

        if (chart === 'conversion_accuracy') {
            return {
                summary: "Evaluación de Precisión en Conversión de Diseños.",
                insights: [
                    {
                        id: 80,
                        type: 'info',
                        title: 'Alta Precisión de Conversión',
                        description: 'El 92% de los diseños aprobados se convierten correctamente a especificaciones de producción sin retrabajos.'
                    },
                    {
                        id: 81,
                        type: 'anomaly',
                        title: 'Errores en Categoría Textil',
                        description: 'Los diseños de la categoría Textil presentan un 15% de errores de conversión. Se sugiere revisión de plantillas base.'
                    }
                ]
            };
        }

        return {
            summary: "Análisis general de indicadores de desempeño.",
            insights: [
                {
                    id: 100,
                    type: 'info',
                    title: 'Tendencia Estable',
                    description: 'Los indicadores muestran una estabilidad operativa dentro de los rangos permitidos (+/- 5%).'
                },
                {
                    id: 101,
                    type: 'info',
                    title: 'Optimización de Recursos',
                    description: 'Se observa una oportunidad de mejora en la asignación de turnos para reducir tiempos muertos detectados en el último periodo.'
                }
            ]
        };
    },
    ai_predict: function (query) {
        return {
            summary: "Proyección Trimestral de Calidad",
            insights: [
                {
                    id: 4,
                    type: 'info',
                    title: 'Tendencia de Estabilización',
                    description: 'Se proyecta una tendencia a la baja en los defectos de Materia Prima debido a la nueva certificación de proveedores.'
                }
            ]
        };
    }
};
