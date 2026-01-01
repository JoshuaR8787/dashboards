/** @odoo-module */

export const MANAGEMENT_FILTERS = {
    quickFilters: ["date_range", "shift", "production_line"],
    groups: [
        {
            title: "Alcance",
            fields: [
                { name: "date_range", label: "Rango de fechas", type: "date_range" },
                {
                    name: "shift",
                    label: "Turno",
                    type: "select",
                    options: [
                        { value: "all", label: "Todos los Turnos" },
                        { value: "morning", label: "Mañana (06:00 - 14:00)" },
                        { value: "afternoon", label: "Tarde (14:00 - 22:00)" },
                        { value: "night", label: "Noche (22:00 - 06:00)" }
                    ]
                },
                {
                    name: "production_line",
                    label: "Línea de producción",
                    type: "select",
                    options: [
                        { value: "all", label: "Todas las Líneas" },
                        { value: "line_1", label: "Línea 1 - Inyección" },
                        { value: "line_2", label: "Línea 2 - Ensamblaje" },
                        { value: "line_3", label: "Línea 3 - Empaque" }
                    ]
                }
            ]
        }
    ]
};

export const ENLISTMENT_FILTERS = {
    quickFilters: ["production_line", "date_range", "responsible"],
    groups: [
        {
            title: "Alcance de órdenes",
            fields: [
                {
                    name: "production_line",
                    label: "Línea",
                    type: "select",
                    options: [
                        { value: "all", label: "Todas" },
                        { value: "flexo", label: "Flexo" },
                        { value: "offset", label: "Offset" }
                    ]
                },
                { name: "date_range", label: "Fechas", type: "date_range" },
                { name: "search", label: "Buscar OP / Pedido / Cliente", type: "text", placeholder: "Introducir búsqueda..." },
                {
                    name: "product_type",
                    label: "Tipo de producto",
                    type: "select",
                    options: [
                        { value: "all", label: "Todos" },
                        { value: "textile", label: "Textil" },
                        { value: "plastic", label: "Plástico" }
                    ]
                },
                { name: "urgent_only", label: "Solo órdenes urgentes", type: "checkbox" },
                { name: "include_rescheduled", label: "Incluir órdenes reprogramadas", type: "checkbox" }
            ]
        },
        {
            title: "Desempeño",
            fields: [
                { name: "compliance_pct", label: "% cumplimiento a tiempo", type: "slider", min: 0, max: 100, unit: "%" },
                { name: "enlistment_time", label: "Tiempo de alistamiento (min)", type: "number", placeholder: "Minutos" },
                { name: "show_errors", label: "Mostrar solo órdenes con errores", type: "checkbox" }
            ]
        },
        {
            title: "Recursos",
            fields: [
                {
                    name: "responsible",
                    label: "Responsable / Supervisor",
                    type: "select",
                    options: [
                        { value: "all", label: "Todos" },
                        { value: "ana_lopez", label: "Ana López" },
                        { value: "juan_perez", label: "Juan Pérez" }
                    ]
                },
                { name: "material_shortage", label: "Faltante de material", type: "checkbox" },
                { name: "supplies_shortage", label: "Faltante de insumos", type: "checkbox" },
                { name: "docs_shortage", label: "Faltante de documentos", type: "checkbox" }
            ]
        }
    ]
};

export const PURCHASING_FILTERS = {
    quickFilters: ["material_type", "category", "supplier"],
    groups: [
        {
            title: "Material / Stock",
            fields: [
                {
                    name: "material_type",
                    label: "Tipo de materia prima",
                    type: "select",
                    options: [
                        { value: "all", label: "Todos" },
                        { value: "paper", label: "Papel" },
                        { value: "ink", label: "Tinta" }
                    ]
                },
                {
                    name: "category",
                    label: "Categoría",
                    type: "select",
                    options: [
                        { value: "all", label: "Todas" },
                        { value: "electronics", label: "Electrónica" },
                        { value: "raw", label: "Materia Prima" }
                    ]
                },
                { name: "stock_level_min", label: "Nivel de stock (min)", type: "number" },
                { name: "stock_level_max", label: "Nivel de stock (max)", type: "number" },
                { name: "critical_stock", label: "Solo nivel crítico", type: "switch" },
                { name: "no_movement", label: "Sin movimientos (90 días)", type: "checkbox" }
            ]
        },
        {
            title: "Proveedores",
            fields: [
                {
                    name: "supplier",
                    label: "Proveedor",
                    type: "select",
                    options: [
                        { value: "all", label: "Todos" },
                        { value: "supp_a", label: "Proveedor A" },
                        { value: "supp_b", label: "Proveedor B" }
                    ]
                },
                { name: "lead_time_max", label: "Lead time máximo (días)", type: "number" },
                { name: "supplier_rating_min", label: "Calificación mínima", type: "slider", min: 0, max: 100 },
                { name: "active_suppliers", label: "Solo proveedores activos", type: "checkbox" },
                { name: "delayed_deliveries", label: "Solo con entregas atrasadas", type: "checkbox" }
            ]
        },
        {
            title: "Costos y compras",
            fields: [
                { name: "purchase_date", label: "Rango de fechas de compra", type: "date_range" },
                { name: "purchase_amount_max", label: "Monto máximo (USD)", type: "number" },
                { name: "overcost_only", label: "Solo con sobrecostos", type: "switch" }
            ]
        }
    ]
};

export const PRODUCT_DEV_FILTERS = {
    quickFilters: ["request_type", "cost_impact"],
    groups: [
        {
            title: "Tipo de requerimiento",
            fields: [
                {
                    name: "request_type",
                    label: "Tipo de solicitud",
                    type: "select",
                    options: [
                        { value: "all", label: "Todas" },
                        { value: "unit_test", label: "Prueba unitaria" },
                        { value: "new_prod", label: "Nuevo producto" }
                    ]
                },
                { name: "cost_impact", label: "Solo con impacto en costos", type: "checkbox" },
                { name: "regulatory_change", label: "Solo cambios normativos", type: "checkbox" }
            ]
        },
        {
            title: "SLA y CdLR",
            fields: [
                { name: "cdlr_days_max", label: "CdLR máximo (días)", type: "number" },
                { name: "within_sla", label: "Solo dentro de SLA", type: "checkbox" },
                { name: "outside_sla", label: "Solo fuera de SLA", type: "checkbox" }
            ]
        },
        {
            title: "Conversión y resultado",
            fields: [
                { name: "to_prod_code", label: "Convertido a código producción", type: "checkbox" },
                { name: "to_po", label: "Convertido a OP", type: "checkbox" },
                { name: "rejected", label: "Rechazado / archivado", type: "checkbox" },
                { name: "conversion_pct_min", label: "% conversión mínima", type: "slider", min: 0, max: 100, unit: "%" }
            ]
        }
    ]
};

export const DESIGN_FILTERS = {
    quickFilters: ["date_range", "designer", "client", "art_type", "op_status"],
    groups: [
        {
            title: "Alcance",
            fields: [
                { name: "date_range", label: "Rango de fechas", type: "date_range" },
                {
                    name: "designer",
                    label: "Diseñador",
                    type: "select",
                    options: [
                        { value: "all", label: "Todos" },
                        { value: "d1", label: "Diseñador 1" },
                        { value: "d2", label: "Diseñador 2" }
                    ]
                },
                {
                    name: "client",
                    label: "Cliente",
                    type: "select",
                    options: [
                        { value: "all", label: "Todos" },
                        { value: "c1", label: "Cliente A" },
                        { value: "c2", label: "Cliente B" }
                    ]
                },
                { name: "art_type", label: "Tipo de arte", type: "text", placeholder: "Ej: Vectorial" }
            ]
        },
        {
            title: "Estado",
            fields: [
                {
                    name: "op_status",
                    label: "Estatus OP",
                    type: "select",
                    options: [
                        { value: "all", label: "Todos" },
                        { value: "draft", label: "Borrador" },
                        { value: "approved", label: "Aprobado" }
                    ]
                },
                { name: "in_progress", label: "En progreso", type: "checkbox" },
                { name: "completed", label: "Completada", type: "checkbox" },
                { name: "pending", label: "Pendiente", type: "checkbox" },
                { name: "outside_sla", label: "Fuera de SLA", type: "checkbox" },
                { name: "include_old_po", label: "Incluir OP antiguas", type: "switch" }
            ]
        }
    ]
};

export const MAINTENANCE_FILTERS = {
    quickFilters: ["date_range", "corrective", "crit_high"],
    groups: [
        {
            title: "Rango de tiempo",
            fields: [
                { name: "date_range", label: "Rango de fechas", type: "date_range" },
                { name: "this_month", label: "Solo este mes", type: "checkbox" },
                { name: "last_3_months", label: "Últimos 3 meses", type: "checkbox" }
            ]
        },
        {
            title: "Tipo de mantenimiento",
            fields: [
                { name: "corrective", label: "Correctivo", type: "checkbox" },
                { name: "preventive", label: "Preventivo", type: "checkbox" },
                { name: "predictive", label: "Predictivo", type: "checkbox" },
                { name: "improvements", label: "Mejoras", type: "checkbox" }
            ]
        },
        {
            title: "Criticidad",
            fields: [
                { name: "crit_high", label: "Crítico / Alto", type: "checkbox" },
                { name: "crit_medium", label: "Medio", type: "checkbox" },
                { name: "crit_low", label: "Bajo", type: "checkbox" }
            ]
        }
    ]
};

export const CI_FILTERS = {
    quickFilters: ["date_range", "area", "project_type"],
    groups: [
        {
            title: "Tiempo y alcance",
            fields: [
                { name: "date_range", label: "Rango de fechas", type: "date_range" },
                { name: "area", label: "Área", type: "select", options: [{ value: "all", label: "Todas" }] }
            ]
        },
        {
            title: "Proyectos de mejora",
            fields: [
                { name: "project_type", label: "Tipo de proyecto", type: "select", options: [{ value: "kaizen", label: "Kaizen" }] },
                { name: "savings_min", label: "Ahorro estimado min (USD)", type: "number" },
                { name: "delayed_only", label: "Solo proyectos con retraso", type: "checkbox" }
            ]
        }
    ]
};

export const PLANNING_FILTERS = {
    quickFilters: ["date_range", "shift", "active_lines_only"],
    groups: [
        {
            title: "Alcance",
            fields: [
                { name: "date_range", label: "Rango de fechas", type: "date_range" },
                { name: "shift", label: "Turno", type: "select", options: [{ value: "all", label: "Todos" }] },
                { name: "active_lines_only", label: "Solo líneas activas", type: "checkbox" }
            ]
        },
        {
            title: "Subprocesos y órdenes",
            fields: [
                { name: "proc_design", label: "Diseño", type: "checkbox" },
                { name: "proc_planning", label: "Planificación", type: "checkbox" },
                { name: "proc_enlistment", label: "Alistamiento", type: "checkbox" },
                { name: "alerts_only", label: "Solo con alertas activas", type: "checkbox" }
            ]
        }
    ]
};

export const RAW_MATERIAL_FILTERS = {
    quickFilters: ["material_type", "meters_min", "scrap_pct"],
    groups: [
        {
            title: "Producción",
            fields: [
                { name: "material_type", label: "Tipo de material", type: "select", options: [{ value: "paper", label: "Papel" }] },
                { name: "meters_min", label: "Metros producidos (min)", type: "number" },
                { name: "meters_max", label: "Metros producidos (max)", type: "number" }
            ]
        },
        {
            title: "Calidad / Scrap",
            fields: [
                { name: "scrap_pct", label: "% Scrap", type: "slider", min: 0, max: 100, unit: "%" },
                { name: "rework_only", label: "Solo lotes con reproceso", type: "checkbox" }
            ]
        }
    ]
};

export const ENGINEERING_FILTERS = {
    quickFilters: ["date_range", "op_status", "sla_alerts_only"],
    groups: [
        {
            title: "Alcance",
            fields: [
                { name: "date_range", label: "Rango de fechas", type: "date_range" },
                {
                    name: "op_status",
                    label: "Estado OP",
                    type: "select",
                    options: [
                        { value: "all", label: "Todos" },
                        { value: "draft", label: "Borrador" },
                        { value: "approved", label: "Aprobado" },
                        { value: "rejected", label: "Rechazado" }
                    ]
                }
            ]
        },
        {
            title: "SLA",
            fields: [
                { name: "sla_compliance_min", label: "% Cumplimiento SLA (min)", type: "slider", min: 0, max: 100, unit: "%" },
                { name: "sla_alerts_only", label: "Solo alertas activas", type: "checkbox" }
            ]
        }
    ]
};
