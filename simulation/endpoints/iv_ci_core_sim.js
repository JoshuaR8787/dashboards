/**
 * Continuous Improvement Dashboard Simulator
 * Endpoints:
 * - /api/iv_ci_kpis
 * - /api/iv_ci_project_status
 * - /api/iv_ci_reliability_trend
 * - /api/iv_ci_nc_list
 * - /api/iv_ci_oee_daily
 * - /api/iv_ci_downtime_events
 * - /api/iv_ci_actions
 * - /api/iv_ci_suggestions
 * - /api/iv_ci_kaizen_projects
 */
const Random = require('../core/random_engine');
const TimeEngine = require('../core/time_engine');

module.exports = {
    kpis: function (query) {
        return {
            active_projects: Random.int(100, 150),
            on_time_pct: Random.int(80, 95),
            savings_est: Random.int(400000, 600000),
            closed_actions_pct: Random.int(85, 98)
        };
    },
    project_status: function (query) {
        return {
            labels: ['En Progreso', 'Completado', 'En Pausa', 'Retrasado'],
            values: [Random.int(50, 70), Random.int(30, 50), Random.int(5, 15), Random.int(2, 10)]
        };
    },
    reliability_trend: function (query) {
        return {
            labels: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul'],
            values: [Random.int(95, 99), Random.int(96, 99), Random.int(94, 98), Random.int(97, 99), Random.int(98, 100), Random.int(97, 99), Random.int(96, 98)]
        };
    },
    nc_list: function (query) {
        const count = Random.int(4, 8);
        const data = [];
        for (let i = 0; i < count; i++) {
            data.push({
                id: i + 1,
                name: Random.pick(['Optimización Proceso', 'Reducción Desperdicio', 'Mejora Soporte', 'Automatización']),
                process: Random.pick(['Operaciones', 'Manufactura', 'Ventas', 'Finanzas']),
                client: Random.pick(['Ana Torres', 'Carlos Ruiz', 'Elena Garcia']),
                area: Random.pick(['Operaciones', 'Manufactura', 'Ventas', 'Finanzas']),
                status: Random.pick(['En Progreso', 'Completado', 'En Pausa', 'Retrasado']),
                savings: `$${Random.int(5000, 25000)}`
            });
        }
        return data;
    },
    oee_daily: function (query) {
        const data = [];
        for (let i = 0; i < 7; i++) {
            data.push({
                fecha: TimeEngine.generateHistoricalDate(i),
                turno: 'Mañana',
                linea_produccion: 'Línea 1',
                maquina_equipo: 'Máquina 1',
                disponibilidad_pct: Math.floor(Math.random() * 10) + 85,
                rendimiento_pct: Math.floor(Math.random() * 10) + 85,
                calidad_pct: Math.floor(Math.random() * 5) + 95,
                oee_pct: Math.floor(Math.random() * 15) + 75,
                tiempo_disponible: 480,
                tiempo_operativo: 420,
                piezas_buenas: 1000,
                piezas_totales: 1050
            });
        }
        return data;
    },
    downtime_events: function (query) {
        const data = [];
        const causes = ['Falla Mecánica', 'Falla Eléctrica', 'Falta Material', 'Ajuste'];
        for (let i = 0; i < 10; i++) {
            const start = TimeEngine.generateHistoricalDate(5);
            data.push({
                paro_id: i + 1,
                fecha: start,
                hora_inicio: '08:00',
                hora_fin: '08:30',
                duracion_min: 30,
                linea_produccion: 'Línea 1',
                maquina_equipo: 'Máquina 1',
                turno: 'Mañana',
                tipo_paro: 'No Planeado',
                categoria_causa: 'Mantenimiento',
                causa_detalle: causes[Math.floor(Math.random() * causes.length)],
                op_id: 1
            });
        }
        return data;
    },
    actions: function (query) {
        const data = [];
        for (let i = 0; i < 10; i++) {
            const start = TimeEngine.generateHistoricalDate(30);
            data.push({
                accion_id: i + 1,
                codigo_accion: `AC-${1000 + i}`,
                titulo_accion: `Acción Correctiva ${i + 1}`,
                area_responsable: 'Producción',
                tipo_accion: 'Correctiva',
                fecha_apertura: start,
                fecha_compromiso_cierre: TimeEngine.addDays(start, 15),
                fecha_cierre: null,
                dias_ciclo_accion: 10,
                estado_accion: 'Abierto',
                responsable: 'Ing. Proceso',
                beneficio_estimado: 1000,
                beneficio_real: 0,
                kpi_asociado: 'OEE'
            });
        }
        return data;
    },
    suggestions: function (query) {
        const data = [];
        for (let i = 0; i < 10; i++) {
            data.push({
                sugerencia_id: i + 1,
                colaborador: `Operador ${i + 1}`,
                area_origen: 'Producción',
                fecha_propuesta: TimeEngine.generateHistoricalDate(30),
                tipo_sugerencia: 'Seguridad',
                estado_sugerencia: 'Evaluación',
                impacto_estimado: 'Medio',
                impacto_real: 'N/A'
            });
        }
        return data;
    },
    kaizen_projects: function (query) {
        const data = [];
        for (let i = 0; i < 5; i++) {
            const start = TimeEngine.generateHistoricalDate(60);
            data.push({
                proyecto_mejora_id: i + 1,
                titulo_proyecto: `Kaizen ${i + 1}`,
                area_responsable: 'Calidad',
                fecha_inicio: start,
                fecha_fin: TimeEngine.addDays(start, 30),
                estado_proyecto: 'En Progreso',
                beneficio_estimado: 5000,
                beneficio_real: 0,
                kpi_objetivo: 'Scrap'
            });
        }
        return data;
    }
};
