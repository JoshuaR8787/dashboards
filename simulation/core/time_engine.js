/**
 * TimeEngine
 * Manages the simulation clock, supporting acceleration and tick events.
 */
const EventEmitter = require('events');

class TimeEngine extends EventEmitter {
    constructor() {
        super();
        this.startTime = new Date();
        this.currentTime = new Date(this.startTime);
        this.acceleration = 1; // 1x real-time
        this.tickRate = 1000; // 1 tick per second (in real time)
        this.isRunning = false;
        this.timer = null;
    }

    /**
     * Starts the simulation clock.
     * @param {number} acceleration - Speed multiplier (e.g., 60 for 1 min = 1 hour)
     */
    start(acceleration = 1) {
        if (this.isRunning) return;

        this.acceleration = acceleration;
        this.isRunning = true;

        console.log(`[TimeEngine] Started at ${this.currentTime.toISOString()} with ${this.acceleration}x speed.`);

        this.timer = setInterval(() => {
            this.tick();
        }, this.tickRate);
    }

    stop() {
        if (!this.isRunning) return;
        clearInterval(this.timer);
        this.isRunning = false;
        console.log(`[TimeEngine] Stopped at ${this.currentTime.toISOString()}.`);
    }

    tick() {
        // Advance time: 1 real second * acceleration
        const deltaMs = this.tickRate * this.acceleration;
        this.currentTime = new Date(this.currentTime.getTime() + deltaMs);

        // Emit tick event for other modules to update
        this.emit('tick', this.currentTime);
    }

    getCurrentTime() {
        return this.currentTime;
    }

    /**
     * Returns true if the current time is within a specific work shift.
     * @param {number} startHour - 0-23
     * @param {number} endHour - 0-23
     */
    isShift(startHour, endHour) {
        const hour = this.currentTime.getHours();
        if (startHour <= endHour) {
            return hour >= startHour && hour < endHour;
        } else {
            // Overnight shift (e.g., 22:00 to 06:00)
            return hour >= startHour || hour < endHour;
        }
    }

    // Helper Methods for Simulation Data Generation

    generateHistoricalDate(daysBack) {
        const date = new Date(this.currentTime);
        date.setDate(date.getDate() - Math.floor(Math.random() * daysBack));
        return date.toISOString().split('T')[0];
    }

    generateFutureDate(daysForward) {
        const date = new Date(this.currentTime);
        date.setDate(date.getDate() + Math.floor(Math.random() * daysForward));
        return date.toISOString().split('T')[0];
    }

    addDays(dateStr, days) {
        const date = new Date(dateStr);
        date.setDate(date.getDate() + days);
        return date.toISOString().split('T')[0];
    }

    getCurrentDate() {
        return this.currentTime.toISOString().split('T')[0];
    }
}

module.exports = new TimeEngine();
