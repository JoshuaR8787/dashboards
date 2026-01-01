/**
 * Management Performance Simulator
 * Endpoints: 
 * - /api/iv_mg_delivery_performance
 * - /api/iv_mg_planned_load
 * - /api/iv_mg_production_value
 * - /api/iv_mg_maintenance_status
 * - /api/iv_mg_improvement_projects
 */
const Random = require('../core/random_engine');

module.exports = {
    delivery_performance: function (query) {
        return {
            on_time_pct: Random.int(80, 98),
            fulfillment_pct: Random.int(85, 99),
            efficiency_pct: Random.int(75, 95),
            trend_data: {
                labels: ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4'],
                values: [Random.int(80, 90), Random.int(85, 95), Random.int(82, 92), Random.int(88, 98)]
            }
        };
    },
    planned_load: function (query) {
        return {
            design_load: Random.int(40, 80),
            cutting_load: Random.int(50, 90),
            printing_load: Random.int(60, 95),
            assembly_load: Random.int(45, 85),
            packing_load: Random.int(55, 90)
        };
    },
    production_value: function (query) {
        return {
            daily_value: Random.int(10000, 50000),
            best_value: 55000,
            worst_value: 8000,
            trend_data: {
                labels: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie'],
                values: [Random.int(10000, 40000), Random.int(12000, 42000), Random.int(15000, 45000), Random.int(14000, 43000), Random.int(16000, 48000)]
            }
        };
    },
    maintenance_status: function (query) {
        return {
            preventive_count: Random.int(5, 15),
            corrective_count: Random.int(0, 5)
        };
    },
    improvement_projects: function (query) {
        return {
            completed_count: Random.int(2, 8),
            pending_count: Random.int(5, 12)
        };
    }
};
