/**
 * RandomEngine
 * Provides realistic random number generation with state for consistency.
 */

class RandomEngine {
    constructor() {
        this.seed = 12345; // Default seed for reproducibility if needed
    }

    /**
     * Returns a random integer between min (inclusive) and max (inclusive).
     */
    int(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    /**
     * Returns a random float between min (inclusive) and max (exclusive).
     */
    float(min, max) {
        return Math.random() * (max - min) + min;
    }

    /**
     * Returns true or false based on probability (0-1).
     */
    bool(probability = 0.5) {
        return Math.random() < probability;
    }

    /**
     * Returns a random element from an array.
     */
    pick(array) {
        if (!array || array.length === 0) return null;
        return array[this.int(0, array.length - 1)];
    }

    /**
     * Generates a number following a Normal (Gaussian) distribution.
     * @param {number} mean - The center of the distribution.
     * @param {number} stdDev - The standard deviation (spread).
     */
    gaussian(mean, stdDev) {
        let u = 0, v = 0;
        while (u === 0) u = Math.random();
        while (v === 0) v = Math.random();
        const num = Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
        return num * stdDev + mean;
    }

    /**
     * Applies a "Random Walk" to a value to simulate realistic trends.
     * @param {number} current - The current value.
     * @param {number} volatility - Max change per step.
     * @param {number} min - Hard minimum.
     * @param {number} max - Hard maximum.
     * @param {number} trend - Optional bias (-1 to 1) to push up or down.
     */
    walk(current, volatility, min, max, trend = 0) {
        const change = (Math.random() - 0.5 + (trend * 0.1)) * 2 * volatility;
        let next = current + change;

        // Soft boundaries (bounce back)
        if (next < min) next = min + (min - next) * 0.5;
        if (next > max) next = max - (next - max) * 0.5;

        return Math.max(min, Math.min(max, next));
    }
}

module.exports = new RandomEngine();
