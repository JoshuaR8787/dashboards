/**
 * Raw Materials Dashboard Simulator
 * Endpoints:
 * - /api/iv_rmt_kpis
 * - /api/iv_rmt_inventory_dist
 * - /api/iv_rmt_consumption_trend
 * - /api/iv_rmt_kpi
 */
const Random = require('../core/random_engine');
const TimeEngine = require('../core/time_engine');

module.exports = {
    kpis: function (query) {
        return {
            total_inventory: Random.int(1000, 5000),
            low_stock_count: Random.int(2, 15),
            monthly_consumption: Random.int(300, 800),
            pending_orders: Random.int(1, 8)
        };
    },
    inventory_dist: function (query) {
        return {
            labels: ['Papel', 'Cartón', 'Tintas', 'Adhesivos', 'Otros'],
            values: [Random.int(30, 40), Random.int(20, 30), Random.int(10, 20), Random.int(5, 15), Random.int(5, 10)]
        };
    },
    consumption_trend: function (query) {
        return {
            labels: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun'],
            values: [Random.int(400, 500), Random.int(420, 520), Random.int(450, 550), Random.int(430, 530), Random.int(460, 560), Random.int(440, 540)]
        };
    },
    kpi: function (query) {
        const data = [];
        for (let i = 0; i < 20; i++) {
            const input = Math.floor(Math.random() * 500) + 100;
            const output = input * (Math.random() * 0.1 + 0.85); // 85-95%
            data.push({
                op_id: i + 1,
                op_codigo: `OP-${2000 + i}`,
                maquina_equipo: `Máquina ${Math.floor(Math.random() * 5) + 1}`,
                linea_produccion: `Línea ${Math.floor(Math.random() * 3) + 1}`,
                fecha: TimeEngine.getCurrentDate(),
                mp_codigo: `MP-${100 + i}`,
                mp_descripcion: `Materia Prima ${i}`,
                kg_entrada_mp: input,
                kg_salida_producto: output,
                rendimiento_mp_pct: (output / input) * 100,
                metros_producidos: output * 2,
                unidades_producidas: Math.floor(output * 10),
                velocidad_linea_real: Math.floor(Math.random() * 50) + 100,
                velocidad_linea_nominal: 150,
                cantidad_scrap: input - output,
                scrap_pct: ((input - output) / input) * 100
            });
        }
        return data;
    }
};
