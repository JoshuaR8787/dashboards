/** @odoo-module **/

import { Component, useState } from "@odoo/owl";
import { useService } from "@web/core/utils/hooks";

export class AIModal extends Component {
    setup() {
        this.aiService = useService("ai_service");
        this.state = useState({
            step: 1,
            loading: false,
            result: null,
            deepAnalysisAvailable: false,
            config: {
                period: 'last_30_days',
                granularity: 'daily',
                include_anomalies: true,
                useDeepAI: false
            }
        });
        this.JSON = JSON;
    }

    isString(val) {
        return typeof val === 'string';
    }

    isObject(val) {
        return val !== null && typeof val === 'object';
    }

    nextStep() {
        if (this.state.step < 4) {
            this.state.step++;
            if (this.state.step === 3) {
                this.runAnalysis();
            }
        }
    }

    prevStep() {
        if (this.state.step > 1) {
            this.state.step--;
        }
    }

    async runAnalysis(useDeepAI = false) {
        this.state.loading = true;
        this.state.config.useDeepAI = useDeepAI;

        try {
            // Simulate processing time
            await new Promise(resolve => setTimeout(resolve, useDeepAI ? 3000 : 2000));
            const result = await this.aiService.analyzeData(this.props.chartId, this.props.chartData, this.state.config);
            this.state.result = result;

            // Show deep analysis button only if local analysis was used and no error
            this.state.deepAnalysisAvailable = !result.error && !useDeepAI && result.analysisType === 'local';

            this.state.step = 4;
        } catch (error) {
            console.error("Analysis failed:", error);
            this.state.error = "Error al procesar el análisis.";
        } finally {
            this.state.loading = false;
        }
    }

    onClose() {
        if (this.props.onClose) {
            this.props.onClose();
        }
    }
}

AIModal.template = "production_dashboard_module_16.AIModal";
AIModal.props = {
    chartId: { type: String },
    chartData: { type: Object, optional: true },
    onClose: { type: Function, optional: true },
};
