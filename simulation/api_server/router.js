/**
 * Router
 * Routes incoming HTTP requests to the appropriate simulator module.
 */

class Router {
    constructor() {
        this.routes = {};
    }

    /**
     * Registers a route handler.
     * @param {string} method - HTTP method (GET, POST).
     * @param {string} path - URL path.
     * @param {function} handler - Function to execute.
     */
    add(method, path, handler) {
        if (!this.routes[method]) this.routes[method] = {};
        this.routes[method][path] = handler;
    }

    /**
     * Handles an incoming request.
     */
    async handle(req, res) {
        const baseURL = `http://${req.headers.host || 'localhost'}`;
        const parsedUrl = new URL(req.url, baseURL);
        const path = parsedUrl.pathname;
        const method = req.method;
        const query = Object.fromEntries(parsedUrl.searchParams);

        // CORS Headers
        res.setHeader('Access-Control-Allow-Origin', '*');
        res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

        if (method === 'OPTIONS') {
            res.writeHead(204);
            res.end();
            return;
        }

        if (this.routes[method] && this.routes[method][path]) {
            try {
                const result = await this.routes[method][path](query);
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify(result));
            } catch (error) {
                console.error(`Error handling ${path}:`, error);
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: 'Internal Server Error' }));
            }
        } else {
            res.writeHead(404, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'Not Found' }));
        }
    }
}

module.exports = new Router();
