# -*- coding: utf-8 -*-
from odoo import models, fields, api

class DashboardConfiguration(models.Model):
    _name = 'dashboard.configuration'
    _description = 'Dashboard User Configuration'

    user_id = fields.Many2one('res.users', string='User', default=lambda self: self.env.user, required=True)
    dashboard_id = fields.Char(string='Dashboard ID', required=True)
    config_json = fields.Text(string='Configuration JSON')

    _sql_constraints = [
        ('user_dashboard_unique', 'unique(user_id, dashboard_id)', 'Configuration already exists for this user and dashboard.')
    ]
