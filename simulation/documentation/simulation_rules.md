# Simulation Rules & Logic

This document describes the logic and rules governing the Real-Time Simulation Subsystem.

## Core Engines
- **Time Engine**: Runs at 60x real-time speed (1 minute = 1 hour). Emits 'tick' events to update state.
- **Random Engine**: Uses seeded randomness to ensure reproducible but realistic data variability.
- **Event Bus**: Handles internal messaging between modules (e.g., machine breakdown events).

## Data Generation Rules

### 1. KPIs
- Most KPIs fluctuate slightly around a target value using a "Random Walk" algorithm.
- Trends are calculated as percentage changes from the previous period.
- Status (Positive/Negative/Neutral) is derived from the value relative to targets.

### 2. Charts
- **Line/Bar Charts**: Generate historical data arrays (e.g., last 6 months, last 4 weeks).
- **Doughnut/Pie Charts**: Generate categorical distributions that sum to 100% (or total count).
- **Consistency**: Data points are generated to be internally consistent (e.g., total inventory = sum of category inventory).

### 3. Tables
- **Orders**: Generated with realistic IDs (e.g., OP-2024-XXXX), client names, and dates.
- **Dates**: Calculated relative to the current simulation time.

## Dashboard Specifics

- **Management**: Focuses on high-level financial and operational metrics.
- **Engineering**: Simulates detailed production metrics like OEE, scrap rates, and lead times.
- **Planning**: Simulates capacity utilization and schedule adherence.
- **Maintenance**: Simulates equipment availability and maintenance work orders.
- **Quality/CI**: Simulates non-conformance reports and improvement project status.

## Extension Guide
To add a new endpoint:
1. Create a new simulator file in `simulation/endpoints/`.
2. Implement the data generation logic using `RandomEngine`.
3. Register the new route in `simulation/api_server/http_server.js`.
