# -*- coding: utf-8 -*-
from odoo import models, fields, api
from datetime import datetime, timedelta
import logging

_logger = logging.getLogger(__name__)

class SismodeSyncWizard(models.TransientModel):
    _name = 'sismode.sync.wizard'
    _description = 'Asistente para Sincronizar OPs de iDempiere'

    def _default_date_from(self):
        # Por defecto, los últimos 30 días
        return datetime.now() - timedelta(days=30)

    def _default_date_to(self):
        # Por defecto, hoy
        return datetime.now()

    date_from = fields.Date(string="Fecha Prometida Desde", required=True, default=_default_date_from)
    date_to = fields.Date(string="Fecha Prometida Hasta", required=True, default=_default_date_to)

    def action_run_sync(self):
        """Llamado por el botón del wizard."""
        self.ensure_one()
        _logger.info(f"Sincronización manual iniciada por el usuario para el rango: {self.date_from} a {self.date_to}")
        
        # Llamamos a la función principal con las fechas seleccionadas
        action = self.env['sismode.production.overview'].sync_idempiere_data(
            self.date_from,
            self.date_to
        )
        
        # Devolvemos la notificación de éxito/error que generó la otra función
        return action
