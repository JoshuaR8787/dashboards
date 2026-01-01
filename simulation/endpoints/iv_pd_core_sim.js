/**
 * Product Dashboard Simulator
 * Endpoints:
 * - /api/iv_pd_kpis
 * - /api/iv_pd_category_dist
 * - /api/iv_pd_launches_trend
 * - /api/iv_pd_project_portfolio
 * - /api/iv_pd_cost_target_vs_design
 * - /api/iv_pd_change_log
 */
const Random = require('../core/random_engine');
const TimeEngine = require('../core/time_engine');

module.exports = {
    kpis: function (query) {
        return {
            active_products: Random.int(100, 200),
            launches: Random.int(5, 15),
            in_development: Random.int(10, 20),
            approved: Random.int(2, 8)
        };
    },
    category_dist: function (query) {
        return {
            labels: ['Cajas', 'Etiquetas', 'Empaques', 'Otros'],
            values: [Random.int(30, 50), Random.int(20, 40), Random.int(15, 35), Random.int(5, 15)]
        };
    },
    launches_trend: function (query) {
        return {
            labels: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun'],
            values: [Random.int(5, 10), Random.int(6, 12), Random.int(4, 10), Random.int(8, 15), Random.int(7, 14), Random.int(6, 12)]
        };
    },
    project_portfolio: function (query) {
        const data = [];
        const phases = ['Planificación', 'Diseño', 'Prototipo', 'Validación', 'Lanzamiento'];
        for (let i = 0; i < 10; i++) {
            const start = TimeEngine.generateHistoricalDate(60);
            data.push({
                proyecto_id: i + 1,
                codigo_proyecto: `PRJ-${202500 + i}`,
                nombre_proyecto: `Proyecto Nuevo ${i + 1}`,
                tipo_proyecto: Math.random() > 0.5 ? 'Nuevo Producto' : 'Mejora',
                segmento_cliente: 'Industrial',
                familia_producto: 'Familia 1',
                fecha_inicio_plan: start,
                fecha_fin_plan: TimeEngine.addDays(start, 90),
                fecha_inicio_real: TimeEngine.addDays(start, Math.floor(Math.random() * 5)),
                fecha_fin_real: null,
                dias_atraso_proyecto: Math.floor(Math.random() * 10),
                fase_actual: phases[Math.floor(Math.random() * phases.length)],
                porc_avance: Math.floor(Math.random() * 100),
                estado_proyecto: ['En Tiempo', 'Riesgo', 'Retrasado'][Math.floor(Math.random() * 3)],
                n_op_asociadas: Math.floor(Math.random() * 5),
                n_cambios_diseno: Math.floor(Math.random() * 3),
                lider_proyecto: 'Ing. Desarrollo',
                equipo_resumen: 'Equipo A'
            });
        }
        return data;
    },
    cost_target_vs_design: function (query) {
        const data = [];
        for (let i = 0; i < 10; i++) {
            const target = Math.floor(Math.random() * 50) + 10;
            const design = target * (Math.random() * 0.4 + 0.8);
            data.push({
                producto_id: i + 1,
                producto_codigo: `P00${i}`,
                producto_descripcion: `Producto ${i}`,
                version_diseno: `v${Math.floor(Math.random() * 3) + 1}.0`,
                costo_objetivo_unitario: target,
                costo_diseno_unitario: design,
                costo_estimado_produccion_unitario: design * 1.1,
                delta_costo_abs: design - target,
                delta_costo_pct: ((design - target) / target) * 100,
                es_viable: design <= target * 1.05,
                proyecto_id: i + 1,
                codigo_proyecto: `PRJ-${202500 + i}`
            });
        }
        return data;
    },
    change_log: function (query) {
        const data = [];
        for (let i = 0; i < 10; i++) {
            data.push({
                change_id: i + 1,
                codigo_cambio: `ECN-${500 + i}`,
                producto_id: 1,
                producto_codigo: 'P001',
                op_id: null,
                tipo_cambio: 'Diseño',
                motivo_cambio: 'Mejora Funcional',
                origen: 'Cliente',
                fecha_solicitud: TimeEngine.generateHistoricalDate(10),
                fecha_aprobacion: TimeEngine.generateHistoricalDate(5),
                fecha_implementacion: TimeEngine.generateFutureDate(5),
                dias_ciclo_cambio: 5,
                impacto_costo_estimado: 100,
                impacto_plazo_estimado: 2,
                impacto_calidad: 'Alto',
                estado_cambio: 'Aprobado'
            });
        }
        return data;
    }
};
