# Endpoint Usage Map

This document maps each dashboard component (KPI, Chart, Table) to the corresponding `iv_*` simulation endpoint.

## 1. Management Dashboard (`iv_mg_*`)
| Component | Type | Endpoint | Fields Required |
| :--- | :--- | :--- | :--- |
| KPIs (8 items) | KPI | `/api/iv_mg_kpis` | `orders_approved`, `new_designs`, `replenishment`, `orders_to_release`, `violations`, `orders_to_expedite`, `active_projects`, `late_orders` |
| Retrasos en Liberación | Line | `/api/iv_mg_release_delays` | `impact_usd`, `days_mto`, `trend_data` |
| Violación de Cuerda | Line | `/api/iv_mg_rope_violations` | `impact_usd`, `response_days`, `trend_data` |
| Órdenes Atrasadas | Line | `/api/iv_mg_late_orders` | `impact_usd`, `avg_delay_days`, `trend_data` |
| Rendimiento de Entrega | Line | `/api/iv_mg_delivery_performance` | `on_time_pct`, `fulfillment_pct`, `efficiency_pct`, `trend_data` |
| Carga Planeada | Bar | `/api/iv_mg_planned_load` | `design_load`, `cutting_load`, `printing_load`, `assembly_load`, `packing_load` |
| Variación Consumo MP | Line | `/api/iv_mg_material_variance` | `variance_usd`, `units`, `trend_data` |
| Mantenimiento | Doughnut | `/api/iv_mg_maintenance_status` | `preventive_count`, `corrective_count` |
| Proyectos de Mejora | Doughnut | `/api/iv_mg_improvement_projects` | `completed_count`, `pending_count` |
| Valor Producción | Line | `/api/iv_mg_production_value` | `daily_value`, `best_value`, `worst_value`, `trend_data` |

## 2. Engineering Dashboard (`iv_prod_*`)
| Component | Type | Endpoint | Fields Required |
| :--- | :--- | :--- | :--- |
| KPIs (SLA, Pruebas, Base) | KPI | `/api/iv_prod_eng_kpis` | `sla_compliance`, `tests_on_time`, `commercial_base_coverage`, `sla_alert_pct` |
| Lead Time Stats | KPI | `/api/iv_prod_lead_time_stats` | `avg_hours`, `p90_hours` |
| Precisión Conversión | Gauge | `/api/iv_prod_conversion_accuracy` | `accuracy_pct` |
| Tendencia Eficiencia | Line | `/api/iv_prod_efficiency_trend` | `labels` (dates), `values` (efficiency %) |
| Causas de Rechazo | Bar | `/api/iv_prod_rejection_reasons` | `labels` (reasons), `values` (count) |
| Scrap por Producto | Bar | `/api/iv_prod_scrap_by_product` | `labels` (products), `values` (scrap_qty) |
| Tendencia Lead Time | Line | `/api/iv_prod_lead_time_trend` | `labels` (dates), `values` (hours) |
| Métricas Operativas | Bar (x3) | `/api/iv_prod_op_metrics` | `printing_otif`, `cutting_otif`, `finishing_otif` |
| Desviación CdLR | Pie | `/api/iv_prod_cdlr_deviation` | `labels` (categories), `values` (count) |
| Carga por Recurso | Bar | `/api/iv_prod_resource_load` | `labels` (resources), `values` (hours) |
| Stock vs Ventas | Stacked | `/api/iv_prod_stock_vs_sales` | `labels` (periods), `stock_values`, `sales_values` |
| Órdenes Vencidas | Table | `/api/iv_prod_overdue_ops` | `op_number`, `promised_date`, `status`, `overdue_hours` |
| Últimos Ingresos MP | Table | `/api/iv_prod_recent_receipts` | `date`, `material`, `warehouse`, `qty` |
| Matriz Inconsistencias | Matrix | `/api/iv_prod_inconsistency_matrix` | `columns`, `rows` (category -> values) |

## 3. Design Dashboard (`iv_design_*`)
| Component | Type | Endpoint | Fields Required |
| :--- | :--- | :--- | :--- |
| KPIs (Nuevos, Aprob, Muestras) | KPI | `/api/iv_design_kpis` | `new_designs`, `pending_approvals`, `active_samples`, `quality_reviews`, `avg_approval_days` |
| Tendencia Diseños | Line | `/api/iv_design_trend` | `labels` (months), `values` (count) |
| Distribución Categoría | Doughnut | `/api/iv_design_categories` | `labels` (categories), `values` (count) |
| Tiempo Aprobación | Bar | `/api/iv_design_approval_time` | `labels` (weeks), `values` (days) |
| Diseños Recientes | Table | `/api/iv_design_recent` | `code`, `client`, `status`, `date` |

## 4. Planning Dashboard (`iv_plan_*`)
| Component | Type | Endpoint | Fields Required |
| :--- | :--- | :--- | :--- |
| KPIs (Planif, Cumpl, Capacidad) | KPI | `/api/iv_plan_kpis` | `planned_orders`, `fulfillment_pct`, `capacity_used_pct`, `delayed_orders` |
| Cumplimiento Semanal | Stacked | `/api/iv_plan_weekly_fulfillment` | `labels` (weeks), `on_time_values`, `delayed_values` |
| Carga por Área | Bar | `/api/iv_plan_area_load` | `labels` (areas), `values` (load %) |
| Capacidad | Doughnut | `/api/iv_plan_capacity_status` | `used_pct`, `available_pct` |
| Entregas Críticas | Table | `/api/iv_plan_critical_deliveries` | `op`, `client`, `date`, `urgency` |

## 5. Enlistment Dashboard (`iv_enl_*`)
| Component | Type | Endpoint | Fields Required |
| :--- | :--- | :--- | :--- |
| KPIs (Alistadas, Tiempo, Efic) | KPI | `/api/iv_enl_kpis` | `enlisted_orders`, `avg_time_hours`, `efficiency_pct`, `pending_orders` |
| Tiempo Alistamiento | Line | `/api/iv_enl_time_trend` | `labels` (weeks), `values` (hours) |
| Eficiencia Diaria | Bar | `/api/iv_enl_daily_efficiency` | `labels` (days), `values` (efficiency %) |

## 6. Raw Materials Dashboard (`iv_rmt_*`)
| Component | Type | Endpoint | Fields Required |
| :--- | :--- | :--- | :--- |
| KPIs (Inv, Bajo Stock, Consumo) | KPI | `/api/iv_rmt_kpis` | `total_inventory`, `low_stock_count`, `monthly_consumption`, `pending_orders` |
| Distribución Inventario | Doughnut | `/api/iv_rmt_inventory_dist` | `labels` (categories), `values` (count) |
| Consumo Mensual | Line | `/api/iv_rmt_consumption_trend` | `labels` (months), `values` (units) |

## 7. Maintenance Dashboard (`iv_maint_*`)
| Component | Type | Endpoint | Fields Required |
| :--- | :--- | :--- | :--- |
| KPIs (Prev, Corr, Disp) | KPI | `/api/iv_maint_kpis` | `preventive_count`, `corrective_count`, `availability_pct`, `open_orders` |
| Mantenimientos Mes | Bar | `/api/iv_maint_monthly_stats` | `labels` (months), `preventive_values`, `corrective_values` |
| Disponibilidad Equipos | Line | `/api/iv_maint_availability_trend` | `labels` (weeks), `values` (availability %) |

## 8. Continuous Improvement (`iv_ci_*`)
| Component | Type | Endpoint | Fields Required |
| :--- | :--- | :--- | :--- |
| KPIs (Proyectos) | KPI | `/api/iv_ci_kpis` | `active_projects`, `on_time_pct`, `savings_est`, `closed_actions_pct` |
| Proyectos Estado | Bar | `/api/iv_ci_project_status` | `labels` (statuses), `values` (count) |
| Confiabilidad NC | Bar | `/api/iv_ci_reliability_trend` | `labels` (months), `values` (reliability %) |
| Seguimiento NC | Table | `/api/iv_ci_nc_list` | `id`, `name`, `process`, `client`, `area`, `status`, `savings` |

## 9. Product Dashboard (`iv_pd_*`)
| Component | Type | Endpoint | Fields Required |
| :--- | :--- | :--- | :--- |
| KPIs (Activos, Lanz, Des) | KPI | `/api/iv_pd_kpis` | `active_products`, `launches`, `in_development`, `approved` |
| Distribución Categ | Doughnut | `/api/iv_pd_category_dist` | `labels` (categories), `values` (count) |
| Lanzamientos Mes | Bar | `/api/iv_pd_launches_trend` | `labels` (months), `values` (count) |

## 10. Purchasing Dashboard (`iv_pur_*`)
| Component | Type | Endpoint | Fields Required |
| :--- | :--- | :--- | :--- |
| KPIs (Ordenes, Recibir, Gasto) | KPI | `/api/iv_pur_kpis` | `purchase_orders`, `to_receive`, `monthly_spend`, `active_suppliers` |
| Gasto Mensual | Line | `/api/iv_pur_spend_trend` | `labels` (months), `values` (amount) |
| Proveedores Categ | Bar | `/api/iv_pur_supplier_dist` | `labels` (categories), `values` (count) |
