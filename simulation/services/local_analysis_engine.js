/**
 * AI Analysis Engine - Local Processing
 * Analiza datos reales de gráficos sin necesidad de APIs externas
 */

class LocalAnalysisEngine {
    /**
     * Analiza datos de Pareto de Defectos
     */
    static analyzeDefectPareto(data) {
        if (!data || !data.labels || !data.data) return null;

        const topDefect = data.labels[0];
        const topValue = data.data[0];
        const totalDefects = data.data.reduce((a, b) => a + b, 0);
        const topPercent = ((topValue / totalDefects) * 100).toFixed(1);

        const insights = [];

        // Regla 1: Concentración crítica (>40%)
        if (topPercent > 40) {
            insights.push({
                id: 1,
                type: 'anomaly',
                title: 'Concentración Crítica Detectada',
                description: `${topDefect} representa el ${topPercent}% de todos los defectos (${topValue} de ${totalDefects}). Se requiere acción correctiva inmediata en este factor.`
            });
        } else if (topPercent > 30) {
            insights.push({
                id: 1,
                type: 'info',
                title: 'Factor Dominante Identificado',
                description: `${topDefect} es el factor principal con ${topPercent}% de los defectos. Priorizar acciones en esta área.`
            });
        }

        // Regla 2: Cumplimiento de Pareto (80/20)
        const cumulative = data.lineData || [];
        const pareto80Index = cumulative.findIndex(val => val >= 80);

        if (pareto80Index >= 0) {
            const factorsFor80 = pareto80Index + 1;
            insights.push({
                id: 2,
                type: factorsFor80 <= 3 ? 'info' : 'anomaly',
                title: factorsFor80 <= 3 ? 'Cumple Principio de Pareto' : 'Dispersión de Causas',
                description: factorsFor80 <= 3
                    ? `${factorsFor80} factores causan el 80% de los problemas. Enfocarse en estos maximizará el impacto de las mejoras.`
                    : `Se requieren ${factorsFor80} factores para alcanzar el 80%. Las causas están muy dispersas, considerar análisis de causa raíz.`
            });
        }

        // Regla 3: Long tail (muchos factores pequeños)
        const minorFactors = data.data.filter(val => (val / totalDefects) < 0.05).length;
        if (minorFactors > 3) {
            insights.push({
                id: 3,
                type: 'info',
                title: 'Múltiples Factores Menores',
                description: `${minorFactors} factores representan menos del 5% cada uno. Evaluar si ameritan seguimiento individual o agrupación.`
            });
        }

        return {
            summary: `Análisis de ${totalDefects} defectos totales. ${topDefect} es el factor dominante con ${topPercent}%.`,
            insights,
            analysisType: 'local',
            timestamp: new Date().toISOString()
        };
    }

    /**
     * Analiza datos de OEE por línea
     */
    static analyzeOEE(data) {
        if (!data || !data.datasets || !data.datasets[0]) return null;

        const oeeValues = data.datasets[0].data;
        const lines = data.labels;
        const avgOEE = (oeeValues.reduce((a, b) => a + b, 0) / oeeValues.length).toFixed(1);
        const minOEE = Math.min(...oeeValues);
        const maxOEE = Math.max(...oeeValues);
        const minIndex = oeeValues.indexOf(minOEE);
        const maxIndex = oeeValues.indexOf(maxOEE);

        const insights = [];

        // Regla 1: OEE crítico (<75%)
        if (minOEE < 75) {
            insights.push({
                id: 1,
                type: 'anomaly',
                title: 'OEE Crítico Detectado',
                description: `${lines[minIndex]} tiene OEE de ${minOEE}%, por debajo del umbral estándar de 75%. Revisar indicadores de disponibilidad, rendimiento y calidad.`
            });
        } else if (minOEE < 85) {
            insights.push({
                id: 1,
                type: 'info',
                title: 'Oportunidad de Mejora',
                description: `${lines[minIndex]} tiene OEE de ${minOEE}%. Existe potencial de optimización para alcanzar el estándar de clase mundial (>85%).`
            });
        }

        // Regla 2: Desviación estándar alta (inconsistencia)
        const variance = oeeValues.reduce((sum, val) => sum + Math.pow(val - avgOEE, 2), 0) / oeeValues.length;
        const stdDev = Math.sqrt(variance).toFixed(1);

        if (stdDev > 10) {
            insights.push({
                id: 2,
                type: 'anomaly',
                title: 'Alta Variabilidad Entre Líneas',
                description: `Desviación estándar de ${stdDev}% indica inconsistencia significativa. Estandarizar procesos usando las prácticas de ${lines[maxIndex]} (${maxOEE}% OEE).`
            });
        } else if (stdDev > 5) {
            insights.push({
                id: 2,
                type: 'info',
                title: 'Variabilidad Moderada',
                description: `Desviación estándar de ${stdDev}%. Existe margen para homogeneizar el rendimiento entre líneas.`
            });
        }

        // Regla 3: Línea ejemplar (>90%)
        if (maxOEE >= 90) {
            insights.push({
                id: 3,
                type: 'info',
                title: 'Rendimiento Ejemplar',
                description: `${lines[maxIndex]} mantiene un OEE de ${maxOEE}%, clasificación de clase mundial. Documentar y replicar sus mejores prácticas.`
            });
        }

        return {
            summary: `OEE promedio: ${avgOEE}%. Rango: ${minOEE}% (${lines[minIndex]}) - ${maxOEE}% (${lines[maxIndex]}).`,
            insights,
            analysisType: 'local',
            timestamp: new Date().toISOString()
        };
    }

    /**
     * Analiza datos de Carga vs Capacidad
     */
    static analyzeWorkloadCapacity(data) {
        if (!data || !data.datasets || data.datasets.length === 0) return null;

        const labels = data.labels;
        const insights = [];

        // Case 1: Solo tenemos datos de carga (distribución simple)
        if (data.datasets.length === 1) {
            const workload = data.datasets[0].data;
            const avgLoad = (workload.reduce((a, b) => a + b, 0) / workload.length).toFixed(1);
            const maxLoad = Math.max(...workload);
            const minLoad = Math.min(...workload);
            const maxIndex = workload.indexOf(maxLoad);
            const minIndex = workload.indexOf(minLoad);

            // Análisis de distribución de carga
            if (maxLoad > 90) {
                insights.push({
                    id: 1,
                    type: 'anomaly',
                    title: 'Área con Carga Muy Alta',
                    description: `${labels[maxIndex]} presenta una carga del ${maxLoad}%, cerca del límite. Considerar redistribución de tareas.`
                });
            }

            if (minLoad < 65) {
                insights.push({
                    id: 2,
                    type: 'info',
                    title: 'Capacidad Subutilizada',
                    description: `${labels[minIndex]} opera al ${minLoad}%. Existe oportunidad de asignar más tareas a esta área.`
                });
            }

            const variance = workload.reduce((sum, val) => {
                return sum + Math.pow(val - avgLoad, 2);
            }, 0) / workload.length;
            const stdDev = Math.sqrt(variance).toFixed(1);

            if (stdDev > 10) {
                insights.push({
                    id: 3,
                    type: 'anomaly',
                    title: 'Desbalance de Carga',
                    description: `Desviación estándar de ${stdDev}% indica distribución desigual. Evaluar redistribución de tareas entre áreas.`
                });
            }

            return {
                summary: `Carga promedio: ${avgLoad}%. Rango: ${minLoad}% (${labels[minIndex]}) - ${maxLoad}% (${labels[maxIndex]}).`,
                insights,
                analysisType: 'local',
                timestamp: new Date().toISOString()
            };
        }

        // Case 2: Tenemos carga Y capacidad (análisis completo)
        if (data.datasets.length >= 2) {
            const workload = data.datasets[0].data;
            const capacity = data.datasets[1].data;

            const overloadedAreas = [];
            const underutilizedAreas = [];

            // Analizar cada área
            labels.forEach((area, index) => {
                const utilizationPct = ((workload[index] / capacity[index]) * 100).toFixed(1);

                if (utilizationPct > 100) {
                    overloadedAreas.push({ area, pct: utilizationPct });
                } else if (utilizationPct < 60) {
                    underutilizedAreas.push({ area, pct: utilizationPct });
                }
            });

            // Regla 1: Sobrecargas críticas
            if (overloadedAreas.length > 0) {
                const critical = overloadedAreas[0];
                insights.push({
                    id: 1,
                    type: 'anomaly',
                    title: 'Sobrecarga Detectada',
                    description: `${critical.area} opera al ${critical.pct}% de capacidad (${(critical.pct - 100).toFixed(1)}% sobre límite). Riesgo de cuellos de botella y retrasos en producción.`
                });
            }

            // Regla 2: Subutilización
            if (underutilizedAreas.length > 0) {
                const underused = underutilizedAreas[0];
                insights.push({
                    id: 2,
                    type: 'info',
                    title: 'Capacidad Subutilizada',
                    description: `${underused.area} opera solo al ${underused.pct}% de capacidad. Evaluar reasignación temporal de recursos hacia áreas sobrecargadas.`
                });
            }

            // Regla 3: Balance general
            const avgUtilization = labels.reduce((sum, _, i) =>
                sum + (workload[i] / capacity[i]), 0) / labels.length * 100;

            if (avgUtilization > 85 && avgUtilization < 95) {
                insights.push({
                    id: 3,
                    type: 'info',
                    title: 'Utilización Óptima',
                    description: `Utilización promedio de ${avgUtilization.toFixed(1)}% indica un balance saludable entre demanda y capacidad.`
                });
            }

            return {
                summary: `Utilización promedio: ${avgUtilization.toFixed(1)}%. ${overloadedAreas.length} áreas sobrecargadas, ${underutilizedAreas.length} subutilizadas.`,
                insights,
                analysisType: 'local',
                timestamp: new Date().toISOString()
            };
        }

        return null;
    }

    /**
     * Analiza tendencia de confiabilidad
     */
    static analyzeReliabilityTrend(data) {
        if (!data || !data.values || data.values.length < 2) return null;

        const values = data.values;
        const labels = data.labels;
        const insights = [];

        // Calcular tendencia
        const firstHalf = values.slice(0, Math.floor(values.length / 2));
        const secondHalf = values.slice(Math.floor(values.length / 2));
        const avgFirst = firstHalf.reduce((a, b) => a + b, 0) / firstHalf.length;
        const avgSecond = secondHalf.reduce((a, b) => a + b, 0) / secondHalf.length;
        const trend = ((avgSecond - avgFirst) / avgFirst * 100).toFixed(1);

        // Regla 1: Tendencia
        if (trend > 2) {
            insights.push({
                id: 1,
                type: 'info',
                title: 'Tendencia Positiva Detectada',
                description: `La confiabilidad ha mejorado ${trend}% en el periodo. Mantener las acciones de mantenimiento preventivo actuales.`
            });
        } else if (trend < -2) {
            insights.push({
                id: 1,
                type: 'anomaly',
                title: 'Deterioro de Confiabilidad',
                description: `La confiabilidad ha caído ${Math.abs(trend)}% en el periodo. Revisar programa de mantenimiento y estado de equipos críticos.`
            });
        }

        // Regla 2: Variabilidad (detectar picos y valles)
        const volatility = Math.sqrt(values.reduce((sum, val) => {
            const avg = values.reduce((a, b) => a + b, 0) / values.length;
            return sum + Math.pow(val - avg, 2);
        }, 0) / values.length).toFixed(1);

        if (volatility > 5) {
            insights.push({
                id: 2,
                type: 'anomaly',
                title: 'Alta Variabilidad',
                description: `Desviación estándar de ${volatility}% indica inestabilidad. Investigar causas de fluctuaciones en confiabilidad.`
            });
        }

        // Regla 3: Nivel actual
        const current = values[values.length - 1];
        if (current >= 95) {
            insights.push({
                id: 3,
                type: 'info',
                title: 'Confiabilidad Excelente',
                description: `Nivel actual de ${current}% está en rango de clase mundial. Documentar prácticas de mantenimiento.`
            });
        } else if (current < 90) {
            insights.push({
                id: 3,
                type: 'anomaly',
                title: 'Confiabilidad Bajo Estándar',
                description: `Nivel actual de ${current}% está por debajo del objetivo de 90%. Priorizar intervenciones de mantenimiento.`
            });
        }

        return {
            summary: `Confiabilidad actual: ${current}%. Tendencia: ${trend > 0 ? '+' : ''}${trend}% en el periodo.`,
            insights,
            analysisType: 'local',
            timestamp: new Date().toISOString()
        };
    }

    /**
     * Analiza distribución de inventario
     */
    static analyzeInventoryDist(data) {
        if (!data || !data.labels || !data.data) return null;

        const total = data.data.reduce((a, b) => a + b, 0);
        const insights = [];

        // Regla 1: Categoría dominante (>40%)
        const maxValue = Math.max(...data.data);
        const maxIndex = data.data.indexOf(maxValue);
        const maxPercent = ((maxValue / total) * 100).toFixed(1);

        if (maxPercent > 40) {
            insights.push({
                id: 1,
                type: 'info',
                title: 'Concentración de Inventario',
                description: `${data.labels[maxIndex]} representa el ${maxPercent}% del inventario total. Evaluar si esta concentración es óptima según rotación y valor.`
            });
        }

        // Regla 2: Categorías pequeñas (<5%)
        const smallCategories = data.data.filter(val => (val / total) < 0.05).length;
        if (smallCategories > 2) {
            insights.push({
                id: 2,
                type: 'info',
                title: 'Fragmentación de Inventario',
                description: `${smallCategories} categorías representan menos del 5% cada una. Considerar consolidación o revisión de políticas de stock.`
            });
        }

        // Regla 3: Balance
        const variance = data.data.reduce((sum, val) => {
            const avg = total / data.data.length;
            return sum + Math.pow(val - avg, 2);
        }, 0) / data.data.length;
        const stdDev = Math.sqrt(variance);
        const coeffVar = (stdDev / (total / data.data.length) * 100).toFixed(1);

        if (coeffVar < 30) {
            insights.push({
                id: 3,
                type: 'info',
                title: 'Distribución Balanceada',
                description: `Coeficiente de variación de ${coeffVar}% indica una distribución relativamente uniforme del inventario.`
            });
        }

        return {
            summary: `${data.labels.length} categorías. ${data.labels[maxIndex]} es dominante con ${maxPercent}%.`,
            insights,
            analysisType: 'local',
            timestamp: new Date().toISOString()
        };
    }
}

module.exports = LocalAnalysisEngine;
