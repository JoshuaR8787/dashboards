const TimeEngine = require('./core/time_engine');
const prodCoreSim = require('./endpoints/iv_prod_core_sim');
const salesSim = require('./endpoints/iv_sales_core_sim');

// Mock req and res
const req = {};
const res = {
    writeHead: (code, headers) => console.log(`Response Code: ${code}`),
    end: (data) => console.log(`Response Data Length: ${data.length}`)
};

try {
    console.log('Executing op_status...');
    prodCoreSim.op_status(req, res);
    console.log('op_status executed successfully');

    console.log('Executing otif...');
    salesSim.otif(req, res);
    console.log('otif executed successfully');
} catch (e) {
    console.error('Runtime Error:', e);
}
