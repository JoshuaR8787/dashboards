/**
 * Maintenance Dashboard Simulator
 * Endpoints:
 * - /api/iv_maint_kpis
 * - /api/iv_maint_monthly_stats
 * - /api/iv_maint_availability_trend
 * - /api/iv_maint_workorders
 * - /api/iv_maint_kpi
 * - /api/iv_maint_spare_parts
 */
const Random = require('../core/random_engine');
const TimeEngine = require('../core/time_engine');

module.exports = {
    kpis: function (query) {
        return {
            preventive_count: Random.int(10, 20),
            corrective_count: Random.int(0, 5),
            availability_pct: Random.float(95, 99.9).toFixed(1),
            open_orders: Random.int(1, 5)
        };
    },
    monthly_stats: function (query) {
        return {
            labels: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun'],
            preventive_values: [Random.int(10, 15), Random.int(12, 18), Random.int(11, 16), Random.int(13, 19), Random.int(12, 17), Random.int(14, 20)],
            corrective_values: [Random.int(1, 4), Random.int(0, 3), Random.int(2, 5), Random.int(1, 3), Random.int(0, 2), Random.int(1, 4)]
        };
    },
    availability_trend: function (query) {
        return {
            labels: ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4'],
            values: [Random.float(98, 99.9), Random.float(97, 99.5), Random.float(98.5, 99.9), Random.float(99, 100)]
        };
    },
    workorders: function (query) {
        const data = [];
        for (let i = 0; i < 15; i++) {
            const start = TimeEngine.generateHistoricalDate(30);
            data.push({
                ot_id: i + 1,
                codigo_ot: `OT-${1000 + i}`,
                maquina_equipo: `Máquina ${Math.floor(Math.random() * 5) + 1}`,
                tipo_mantenimiento: Math.random() > 0.7 ? 'Correctivo' : 'Preventivo',
                criticidad: ['Alta', 'Media', 'Baja'][Math.floor(Math.random() * 3)],
                fecha_apertura: start,
                fecha_plan_ejecucion: TimeEngine.addDays(start, 2),
                fecha_cierre: Math.random() > 0.3 ? TimeEngine.addDays(start, 3) : null,
                estado_ot: ['Abierta', 'En Proceso', 'Cerrada'][Math.floor(Math.random() * 3)],
                tiempo_trabajo_horas: Math.floor(Math.random() * 5) + 1,
                tiempo_paro_asociado_horas: Math.floor(Math.random() * 2),
                responsable: 'Técnico Mantenimiento'
            });
        }
        return data;
    },
    kpi: function (query) {
        const data = [];
        for (let i = 0; i < 5; i++) {
            data.push({
                maquina_equipo: `Máquina ${i + 1}`,
                linea_produccion: 'Línea 1',
                mes: 'Diciembre',
                anio: 2025,
                mtbf_horas: Math.floor(Math.random() * 500) + 100,
                mttr_horas: Math.floor(Math.random() * 5) + 1,
                n_fallas: Math.floor(Math.random() * 3),
                n_ot_preventivas: Math.floor(Math.random() * 5) + 1,
                n_ot_correctivas: Math.floor(Math.random() * 2)
            });
        }
        return data;
    },
    spare_parts: function (query) {
        const data = [];
        for (let i = 0; i < 10; i++) {
            data.push({
                maquina_equipo: `Máquina ${Math.floor(Math.random() * 5) + 1}`,
                repuesto_codigo: `REP-${100 + i}`,
                repuesto_descripcion: `Repuesto ${i}`,
                mes: 'Diciembre',
                anio: 2025,
                cantidad_consumida: Math.floor(Math.random() * 5) + 1,
                costo_unitario: 50,
                costo_total: 0
            });
            data[i].costo_total = data[i].cantidad_consumida * data[i].costo_unitario;
        }
        return data;
    }
};
