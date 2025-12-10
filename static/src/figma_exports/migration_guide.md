# Figma Exports Migration Guide

This folder contains HTML/JSX/Svelte exports from Figma, representing the design prototypes for various dashboard areas.

## Goal
The goal is to progressively migrate these static designs into dynamic Odoo OWL components, similar to `dashboard_engineering`.

## Migration Steps

1.  **Analyze the Export**: Open the HTML file to understand the layout and CSS classes used.
2.  **Create OWL Component**:
    -   Create a new JS file in `static/src/js/dashboard_<area>/`.
    -   Create a new XML file in `static/src/xml/dashboard_<area>/`.
    -   Register the component in `registry.category("actions")`.
3.  **Port HTML to QWeb**:
    -   Copy the HTML structure to the XML template.
    -   Replace static text with `t-esc` directives.
    -   Replace loops with `t-foreach`.
    -   Ensure CSS classes are compatible with Bootstrap 5 (Odoo 16+ standard).
4.  **Implement Logic**:
    -   Add `useService("orm")` to fetch data.
    -   Implement `onWillStart` to load data before rendering.
    -   Use `useState` for reactive data.
5.  **Clean Up**:
    -   Once migrated, move the Figma export file to a `_archive` folder or delete it.

## Reference
See `static/src/js/dashboard_engineering/dashboard_engineering.js` for a complete example of a migrated dashboard.
