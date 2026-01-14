# -*- coding: utf-8 -*-
from odoo import models, fields, api

class DashboardAlert(models.Model):
    _name = 'dashboard.alert'
    _description = 'Dashboard Alert Management'

    name = fields.Char(string='Alert Name', required=True)
    severity = fields.Selection([
        ('info', 'Info'),
        ('warning', 'Warning'),
        ('danger', 'Critical')
    ], string='Severity', default='info', required=True)
    threshold = fields.Float(string='Threshold Value')
    active = fields.Boolean(string='Active', default=True)
    last_triggered = fields.Datetime(string='Last Triggered')
    dashboard_id = fields.Char(string='Dashboard ID')
