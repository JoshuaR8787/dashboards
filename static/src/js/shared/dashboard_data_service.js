/** @odoo-module */

import { registry } from "@web/core/registry";

export const dashboardDataService = {
    dependencies: ["rpc"],
    start(env, { rpc }) {
        const timers = {};

        async function fetchData(endpoint) {
            try {
                const result = await rpc(endpoint);
                return result;
            } catch (error) {
                console.error(`Failed to fetch data from ${endpoint}:`, error);
                return null;
            }
        }

        function startPolling(endpoint, intervalMs, callback) {
            // Initial fetch
            fetchData(endpoint).then(data => {
                if (data) callback(data);
            });

            const timerId = setInterval(async () => {
                const data = await fetchData(endpoint);
                if (data) callback(data);
            }, intervalMs);

            timers[endpoint] = timerId;
            return endpoint;
        }

        function stopPolling(timerId) {
            if (timers[timerId]) {
                clearInterval(timers[timerId]);
                delete timers[timerId];
            }
        }

        function stopAllPolling() {
            Object.values(timers).forEach(clearInterval);
            for (const key in timers) delete timers[key];
        }

        return {
            fetchData,
            startPolling,
            stopPolling,
            stopAllPolling
        };
    }
};

registry.category("services").add("dashboard_data", dashboardDataService);
