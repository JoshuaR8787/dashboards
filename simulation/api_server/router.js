/**
 * Router
 * Routes incoming HTTP requests to the appropriate simulator module.
 */
const url = require('url');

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
        const parsedUrl = url.parse(req.url, true);
        const path = parsedUrl.pathname;
        const method = req.method;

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
                const result = await this.routes[method][path](parsedUrl.query);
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
