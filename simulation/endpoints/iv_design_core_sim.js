/**
 * Design Dashboard Simulator
 * Endpoints:
 * - /api/iv_design_kpis
 * - /api/iv_design_trend
 * - /api/iv_design_categories
 * - /api/iv_design_approval_time
 * - /api/iv_design_recent
 * - /api/iv_design_workload
 * - /api/iv_design_quality
 */
const Random = require('../core/random_engine');
const TimeEngine = require('../core/time_engine');

module.exports = {
    kpis: function (query) {
        return {
            new_designs: Random.int(5, 20),
            pending_approvals: Random.int(1, 10),
            active_samples: Random.int(3, 12),
            quality_reviews: Random.int(5, 15),
            avg_approval_days: Random.float(1, 5).toFixed(1)
        };
    },
    trend: function (query) {
        return {
            labels: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun'],
            values: [Random.int(5, 15), Random.int(8, 18), Random.int(6, 16), Random.int(10, 20), Random.int(9, 19), Random.int(8, 18)]
        };
    },
    categories: function (query) {
        return {
            labels: ['Empaques', 'Etiquetas', 'Cajas', 'Otros'],
            values: [Random.int(20, 40), Random.int(15, 35), Random.int(10, 30), Random.int(5, 15)]
        };
    },
    approval_time: function (query) {
        return {
            labels: ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4'],
            values: [Random.float(2, 5), Random.float(1.5, 4), Random.float(2.5, 5.5), Random.float(2, 4.5)]
        };
    },
    recent: function (query) {
        const count = Random.int(3, 6);
        const data = [];
        for (let i = 0; i < count; i++) {
            data.push({
                code: `D-2024-${Random.int(100, 999)}`,
                client: Random.pick(['Cliente A', 'Cliente B', 'Cliente C']),
                status: Random.pick(['Aprobado', 'Pendiente', 'En Revisión', 'Rechazado']),
                date: new Date(Date.now() - Random.int(0, 5) * 86400000).toISOString().split('T')[0]
            });
        }
        return data;
    },
    workload: function (query) {
        const data = [];
        const designers = ['Ana', 'Carlos', 'Luis'];
        for (let i = 0; i < 15; i++) {
            const start = TimeEngine.generateHistoricalDate(30);
            const end = TimeEngine.addDays(start, Math.floor(Math.random() * 10));
            data.push({
                solicitud_id: i + 1,
                codigo_solicitud: `SOL-${1000 + i}`,
                op_id: null,
                proyecto_id: null,
                tipo_solicitud: 'Nuevo Diseño',
                prioridad: 'Alta',
                origen: 'Ventas',
                fecha_creacion: start,
                fecha_compromiso: TimeEngine.addDays(start, 5),
                fecha_cierre: end,
                dias_ciclo_real: 5,
                cumplimiento_sla: true,
                estado_solicitud: 'Cerrado',
                disenador_responsable: designers[Math.floor(Math.random() * designers.length)],
                equipo_diseno: 'Equipo A',
                tiene_documentacion_completa: true
            });
        }
        return data;
    },
    quality: function (query) {
        const data = [];
        for (let i = 0; i < 5; i++) {
            data.push({
                nc_id: i + 1,
                op_id: null,
                producto_id: 1,
                producto_codigo: 'P001',
                tipo_error_diseno: 'Cotas Incorrectas',
                origen_detectado: 'Producción',
                fecha_detectado: TimeEngine.generateHistoricalDate(10),
                cantidad_afectada: 100,
                costo_retrabajo: 500,
                tiempo_retrabajo: 2,
                accion_correctiva_id: 1,
                estado_nc: 'Abierto',
                fecha_cierre: null
            });
        }
        return data;
    }
};
