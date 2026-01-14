/** @odoo-module **/

import { registry } from "@web/core/registry";

export const aiService = {
    dependencies: ["dashboard_data"],
    start(env, { dashboard_data }) {
        async function analyzeData(chartId, chartData, config) {
            console.log("[AI Service] Analyzing chart:", chartId, "with data:", chartData);
            try {
                // Pass the specific chartId to the simulator
                const id = chartId || 'unknown';
                const params = new URLSearchParams({
                    chart: id
                });

                // Add chart data if available
                if (chartData) {
                    params.append('data', JSON.stringify(chartData));
                }

                // Add deep analysis flag if requested
                if (config && config.useDeepAI) {
                    params.append('deepAnalysis', 'true');
                }

                const url = `/simulation/api/ai_analyze?${params}`;
                console.log("[AI Service] Fetching from:", url);
                return await dashboard_data.fetchData(url);
            } catch (error) {
                console.error("AI Analysis failed:", error);
                throw error;
            }
        }

        async function getPredictions(data) {
            try {
                return await dashboard_data.fetchData('/simulation/api/ai_predict');
            } catch (error) {
                console.error("AI Prediction failed:", error);
                throw error;
            }
        }

        return {
            analyzeData,
            getPredictions
        };
    }
};

registry.category("services").add("ai_service", aiService);
