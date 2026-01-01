/**
 * Correlators
 * Logic to enforce relationships between different simulation parameters.
 * e.g., High Scrap -> Low Efficiency
 */

class Correlators {

    /**
     * Adjusts efficiency based on scrap rate.
     * @param {number} baseEfficiency - The raw efficiency value (0-100).
     * @param {number} scrapRate - The current scrap rate (0-100).
     * @returns {number} Adjusted efficiency.
     */
    applyScrapImpact(baseEfficiency, scrapRate) {
        // Higher scrap reduces efficiency
        // e.g., 5% scrap reduces efficiency by factor of 1.05
        return Math.max(0, baseEfficiency - (scrapRate * 1.5));
    }

    /**
     * Adjusts delivery performance based on machine downtime.
     * @param {number} baseOTIF - On Time In Full %.
     * @param {boolean} isMachineDown - Is a critical machine down?
     */
    applyDowntimeImpact(baseOTIF, isMachineDown) {
        if (isMachineDown) {
            return baseOTIF * 0.9; // 10% hit to OTIF
        }
        return baseOTIF;
    }

    /**
     * Correlates inventory levels with supplier performance.
     * @param {number} supplierScore - 0-100
     */
    predictInventoryRisk(supplierScore) {
        if (supplierScore < 70) return 'High';
        if (supplierScore < 90) return 'Medium';
        return 'Low';
    }
}

module.exports = new Correlators();
