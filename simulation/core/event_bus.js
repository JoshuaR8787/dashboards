/**
 * EventBus
 * Central hub for internal simulation events (e.g., "MachineBreakdown", "OrderCompleted").
 */
const EventEmitter = require('events');

class EventBus extends EventEmitter {
    constructor() {
        super();
        this.history = [];
    }

    /**
     * Emits an event and logs it to history.
     */
    emit(event, payload) {
        // Keep a small history for debugging
        this.history.push({
            timestamp: new Date(),
            event,
            payload
        });
        if (this.history.length > 100) this.history.shift();

        super.emit(event, payload);
    }

    getHistory() {
        return this.history;
    }
}

module.exports = new EventBus();
