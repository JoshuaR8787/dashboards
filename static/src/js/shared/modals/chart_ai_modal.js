/** @odoo-module */

import { Component, useState } from "@odoo/owl";
import { generateAIInsights } from "../dashboard_utils";

export class ChartAIModal extends Component {
    setup() {
        this.state = useState({
            currentStep: 1,
            isProcessing: false,
            insights: null,
            config: {
                analysisMode: 'forecast',
                confidenceInterval: 0.95,
                seasonality: 'auto',
                growth: 'linear',
                changepoints: 25,
                holidays: true,
            },
        });
    }

    nextStep() {
        if (this.state.currentStep < 4) {
            this.state.currentStep++;
        }
    }

    prevStep() {
        if (this.state.currentStep > 1) {
            this.state.currentStep--;
        }
    }

    async onRunAnalysis() {
        console.log("Running AI Analysis with config:", this.state.config);

        // Simulate AI Processing
        this.state.isProcessing = true;

        try {
            const chartContext = this.props.chartId || "Gráfico Seleccionado";
            this.state.insights = await generateAIInsights(chartContext);
            this.nextStep();
        } catch (error) {
            console.error("AI Analysis failed:", error);
            this.state.insights = "Error al generar insights. Por favor intente nuevamente.";
        } finally {
            this.state.isProcessing = false;
        }
    }
}

ChartAIModal.template = "production_dashboard_module_16.ChartAIModal";
ChartAIModal.props = {
    chartId: { type: String, optional: true },
    onClose: { type: Function },
};
