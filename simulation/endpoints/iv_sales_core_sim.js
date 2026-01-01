const TimeEngine = require('../core/time_engine');

/**
 * Sales Simulation
 * Simulates sales and delivery performance data.
 */

const generateOTIFData = () => {
    const data = [];
    const clients = ['Cliente A', 'Cliente B', 'Cliente C', 'Cliente D', 'Cliente E'];
    const reasons = ['Retraso Producción', 'Falta Material', 'Logística', 'Calidad', 'Cliente'];

    for (let i = 0; i < 50; i++) {
        const isOTIF = Math.random() > 0.15; // 85% OTIF
        const promisedDate = TimeEngine.generateHistoricalDate(30);
        const deliveryDate = isOTIF ? promisedDate : TimeEngine.addDays(promisedDate, Math.floor(Math.random() * 5) + 1);

        data.push({
            pedido_id: i + 1,
            pedido_numero: `PED-${1000 + i}`,
            cliente_id: Math.floor(Math.random() * 5) + 1,
            cliente_nombre: clients[Math.floor(Math.random() * clients.length)],
            fecha_prometida_cliente: promisedDate,
            fecha_entrega_real: deliveryDate,
            otif_flag: isOTIF,
            motivo_no_otif: isOTIF ? null : reasons[Math.floor(Math.random() * reasons.length)]
        });
    }
    return data;
};

module.exports = {
    otif: (query) => {
        return generateOTIFData();
    }
};
