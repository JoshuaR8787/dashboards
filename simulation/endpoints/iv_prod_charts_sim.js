/**
 * Engineering Charts Simulator
 * Endpoints:
 * - /api/iv_prod_efficiency_trend
 * - /api/iv_prod_rejection_reasons
 * - /api/iv_prod_scrap_by_product
 * - /api/iv_prod_lead_time_trend
 * - /api/iv_prod_op_metrics
 * - /api/iv_prod_cdlr_deviation
 * - /api/iv_prod_resource_load
 * - /api/iv_prod_stock_vs_sales
 */
const Random = require('../core/random_engine');

module.exports = {
    efficiency_trend: function (query) {
        return {
            labels: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun'],
            values: [Random.int(80, 90), Random.int(82, 92), Random.int(85, 95), Random.int(83, 93), Random.int(87, 97), Random.int(88, 98)]
        };
    },
    rejection_reasons: function (query) {
        return {
            labels: ['Color', 'Dimensiones', 'Material', 'Acabado', 'Otro'],
            values: [Random.int(5, 20), Random.int(3, 15), Random.int(2, 10), Random.int(4, 12), Random.int(1, 5)]
        };
    },
    scrap_by_product: function (query) {
        return {
            labels: ['Prod A', 'Prod B', 'Prod C', 'Prod D', 'Prod E'],
            values: [Random.int(10, 50), Random.int(20, 60), Random.int(5, 30), Random.int(15, 45), Random.int(8, 25)]
        };
    },
    lead_time_trend: function (query) {
        return {
            labels: ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4'],
            values: [Random.int(30, 50), Random.int(28, 48), Random.int(32, 52), Random.int(25, 45)]
        };
    },
    op_metrics: function (query) {
        return {
            printing_otif: Random.int(85, 98),
            cutting_otif: Random.int(88, 99),
            finishing_otif: Random.int(82, 95)
        };
    },
    cdlr_deviation: function (query) {
        return {
            labels: ['A Tiempo', 'Retraso Leve', 'Retraso Crítico'],
            values: [Random.int(70, 90), Random.int(5, 20), Random.int(0, 10)]
        };
    },
    resource_load: function (query) {
        return {
            labels: ['Imp 1', 'Imp 2', 'Cort 1', 'Cort 2', 'Acab 1'],
            values: [Random.int(40, 100), Random.int(50, 90), Random.int(60, 95), Random.int(30, 80), Random.int(70, 98)]
        };
    },
    stock_vs_sales: function (query) {
        return {
            labels: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun'],
            stock_values: [Random.int(1000, 2000), Random.int(1200, 2200), Random.int(1100, 2100), Random.int(1300, 2300), Random.int(1400, 2400), Random.int(1250, 2250)],
            sales_values: [Random.int(800, 1800), Random.int(900, 1900), Random.int(1000, 2000), Random.int(1100, 2100), Random.int(1200, 2200), Random.int(1300, 2300)]
        };
    }
};
