/**
 * Engineering Tables Simulator
 * Endpoints:
 * - /api/iv_prod_overdue_ops
 * - /api/iv_prod_recent_receipts
 * - /api/iv_prod_inconsistency_matrix
 */
const Random = require('../core/random_engine');
const Generators = require('../core/entity_generators');

module.exports = {
    overdue_ops: function (query) {
        const count = Random.int(2, 8);
        const data = [];
        for (let i = 0; i < count; i++) {
            const order = Generators.generateOrder();
            data.push({
                op_number: order.documentno,
                promised_date: new Date(Date.now() - Random.int(1, 5) * 86400000).toISOString().split('T')[0],
                status: 'Delayed',
                overdue_hours: Random.int(24, 120)
            });
        }
        return data;
    },
    recent_receipts: function (query) {
        const count = Random.int(3, 7);
        const data = [];
        for (let i = 0; i < count; i++) {
            data.push({
                date: new Date(Date.now() - Random.int(0, 2) * 86400000).toISOString().split('T')[0],
                material: Random.pick(['Papel Kraft', 'Tinta Cyan', 'Cartón Corrugado', 'Adhesivo Ind']),
                warehouse: 'Bodega Principal',
                qty: Random.int(50, 500)
            });
        }
        return data;
    },
    inconsistency_matrix: function (query) {
        return {
            columns: ['Ingeniería', 'Producción', 'Calidad'],
            rows: {
                'Especificaciones': [Random.int(0, 2), Random.int(1, 3), Random.int(0, 1)],
                'Materiales': [Random.int(0, 1), Random.int(0, 2), Random.int(0, 1)],
                'Rutas': [Random.int(1, 3), Random.int(0, 1), Random.int(0, 0)]
            }
        };
    }
};
