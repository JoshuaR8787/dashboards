/**
 * Purchasing Dashboard Simulator
 * Endpoints:
 * - /api/iv_pur_kpis
 * - /api/iv_pur_spend_trend
 * - /api/iv_pur_supplier_dist
 * - /api/iv_pur_pos
 * - /api/iv_pur_supplier_score
 * - /api/iv_pur_inventory_mp
 * - /api/iv_pur_material_prices
 */
const Random = require('../core/random_engine');
const TimeEngine = require('../core/time_engine');

module.exports = {
    kpis: function (query) {
        return {
            purchase_orders: Random.int(20, 50),
            to_receive: Random.int(5, 15),
            monthly_spend: Random.int(30000, 60000),
            active_suppliers: Random.int(15, 30)
        };
    },
    spend_trend: function (query) {
        return {
            labels: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun'],
            values: [Random.int(35000, 45000), Random.int(38000, 48000), Random.int(40000, 50000), Random.int(39000, 49000), Random.int(42000, 52000), Random.int(41000, 51000)]
        };
    },
    supplier_dist: function (query) {
        return {
            labels: ['Tintas', 'Papel', 'Cartón', 'Adhesivos', 'Otros'],
            values: [Random.int(3, 8), Random.int(2, 6), Random.int(2, 5), Random.int(2, 5), Random.int(1, 4)]
        };
    },
    pos: function (query) {
        const data = [];
        for (let i = 0; i < 20; i++) {
            const start = TimeEngine.generateHistoricalDate(30);
            data.push({
                po_id: i + 1,
                po_numero: `OC-${5000 + i}`,
                proveedor_id: Math.floor(Math.random() * 5) + 1,
                proveedor_nombre: `Proveedor ${i + 1}`,
                mp_codigo: `MP-${100 + i}`,
                mp_descripcion: `Materia Prima ${i}`,
                cantidad_pedida: 1000,
                cantidad_recibida: Math.random() > 0.5 ? 1000 : 0,
                precio_unitario: 10.5,
                moneda: 'USD',
                fecha_emision: start,
                fecha_entrega_comprometida: TimeEngine.addDays(start, 10),
                fecha_entrega_real: null,
                dias_atraso: 0,
                estado_po: ['Abierta', 'Recibida', 'Cancelada'][Math.floor(Math.random() * 3)]
            });
        }
        return data;
    },
    supplier_score: function (query) {
        const data = [];
        for (let i = 0; i < 5; i++) {
            data.push({
                proveedor_id: i + 1,
                proveedor_nombre: `Proveedor ${i + 1}`,
                mes: 'Diciembre',
                anio: 2025,
                oc_count: 10,
                otif_pct: Math.floor(Math.random() * 20) + 80,
                lead_time_promedio_dias: Math.floor(Math.random() * 5) + 5,
                incidencias_calidad_count: Math.floor(Math.random() * 2),
                nc_mp_count: 0
            });
        }
        return data;
    },
    inventory_mp: function (query) {
        const data = [];
        for (let i = 0; i < 10; i++) {
            data.push({
                mp_codigo: `MP-${100 + i}`,
                mp_descripcion: `Materia Prima ${i}`,
                almacen: 'Almacén MP',
                fecha: TimeEngine.getCurrentDate(),
                stock_actual: Math.floor(Math.random() * 5000),
                stock_seguridad: 1000,
                dias_cobertura: Math.floor(Math.random() * 30),
                rotacion_anual: 12,
                costo_promedio: 10.5
            });
        }
        return data;
    },
    material_prices: function (query) {
        const data = [];
        for (let i = 0; i < 10; i++) {
            data.push({
                mp_codigo: `MP-${100 + i}`,
                mp_descripcion: `Materia Prima ${i}`,
                proveedor_id: 1,
                proveedor_nombre: 'Proveedor A',
                mes: 'Diciembre',
                anio: 2025,
                precio_promedio: 10.5,
                variacion_pct_mes_anterior: (Math.random() * 10) - 5
            });
        }
        return data;
    }
};
