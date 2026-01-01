/**
 * Planning Dashboard Simulator
 * Endpoints:
 * - /api/iv_plan_kpis
 * - /api/iv_plan_weekly_fulfillment
 * - /api/iv_plan_area_load
 * - /api/iv_plan_capacity_status
 * - /api/iv_plan_critical_deliveries
 * - /api/iv_plan_schedule
 * - /api/iv_plan_load
 */
const Random = require('../core/random_engine');
const Generators = require('../core/entity_generators');
const TimeEngine = require('../core/time_engine');

module.exports = {
    kpis: function (query) {
        return {
            planned_orders: Random.int(30, 60),
            fulfillment_pct: Random.int(80, 98),
            capacity_used_pct: Random.int(60, 95),
            delayed_orders: Random.int(0, 5)
        };
    },
    weekly_fulfillment: function (query) {
        return {
            labels: ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4'],
            on_time_values: [Random.int(80, 90), Random.int(85, 95), Random.int(82, 92), Random.int(88, 98)],
            delayed_values: [Random.int(5, 15), Random.int(2, 10), Random.int(4, 12), Random.int(3, 8)]
        };
    },
    area_load: function (query) {
        return {
            labels: ['Diseño', 'Corte', 'Impresión', 'Ensamble', 'Empaque'],
            values: [Random.int(50, 80), Random.int(60, 90), Random.int(70, 95), Random.int(55, 85), Random.int(40, 70)]
        };
    },
    capacity_status: function (query) {
        const used = Random.int(60, 90);
        return {
            used_pct: used,
            available_pct: 100 - used
        };
    },
    critical_deliveries: function (query) {
        const count = Random.int(2, 5);
        const data = [];
        for (let i = 0; i < count; i++) {
            const order = Generators.generateOrder();
            data.push({
                op: order.documentno,
                client: order.client,
                date: new Date(Date.now() + Random.int(0, 3) * 86400000).toISOString().split('T')[0],
                urgency: Random.pick(['Alta', 'Media', 'Critica'])
            });
        }
        return data;
    },
    schedule: function (query) {
        const data = [];
        for (let i = 0; i < 20; i++) {
            const start = TimeEngine.generateFutureDate(2);
            data.push({
                programacion_id: i + 1,
                op_id: i + 1,
                op_codigo: `OP-${2000 + i}`,
                linea_produccion: `Línea ${Math.floor(Math.random() * 3) + 1}`,
                maquina_equipo: `Máquina ${Math.floor(Math.random() * 5) + 1}`,
                turno: ['Mañana', 'Tarde'][Math.floor(Math.random() * 2)],
                fecha_programada_ini: start,
                fecha_programada_fin: TimeEngine.addDays(start, 1),
                fecha_real_ini: null,
                fecha_real_fin: null,
                n_reprogramaciones: Math.floor(Math.random() * 2),
                horas_planificadas: 8,
                horas_cargadas_post_reprogramacion: 8,
                cumplimiento_plan_flag: true,
                motivo_reprogramacion: null
            });
        }
        return data;
    },
    load: function (query) {
        const data = [];
        for (let i = 0; i < 7; i++) {
            const avail = 24;
            const planned = Math.floor(Math.random() * 20) + 10;
            data.push({
                fecha: TimeEngine.generateFutureDate(i),
                semana: 1,
                linea_produccion: 'Línea 1',
                maquina_equipo: 'Máquina 1',
                horas_disponibles: avail,
                horas_planificadas: planned,
                horas_sobre_carga: Math.max(0, planned - avail),
                utilizacion_pct: Math.min(100, (planned / avail) * 100)
            });
        }
        return data;
    }
};
