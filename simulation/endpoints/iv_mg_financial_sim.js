/**
 * Management Financial Simulator
 * Endpoints:
 * - /api/iv_mg_release_delays
 * - /api/iv_mg_rope_violations
 * - /api/iv_mg_late_orders
 * - /api/iv_mg_material_variance
 */
const Random = require('../core/random_engine');

module.exports = {
    release_delays: function (query) {
        return {
            impact_usd: Random.int(1000, 5000),
            days_mto: Random.float(1, 5).toFixed(1),
            trend_data: {
                labels: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun'],
                values: [Random.int(1000, 3000), Random.int(1500, 3500), Random.int(1200, 3200), Random.int(1800, 3800), Random.int(1400, 3400), Random.int(2000, 4000)]
            }
        };
    },
    rope_violations: function (query) {
        return {
            impact_usd: Random.int(500, 2000),
            response_days: Random.float(0.5, 2).toFixed(1),
            trend_data: {
                labels: ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4'],
                values: [Random.int(1, 5), Random.int(0, 3), Random.int(2, 6), Random.int(1, 4)]
            }
        };
    },
    late_orders: function (query) {
        return {
            impact_usd: Random.int(2000, 8000),
            avg_delay_days: Random.float(1, 4).toFixed(1),
            trend_data: {
                labels: ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4'],
                values: [Random.int(2, 8), Random.int(3, 9), Random.int(1, 6), Random.int(4, 10)]
            }
        };
    },
    material_variance: function (query) {
        return {
            variance_usd: Random.int(-500, 1500), // Negative means savings
            units: Random.int(100, 500),
            trend_data: {
                labels: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun'],
                values: [Random.int(-200, 800), Random.int(-100, 900), Random.int(0, 1000), Random.int(-300, 700), Random.int(100, 1100), Random.int(-400, 600)]
            }
        };
    }
};
