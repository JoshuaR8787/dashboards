/**
 * SchemaRegistry
 * Central definition of data schemas to ensure consistency across endpoints.
 */

const Schemas = {
    KPI: {
        value: 0,
        trend: 0, // Percentage change
        status: 'neutral' // positive, negative, neutral
    },

    ProductionOrder: {
        id: 'string',
        client: 'string',
        product: 'string',
        qty: 'number',
        status: 'string', // Planned, In Progress, Done, Cancelled
        progress: 'number' // 0-100
    },

    MachineStatus: {
        id: 'string',
        name: 'string',
        state: 'string', // Running, Idle, Down
        oee: 'number',
        speed: 'number'
    }
};

module.exports = Schemas;
