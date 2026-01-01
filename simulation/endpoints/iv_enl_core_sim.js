/**
 * Enlistment Dashboard Simulator
 * Endpoints:
 * - /api/iv_enl_kpis
 * - /api/iv_enl_time_trend
 * - /api/iv_enl_daily_efficiency
 * - /api/iv_enl_tasks
 * - /api/iv_enl_efficiency
 */
const Random = require('../core/random_engine');
const TimeEngine = require('../core/time_engine');

module.exports = {
    kpis: function (query) {
        return {
            enlisted_orders: Random.int(20, 40),
            avg_time_hours: Random.float(1.5, 4.0).toFixed(1),
            efficiency_pct: Random.int(85, 98),
            pending_orders: Random.int(2, 10)
        };
    },
    time_trend: function (query) {
        return {
            labels: ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4'],
            values: [Random.float(2.5, 3.5), Random.float(2.0, 3.0), Random.float(2.2, 3.2), Random.float(1.8, 2.8)]
        };
    },
    daily_efficiency: function (query) {
        return {
            labels: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie'],
            values: [Random.int(85, 95), Random.int(88, 98), Random.int(82, 92), Random.int(90, 99), Random.int(86, 96)]
        };
    },
    tasks: function (query) {
        const data = [];
        const tasks = ['Picking', 'Kitting', 'Etiquetado', 'Embalaje'];
        for (let i = 0; i < 15; i++) {
            const start = TimeEngine.generateFutureDate(1);
            data.push({
                tarea_alistamiento_id: i + 1,
                op_id: i + 1,
                op_codigo: `OP-${2000 + i}`,
                tipo_tarea: tasks[Math.floor(Math.random() * tasks.length)],
                estado_tarea: ['Pendiente', 'En Proceso', 'Completado'][Math.floor(Math.random() * 3)],
                responsable: 'Operador Almacén',
                fecha_inicio_estimada: start,
                fecha_fin_estimada: TimeEngine.addDays(start, 0.5),
                fecha_inicio_real: null,
                fecha_fin_real: null,
                tiempo_real_tarea: 0,
                faltantes_detectados: Math.random() > 0.8,
                observaciones: ''
            });
        }
        return data;
    },
    efficiency: function (query) {
        const data = [];
        for (let i = 0; i < 10; i++) {
            data.push({
                op_id: i + 1,
                op_codigo: `OP-${2000 + i}`,
                tiempo_estandar_alistamiento: 60,
                tiempo_real_alistamiento: Math.floor(Math.random() * 20) + 50,
                eficiencia_alistamiento_pct: Math.floor(Math.random() * 20) + 80,
                faltantes_mp: Math.random() > 0.9,
                errores_alistamiento_en_planta: Math.random() > 0.95,
                retrabajos_generados: false
            });
        }
        return data;
    }
};
