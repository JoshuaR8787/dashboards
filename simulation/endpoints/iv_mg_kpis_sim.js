/**
 * Management KPIs Simulator
 * Endpoint: /api/iv_mg_kpis
 */
const Random = require('../core/random_engine');

module.exports = function (query) {
    // Generate realistic KPI data
    // Trends are usually small percentage changes

    return {
        ordersApproved: Random.int(10, 50),
        newDesigns: Random.int(5, 20),
        criticalReplenishment: Random.int(2, 10),
        ordersToRelease: Random.int(1, 8),
        ropeViolations: Random.int(0, 5),
        ordersToExpedite: Random.int(0, 3),
        activeProjects: Random.int(5, 15),
        backlogOrders: Random.int(0, 4)
    };
};
