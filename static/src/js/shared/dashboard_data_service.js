/** @odoo-module */

import { registry } from "@web/core/registry";

export const dashboardDataService = {
    dependencies: ["rpc"],
    start(env, { rpc }) {
        const timers = {};

        async function fetchData(endpoint) {
            try {
                // Try to fetch from local simulation server first
                if (endpoint.startsWith('/simulation/api')) {
                    const simEndpoint = endpoint.replace('/simulation/api', '/api');
                    const response = await fetch(`http://localhost:3000${simEndpoint}`);
                    if (response.ok) {
                        return await response.json();
                    }
                }

                // Fallback to Odoo RPC if not a simulation endpoint or if fetch fails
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

            // Clear existing timer if any
            if (timers[endpoint]) {
                clearInterval(timers[endpoint]);
            }
            const timerId = setInterval(async () => {
                const data = await fetchData(endpoint);
                if (data) callback(data);
            }, intervalMs);

            timers[endpoint] = timerId;
            return endpoint;
        }

        function stopPolling(endpoint) {
            if (timers[endpoint]) {
                clearInterval(timers[endpoint]);
                delete timers[endpoint];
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
