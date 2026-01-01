const TimeEngine = require('../core/time_engine');

/**
 * Production Core Simulation
 * Simulates core production data: OP status, times, KPIs, scrap, costs, and WIP.
 */

const generateOPStatus = () => {
    const data = [];
    const products = [
        { id: 1, code: 'P001', desc: 'Producto A', family: 'Familia 1' },
        { id: 2, code: 'P002', desc: 'Producto B', family: 'Familia 1' },
        { id: 3, code: 'P003', desc: 'Producto C', family: 'Familia 2' },
    ];

    for (let i = 0; i < 20; i++) {
        const product = products[Math.floor(Math.random() * products.length)];
        const planned = Math.floor(Math.random() * 1000) + 100;
        const produced = Math.floor(planned * (Math.random() * 0.2 + 0.8)); // 80-100%
        const scrap = Math.floor(produced * 0.05);

        data.push({
            op_id: i + 1,
            op_codigo: `OP-${2000 + i}`,
            op_tipo: Math.random() > 0.5 ? 'Fabricación' : 'Ensamble',
            producto_id: product.id,
            producto_codigo: product.code,
            producto_descripcion: product.desc,
            familia_producto: product.family,
            cliente_id: 1,
            cliente_nombre: 'Cliente Generico',
            area_subproceso: 'Producción',
            linea_produccion: `Línea ${Math.floor(Math.random() * 3) + 1}`,
            maquina_equipo: `Máquina ${Math.floor(Math.random() * 5) + 1}`,
            cantidad_planificada: planned,
            cantidad_producida_buena: produced,
            cantidad_scrap: scrap,
            cantidad_retrabajo: Math.floor(scrap * 0.2),
            fecha_plan_ini: TimeEngine.generateHistoricalDate(5),
            fecha_plan_fin: TimeEngine.generateFutureDate(5),
            fecha_real_ini: TimeEngine.generateHistoricalDate(2),
            fecha_real_fin: null,
            dias_atraso: Math.floor(Math.random() * 5),
            estado_op: ['En Proceso', 'Pendiente', 'Finalizado'][Math.floor(Math.random() * 3)],
            prioridad: ['Alta', 'Media', 'Baja'][Math.floor(Math.random() * 3)],
            responsable_area: 'Juan Perez',
            es_nuevo_producto: Math.random() > 0.8
        });
    }
    return data;
};

const generateTimesByOP = () => {
    const data = [];
    for (let i = 0; i < 20; i++) {
        data.push({
            op_id: i + 1,
            op_codigo: `OP-${2000 + i}`,
            maquina_equipo: `Máquina ${Math.floor(Math.random() * 5) + 1}`,
            linea_produccion: `Línea ${Math.floor(Math.random() * 3) + 1}`,
            turno: ['Mañana', 'Tarde', 'Noche'][Math.floor(Math.random() * 3)],
            fecha: TimeEngine.getCurrentDate(),
            tiempo_disponible: 480,
            tiempo_operativo: 400,
            tiempo_setup: 30,
            tiempo_produccion: 350,
            tiempo_micro_paros: 10,
            tiempo_paro_planeado: 20,
            tiempo_paro_no_planeado: 20,
            tiempo_espera_material: 10,
            tiempo_espera_mantenimiento: 5,
            tiempo_ciclo_teorico: 0.5,
            tiempo_ciclo_real_promedio: 0.6,
            piezas_producidas: 500,
            piezas_scrap: 10
        });
    }
    return data;
};

const generateDailyKPI = () => {
    const data = [];
    for (let i = 0; i < 7; i++) {
        data.push({
            fecha: TimeEngine.generateHistoricalDate(i),
            area_subproceso: 'Producción',
            linea_produccion: `Línea ${Math.floor(Math.random() * 3) + 1}`,
            maquina_equipo: `Máquina ${Math.floor(Math.random() * 5) + 1}`,
            op_count: Math.floor(Math.random() * 5) + 1,
            cantidad_producida_buena: 1000,
            cantidad_scrap: 50,
            scrap_pct: 5.0,
            tiempo_disponible: 480,
            tiempo_operativo: 420,
            disponibilidad_pct: 87.5,
            rendimiento_pct: 90.0,
            calidad_pct: 95.0,
            oee_pct: 74.8
        });
    }
    return data;
};

const generateScrapDetail = () => {
    const data = [];
    const causes = ['Defecto Material', 'Error Operador', 'Falla Máquina', 'Ajuste'];
    for (let i = 0; i < 15; i++) {
        data.push({
            op_id: i + 1,
            op_codigo: `OP-${2000 + i}`,
            producto_id: 1,
            producto_codigo: 'P001',
            producto_descripcion: 'Producto A',
            tipo_scrap: 'Rechazo Interno',
            causa_scrap: causes[Math.floor(Math.random() * causes.length)],
            subcausa_scrap: 'N/A',
            cantidad_scrap: Math.floor(Math.random() * 50),
            unidad_medida: 'Unidades',
            costo_unitario_mp: 10.0,
            costo_total_scrap: Math.floor(Math.random() * 500),
            area_subproceso: 'Producción',
            linea_produccion: 'Línea 1',
            maquina_equipo: 'Máquina 1',
            fecha_evento: TimeEngine.generateHistoricalDate(Math.floor(Math.random() * 10))
        });
    }
    return data;
};

const generateCostByOP = () => {
    const data = [];
    for (let i = 0; i < 10; i++) {
        const plan = 1000;
        const real = plan * (Math.random() * 0.4 + 0.8); // 80-120%
        data.push({
            op_id: i + 1,
            op_codigo: `OP-${2000 + i}`,
            producto_id: 1,
            producto_codigo: 'P001',
            costo_plan_mp: 500,
            costo_plan_mo: 300,
            costo_plan_indirectos: 200,
            costo_total_plan: plan,
            costo_real_mp: real * 0.5,
            costo_real_mo: real * 0.3,
            costo_real_indirectos: real * 0.2,
            costo_total_real: real,
            variacion_costo_abs: real - plan,
            variacion_costo_pct: ((real - plan) / plan) * 100,
            es_nuevo_producto: false,
            mes: 'Diciembre',
            anio: 2025,
            cliente: 'Cliente A',
            familia_producto: 'Familia 1'
        });
    }
    return data;
};

const generateWIPQueues = () => {
    const data = [];
    const states = ['Cola', 'Proceso', 'Detenido'];
    for (let i = 0; i < 3; i++) {
        data.push({
            fecha: TimeEngine.getCurrentDate(),
            area_subproceso: 'Producción',
            estado_wip: states[i],
            op_count: Math.floor(Math.random() * 10),
            cantidad_en_cola: Math.floor(Math.random() * 5000),
            tiempo_promedio_espera: Math.floor(Math.random() * 60),
            tiempo_max_espera: Math.floor(Math.random() * 120)
        });
    }
    return data;
};

module.exports = {
    op_status: (query) => {
        return generateOPStatus();
    },
    times_by_op: (query) => {
        return generateTimesByOP();
    },
    daily_kpi: (query) => {
        return generateDailyKPI();
    },
    scrap_detail: (query) => {
        return generateScrapDetail();
    },
    cost_by_op: (query) => {
        return generateCostByOP();
    },
    wip_queues: (query) => {
        return generateWIPQueues();
    }
};
