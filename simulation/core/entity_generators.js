/**
 * EntityGenerators
 * Factories for creating standard simulation objects (Orders, Products, etc.).
 */
const Random = require('./random_engine');

class EntityGenerators {

    generateOrder(prefix = 'OP') {
        const id = Random.int(1000, 9999);
        return {
            id: id,
            documentno: `${prefix}-${id}`,
            client: Random.pick(['Cliente A', 'Cliente B', 'Cliente C', 'Cliente D', 'Cliente E']),
            product: Random.pick(['Caja 20x20', 'Etiqueta Premium', 'Empaque Flex', 'Display Stand']),
            qty: Random.int(100, 5000),
            date_created: new Date(),
            status: 'Draft'
        };
    }

    generateProduct() {
        return {
            id: Random.int(100, 999),
            code: `PROD-${Random.int(100, 999)}`,
            name: Random.pick(['Caja Standard', 'Etiqueta Roll', 'Bolsa Kraft', 'Insert Card']),
            category: Random.pick(['Cajas', 'Etiquetas', 'Empaques', 'Otros']),
            cost: Random.float(0.5, 15.0).toFixed(2)
        };
    }

    generateMachine(type) {
        return {
            id: Random.int(1, 50),
            name: `${type} #${Random.int(1, 5)}`,
            status: 'Running', // Running, Stopped, Maintenance
            efficiency: Random.float(80, 100)
        };
    }
}

module.exports = new EntityGenerators();
