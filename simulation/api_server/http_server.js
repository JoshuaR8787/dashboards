/**
 * HTTP Server
 * Entry point for the Simulation Subsystem.
 */
const http = require('http');
const Router = require('./router');
const TimeEngine = require('../core/time_engine');

// Import Simulators
const mgKpisSim = require('../endpoints/iv_mg_kpis_sim');
const mgPerfSim = require('../endpoints/iv_mg_performance_sim');
const mgFinSim = require('../endpoints/iv_mg_financial_sim');
const prodKpisSim = require('../endpoints/iv_prod_kpis_sim');
const prodChartsSim = require('../endpoints/iv_prod_charts_sim');
const prodTablesSim = require('../endpoints/iv_prod_tables_sim');
const prodCoreSim = require('../endpoints/iv_prod_core_sim');
const salesSim = require('../endpoints/iv_sales_core_sim');

const PORT = 3000;

// Initialize Time Engine
TimeEngine.start(60); // 1 minute = 1 hour (60x speed)

// Register Routes
Router.add('GET', '/', () => ({ status: 'running', message: 'Simulation Server is Active', time: TimeEngine.getCurrentTime(), uptime: process.uptime() }));
Router.add('GET', '/status', () => ({ status: 'running', time: TimeEngine.getCurrentTime(), uptime: process.uptime() }));

// Management
Router.add('GET', '/api/iv_mg_kpis', mgKpisSim);
Router.add('GET', '/api/iv_mg_delivery_performance', mgPerfSim.delivery_performance);
Router.add('GET', '/api/iv_mg_planned_load', mgPerfSim.planned_load);
Router.add('GET', '/api/iv_mg_production_value', mgPerfSim.production_value);
Router.add('GET', '/api/iv_mg_maintenance_status', mgPerfSim.maintenance_status);
Router.add('GET', '/api/iv_mg_improvement_projects', mgPerfSim.improvement_projects);
Router.add('GET', '/api/iv_mg_release_delays', mgFinSim.release_delays);
Router.add('GET', '/api/iv_mg_rope_violations', mgFinSim.rope_violations);
Router.add('GET', '/api/iv_mg_late_orders', mgFinSim.late_orders);
Router.add('GET', '/api/iv_mg_material_variance', mgFinSim.material_variance);

// Engineering / Production
Router.add('GET', '/api/iv_prod_eng_kpis', prodKpisSim.eng_kpis);
Router.add('GET', '/api/iv_prod_lead_time_stats', prodKpisSim.lead_time_stats);
Router.add('GET', '/api/iv_prod_conversion_accuracy', prodKpisSim.conversion_accuracy);
Router.add('GET', '/api/iv_prod_efficiency_trend', prodChartsSim.efficiency_trend);
Router.add('GET', '/api/iv_prod_rejection_reasons', prodChartsSim.rejection_reasons);
Router.add('GET', '/api/iv_prod_scrap_by_product', prodChartsSim.scrap_by_product);
Router.add('GET', '/api/iv_prod_lead_time_trend', prodChartsSim.lead_time_trend);
Router.add('GET', '/api/iv_prod_op_metrics', prodChartsSim.op_metrics);
Router.add('GET', '/api/iv_prod_cdlr_deviation', prodChartsSim.cdlr_deviation);
Router.add('GET', '/api/iv_prod_resource_load', prodChartsSim.resource_load);
Router.add('GET', '/api/iv_prod_stock_vs_sales', prodChartsSim.stock_vs_sales);
Router.add('GET', '/api/iv_prod_overdue_ops', prodTablesSim.overdue_ops);
Router.add('GET', '/api/iv_prod_recent_receipts', prodTablesSim.recent_receipts);
Router.add('GET', '/api/iv_prod_inconsistency_matrix', prodTablesSim.inconsistency_matrix);

// Production Core (New)
Router.add('GET', '/api/iv_prod_op_status', prodCoreSim.op_status);
Router.add('GET', '/api/iv_prod_times_by_op', prodCoreSim.times_by_op);
Router.add('GET', '/api/iv_prod_daily_kpi', prodCoreSim.daily_kpi);
Router.add('GET', '/api/iv_prod_scrap_detail', prodCoreSim.scrap_detail);
Router.add('GET', '/api/iv_prod_cost_by_op', prodCoreSim.cost_by_op);
Router.add('GET', '/api/iv_prod_wip_queues', prodCoreSim.wip_queues);

// Design
const designSim = require('../endpoints/iv_design_core_sim');
Router.add('GET', '/api/iv_design_kpis', designSim.kpis);
Router.add('GET', '/api/iv_design_trend', designSim.trend);
Router.add('GET', '/api/iv_design_categories', designSim.categories);
Router.add('GET', '/api/iv_design_approval_time', designSim.approval_time);
Router.add('GET', '/api/iv_design_recent', designSim.recent);
Router.add('GET', '/api/iv_design_workload', designSim.workload);
Router.add('GET', '/api/iv_design_quality', designSim.quality);

// Planning
const planSim = require('../endpoints/iv_plan_core_sim');
Router.add('GET', '/api/iv_plan_kpis', planSim.kpis);
Router.add('GET', '/api/iv_plan_weekly_fulfillment', planSim.weekly_fulfillment);
Router.add('GET', '/api/iv_plan_area_load', planSim.area_load);
Router.add('GET', '/api/iv_plan_capacity_status', planSim.capacity_status);
Router.add('GET', '/api/iv_plan_critical_deliveries', planSim.critical_deliveries);
Router.add('GET', '/api/iv_plan_schedule', planSim.schedule);
Router.add('GET', '/api/iv_plan_load', planSim.load);

// Enlistment
const enlSim = require('../endpoints/iv_enl_core_sim');
Router.add('GET', '/api/iv_enl_kpis', enlSim.kpis);
Router.add('GET', '/api/iv_enl_time_trend', enlSim.time_trend);
Router.add('GET', '/api/iv_enl_daily_efficiency', enlSim.daily_efficiency);
Router.add('GET', '/api/iv_enl_tasks', enlSim.tasks);
Router.add('GET', '/api/iv_enl_efficiency', enlSim.efficiency);

// Raw Materials
const rmtSim = require('../endpoints/iv_rmt_core_sim');
Router.add('GET', '/api/iv_rmt_kpis', rmtSim.kpis);
Router.add('GET', '/api/iv_rmt_inventory_dist', rmtSim.inventory_dist);
Router.add('GET', '/api/iv_rmt_consumption_trend', rmtSim.consumption_trend);
Router.add('GET', '/api/iv_rmt_kpi', rmtSim.kpi);

// Maintenance
const maintSim = require('../endpoints/iv_maint_core_sim');
Router.add('GET', '/api/iv_maint_kpis', maintSim.kpis);
Router.add('GET', '/api/iv_maint_monthly_stats', maintSim.monthly_stats);
Router.add('GET', '/api/iv_maint_availability_trend', maintSim.availability_trend);
Router.add('GET', '/api/iv_maint_workorders', maintSim.workorders);
Router.add('GET', '/api/iv_maint_kpi', maintSim.kpi);
Router.add('GET', '/api/iv_maint_spare_parts', maintSim.spare_parts);

// Continuous Improvement
const ciSim = require('../endpoints/iv_ci_core_sim');
Router.add('GET', '/api/iv_ci_kpis', ciSim.kpis);
Router.add('GET', '/api/iv_ci_project_status', ciSim.project_status);
Router.add('GET', '/api/iv_ci_reliability_trend', ciSim.reliability_trend);
Router.add('GET', '/api/iv_ci_nc_list', ciSim.nc_list);
Router.add('GET', '/api/iv_ci_oee_daily', ciSim.oee_daily);
Router.add('GET', '/api/iv_ci_downtime_events', ciSim.downtime_events);
Router.add('GET', '/api/iv_ci_actions', ciSim.actions);
Router.add('GET', '/api/iv_ci_suggestions', ciSim.suggestions);
Router.add('GET', '/api/iv_ci_kaizen_projects', ciSim.kaizen_projects);
Router.add('GET', '/api/iv_ci_pareto', ciSim.pareto_defects);

// Product Development
const pdSim = require('../endpoints/iv_pd_core_sim');
Router.add('GET', '/api/iv_pd_kpis', pdSim.kpis);
Router.add('GET', '/api/iv_pd_category_dist', pdSim.category_dist);
Router.add('GET', '/api/iv_pd_launches_trend', pdSim.launches_trend);
Router.add('GET', '/api/iv_pd_project_portfolio', pdSim.project_portfolio);
Router.add('GET', '/api/iv_pd_cost_target_vs_design', pdSim.cost_target_vs_design);
Router.add('GET', '/api/iv_pd_change_log', pdSim.change_log);

// Purchasing
const purSim = require('../endpoints/iv_pur_core_sim');
Router.add('GET', '/api/iv_pur_kpis', purSim.kpis);
Router.add('GET', '/api/iv_pur_spend_trend', purSim.spend_trend);
Router.add('GET', '/api/iv_pur_supplier_dist', purSim.supplier_dist);
Router.add('GET', '/api/iv_pur_pos', purSim.pos);
Router.add('GET', '/api/iv_pur_supplier_score', purSim.supplier_score);
Router.add('GET', '/api/iv_pur_inventory_mp', purSim.inventory_mp);
Router.add('GET', '/api/iv_pur_material_prices', purSim.material_prices);

// Sales
Router.add('GET', '/api/iv_sales_otif', salesSim.otif);

// AI Services
Router.add('GET', '/api/ai_analyze', ciSim.ai_analyze);
Router.add('GET', '/api/ai_predict', ciSim.ai_predict);

// Create Server
const server = http.createServer((req, res) => {
    Router.handle(req, res);
});

server.listen(PORT, () => {
    console.log(`[Simulation Server] Listening on port ${PORT}`);
    console.log(`[Simulation Server] Time Engine running at ${TimeEngine.acceleration}x speed`);
});
