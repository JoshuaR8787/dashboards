/** @odoo-module */

import { registry } from "@web/core/registry";

export const dashboardDataService = {
  dependencies: ["rpc"],
  start(env, { rpc }) {
    const timers = {};

    // === ENDPOINT MAPPING: iv_* → dsh_* ===
    // Maps legacy iv_* simulation endpoints to new dsh_* unified endpoints
    const ENDPOINT_MAP = {
      // Production
      "/simulation/api/iv_prod_kpis":
        "/production_dashboard/api/dsh_rp_ordenesproduccion",
      "/simulation/api/iv_prod_op_status":
        "/production_dashboard/api/dsh_op_cumplida",

      // Raw Materials
      "/simulation/api/iv_rmt_kpis":
        "/production_dashboard/api/dsh_control_balance_mp",
      "/simulation/api/iv_rmt_inventory_dist":
        "/production_dashboard/api/dsh_m_inventoryinternal",
      "/simulation/api/iv_rmt_consumption_trend":
        "/production_dashboard/api/dsh_bi_total_reporte_clr",

      // Maintenance
      "/simulation/api/iv_maint_kpis":
        "/production_dashboard/api/dsh_reporteparosop5",
      "/simulation/api/iv_maint_monthly_stats":
        "/production_dashboard/api/dsh_reporteparosop5",
      "/simulation/api/iv_maint_availability_trend":
        "/production_dashboard/api/dsh_reporteparosop5",

      // Purchasing
      "/simulation/api/iv_pur_kpis":
        "/production_dashboard/api/dsh_AnexoVentas",
      "/simulation/api/iv_pur_spend_trend":
        "/production_dashboard/api/dsh_AnexoVentas",
      "/simulation/api/iv_pur_supplier_dist":
        "/production_dashboard/api/dsh_AnexoVentas",

      // Product
      "/simulation/api/iv_pd_kpis":
        "/production_dashboard/api/dsh_rp_ordenesproduccion",
      "/simulation/api/iv_pd_category_dist":
        "/production_dashboard/api/dsh_rp_ordenesproduccion",
      "/simulation/api/iv_pd_launches_trend":
        "/production_dashboard/api/dsh_rp_ordenesproduccion",

      // Planning
      "/simulation/api/iv_plan_kpis":
        "/production_dashboard/api/dsh_reporte_avance_produccion",
      "/simulation/api/iv_plan_weekly_fulfillment":
        "/production_dashboard/api/dsh_reporte_avance_produccion",
      "/simulation/api/iv_plan_area_load":
        "/production_dashboard/api/dsh_recurso_actual_v4",

      // Enlistment
      "/simulation/api/iv_enl_kpis":
        "/production_dashboard/api/dsh_liberacion_mp_v4",
      "/simulation/api/iv_enl_time_trend":
        "/production_dashboard/api/dsh_liberacion_mp_v4",
      "/simulation/api/iv_enl_daily_efficiency":
        "/production_dashboard/api/dsh_liberacion_mp_v4",

      // Design
      "/simulation/api/iv_design_kpis":
        "/production_dashboard/api/dsh_rp_ordenesproduccion",
      "/simulation/api/iv_design_trend":
        "/production_dashboard/api/dsh_rp_ordenesproduccion",
      "/simulation/api/iv_design_categories":
        "/production_dashboard/api/dsh_rp_ordenesproduccion",

      // Management
      "/simulation/api/iv_mg_kpis":
        "/production_dashboard/api/dsh_Balance_Financiero_Margen_Operativo",
      "/simulation/api/iv_mg_delivery_performance":
        "/production_dashboard/api/dsh_bi_conversion_comercial",
      "/simulation/api/iv_mg_production_value":
        "/production_dashboard/api/dsh_truput_op",

      // Continuous Improvement
      "/simulation/api/iv_ci_kpis":
        "/production_dashboard/api/dsh_rp_ordenesproduccion",
      "/simulation/api/iv_ci_nc_list":
        "/production_dashboard/api/dsh_rp_ordenesproduccion",
      "/simulation/api/iv_ci_pareto":
        "/production_dashboard/api/dsh_rp_ordenesproduccion",
      "/simulation/api/iv_ci_reliability_trend":
        "/production_dashboard/api/dsh_reporteparosop5",

      // Engineering
      "/simulation/api/iv_prod_eng_kpis":
        "/production_dashboard/api/dsh_rp_ordenesproduccion",
      "/simulation/api/iv_prod_lead_time_stats":
        "/production_dashboard/api/dsh_reporte_avance_produccion",
      "/simulation/api/iv_prod_conversion_accuracy":
        "/production_dashboard/api/dsh_rp_ordenesproduccion",
      "/simulation/api/iv_prod_efficiency_trend":
        "/production_dashboard/api/dsh_reporte_avance_produccion",
    };

    const isFetching = {};
    const activeRequests = {}; // New: Store active promises by endpoint

    async function fetchData(endpoint) {
      // PROMISE COLLAPSING: If a request is already in flight for this endpoint, reuse its promise
      if (activeRequests[endpoint]) {
        console.log(`[SISMODE] Reusing active request for ${endpoint}`);
        return activeRequests[endpoint];
      }

      if (isFetching[endpoint]) {
        console.warn(`[SISMODE] Request for ${endpoint} already guarded, skipping...`);
        return null;
      }

      console.log(`[SISMODE] Starting new request for: ${endpoint}`);
      isFetching[endpoint] = true;

      activeRequests[endpoint] = (async () => {
        try {
          // === STEP 1: Map endpoint if needed ===
          let targetEndpoint = ENDPOINT_MAP[endpoint] || endpoint;

          // === STEP 2: Route to appropriate handler ===
          if (targetEndpoint.startsWith("/production_dashboard/api")) {
            // NEW: Use unified dsh_* controller (REAL + HYBRID fallback)
            console.log(
              `[SISMODE] Fetching from unified controller: ${targetEndpoint}`
            );
            const result = await rpc(targetEndpoint);
            return result;
          } else if (endpoint.startsWith("/simulation/api")) {
            // UPDATED: Use Odoo RPC proxy FIRST
            console.log(`[SISMODE] Fetching via Odoo proxy: ${endpoint}`);
            try {
              const result = await rpc(endpoint);
              if (result && !result.error) {
                return result;
              }
            } catch (rpcError) {
              console.warn(`[SISMODE] Proxy RPC failed:`, rpcError);
            }

            // FALLBACK: Try direct fetch to simulation server
            try {
              const simEndpoint = endpoint.replace("/simulation/api", "/api");
              const response = await fetch(`http://localhost:3000${simEndpoint}`);
              if (response.ok) {
                return await response.json();
              }
            } catch (fetchError) {
              console.warn(`[SISMODE] Direct fetch failed:`, fetchError);
            }

            return null;
          } else {
            // Default: Odoo RPC
            return await rpc(endpoint);
          }
        } catch (error) {
          console.error(
            `[SISMODE] Failed to fetch data from ${endpoint}:`,
            error
          );
          return null;
        } finally {
          isFetching[endpoint] = false;
          delete activeRequests[endpoint];
        }
      })();

      return activeRequests[endpoint];
    }

    function startPolling(endpoint, intervalMs, callback) {
      // Clear existing timer if any
      if (timers[endpoint]) {
        clearInterval(timers[endpoint]);
      }

      // Initial fetch
      fetchData(endpoint).then((data) => {
        if (data) callback(data);
      });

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

    async function saveConfig(dashboardId, config) {
      return await rpc("/dashboard/save_config", {
        dashboard_id: dashboardId,
        config_json: config,
      });
    }

    async function getConfig(dashboardId) {
      return await rpc("/dashboard/get_config", {
        dashboard_id: dashboardId,
      });
    }

    async function getAlerts(dashboardId = null) {
      return await rpc("/dashboard/get_alerts", {
        dashboard_id: dashboardId,
      });
    }

    /**
     * NEW: Get data via datasource_id (decoupled from dsh_* models)
     *
     * @param {string} datasourceId - Datasource identifier (e.g., 'prod.ordenes_produccion')
     * @param {object} filters - Filter parameters (date_from, date_to, etc.)
     * @returns {Promise<object>} Response {ok, data, metadata} or {ok: false, error_code, message}
     */
    async function getData(datasourceId, filters = {}) {
      try {
        console.log(`[SISMODE] getData: ${datasourceId}`, filters);

        const response = await rpc(
          `/production_dashboard/api/datasource/${datasourceId}`,
          filters
        );

        // Check response format
        if (response && response.ok === false) {
          console.error(
            `[SISMODE] DataSource error: ${response.error_code} - ${response.message}`
          );
          return {
            ok: false,
            error_code: response.error_code,
            message: response.message,
            data: [],
          };
        }

        // Success response
        if (response && response.ok === true) {
          console.log(
            `[SISMODE] ✓ ${datasourceId} → ${response.metadata.record_count} records (${response.metadata.mode})`
          );
          return response;
        }

        // Unexpected response format
        console.warn(
          `[SISMODE] Unexpected response format for ${datasourceId}`,
          response
        );
        return {
          ok: false,
          error_code: "INVALID_RESPONSE",
          message: "Unexpected response format from server",
          data: [],
        };
      } catch (error) {
        console.error(
          `[SISMODE] Failed to fetch datasource ${datasourceId}:`,
          error
        );
        return {
          ok: false,
          error_code: "NETWORK_ERROR",
          message: error.message || "Network error occurred",
          data: [],
        };
      }
    }

    return {
      fetchData,
      getData, // NEW: datasource_id based method
      startPolling,
      stopPolling,
      stopAllPolling,
      saveConfig,
      getConfig,
      getAlerts,
    };
  },
};

registry.category("services").add("dashboard_data", dashboardDataService);
