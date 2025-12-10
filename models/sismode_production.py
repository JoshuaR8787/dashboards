# -*- coding: utf-8 -*-
import logging
import requests
import json
import subprocess
from odoo import models, fields, api
from datetime import datetime, timedelta
from requests.adapters import HTTPAdapter
from urllib3.util.retry import Retry
# NO necesitas importar 'datetime' dos veces, una es suficiente.

_logger = logging.getLogger(__name__)

class SismodeProductionOverview(models.Model):
    _name = 'sismode.production.overview'
    _description = 'Espejo de Órdenes de Producción (iDempiere)'
    _order = 'fecha_prometida desc'

    # --- FASE 1: ESPEJO DE DATOS (Campos idénticos a tu vista SQL ia_overview_compat) ---
    documentno = fields.Char(string="No. Orden", required=True, index=True, help="Número de documento OP en iDempiere")
    product_code = fields.Char(string="Código Producto")
    product_name = fields.Char(string="Nombre Producto")
    qty_ordenada = fields.Float(string="Ctd. Ordenada")
    qty_entregada = fields.Float(string="Ctd. Entregada")
    qty_scrap = fields.Float(string="Ctd. Scrap")
    estado_actual = fields.Selection([
        ('Liberada', 'Liberada'),
        ('En Proceso', 'En Proceso'),
        ('Finalizado', 'Finalizado')
    ], string="Estado Actual")
    fecha_prometida = fields.Datetime(string="Fecha Prometida")
    fecha_terminada = fields.Datetime(string="Fecha Terminada")
    cliente = fields.Char(string="Cliente")

    last_sync = fields.Datetime(string="Última Sincronización", readonly=True)

    _sql_constraints = [
        ('documentno_uniq', 'unique (documentno)', 'El número de orden debe ser único.')
    ]

    # --- FASE 2: MOTOR DE SINCRONIZACIÓN ---

    @api.model
    def _get_idempiere_config(self):
        """Obtiene credenciales desde ir.config_parameter."""
        ICP = self.env['ir.config_parameter'].sudo()
        return {
            'url': ICP.get_param('sismode.idempiere.url', 'https://contabilidad.sismode.com/api/v1'),
            'user': ICP.get_param('sismode.idempiere.user', 'PATRICIO SANCHEZ'),
            'password': ICP.get_param('sismode.idempiere.password', ''), # Dejar vacío por defecto
            'client_id': int(ICP.get_param('sismode.idempiere.client_id', '1000002')),
            'role_id': int(ICP.get_param('sismode.idempiere.role_id', '1000149')),
            'org_id': int(ICP.get_param('sismode.idempiere.org_id', '1000012')),
            'warehouse_id': int(ICP.get_param('sismode.idempiere.warehouse_id', '1000141')),
        }

    @api.model
    def _get_idempiere_token(self):
        """Obtiene el token JWT usando requests."""
        config = self._get_idempiere_config()
        if not config['password']:
            _logger.warning("Contraseña de iDempiere no configurada en ir.config_parameter")
            return None

        url = f"{config['url']}/auth/tokens"
        headers = {'Content-Type': 'application/json'}
        
        payload = {
            "userName": config['user'],
            "password": config['password'],
            "parameters": {
                "clientId": config['client_id'],
                "roleId": config['role_id'],
                "organizationId": config['org_id'],
                "warehouseId": config['warehouse_id'],
                "language": "en_US"
            }
        }

        try:
            session = requests.Session()
            retries = Retry(total=3, backoff_factor=1, status_forcelist=[502, 503, 504])
            session.mount('https://', HTTPAdapter(max_retries=retries))

            response = session.post(url, json=payload, headers=headers, verify=False, timeout=30)
            response.raise_for_status()
            token = response.json().get("token")
            return token
        except Exception as e:
            _logger.error("Error conectando a iDempiere (Token): %s", e)
            return None

    @api.model
    def fetch_idempiere_data(self, view_name, params=None):
        """
        Método genérico para consultar vistas de iDempiere usando requests.
        """
        token = self._get_idempiere_token()
        if not token:
            return None

        config = self._get_idempiere_config()
        base_url = f"{config['url']}/models/{view_name}"
        
        # Preparar parámetros
        req_params = {}
        if params:
            # Mapear params de estilo OData/iDempiere a requests params si es necesario
            # O simplemente pasarlos directos si la API los acepta como query params
            req_params.update(params)
        
        if '$limit' not in req_params:
            req_params['$limit'] = 500

        headers = {
            'Content-Type': 'application/json',
            'Authorization': f'Bearer {token}'
        }

        try:
            _logger.info(f"Fetching {view_name} from {base_url}")
            # verify=False para evitar problemas con certificados autofirmados si los hay
            response = requests.get(base_url, params=req_params, headers=headers, verify=False, timeout=60)
            
            if response.status_code != 200:
                _logger.error(f"iDempiere error {response.status_code}: {response.text}")
                return None

            data = response.json()
            return data.get('records', [])

        except Exception as e:
            _logger.exception(f"Error fetching {view_name}: {e}")
            return None

    @api.model
    # === CAMBIO IMPORTANTE: AHORA ACEPTAMOS ARGUMENTOS ===
    def sync_idempiere_data(self, date_from=None, date_to=None):
        """Sincronización usando el fetcher genérico."""
        
        # === LÓGICA DE FILTRO MEJORADA ===
        filter_parts = []
        if date_from:
            date_from_str = date_from.strftime('%Y-%m-%d')
            filter_parts.append(f"fecha_prometida ge '{date_from_str}'")
        if date_to:
            date_to_str = date_to.strftime('%Y-%m-%d')
            filter_parts.append(f"fecha_prometida le '{date_to_str}'")
        
        params = {}
        if filter_parts:
            params['$filter'] = " and ".join(filter_parts)

        records = self.fetch_idempiere_data('ia_overview_compat', params)
        
        if records is None:
             return self._show_notification('Error de Conexión', 'No se pudo obtener datos de iDempiere.', 'danger')

        _logger.info(f"Procesando {len(records)} registros recibidos...")
        
        def clean_date(d):
            return d.replace('T', ' ').replace('Z', '') if d else False
        
        processed = 0
        for item in records:
            doc_no = item.get('DocumentNo') or item.get('documentno') # Fallback lowercase
            if not doc_no:
                continue

            op = self.search([('documentno', '=', doc_no)], limit=1)
            
            values = {
                'documentno': doc_no,
                'product_code': item.get('product_code'),
                'product_name': item.get('product_name'),
                'qty_ordenada': item.get('qty_ordenada'),
                'qty_entregada': item.get('qty_entregada'),
                'qty_scrap': item.get('qty_scrap'),
                'estado_actual': item.get('estado_actual'),
                'fecha_prometida': clean_date(item.get('fecha_prometida')),
                'fecha_terminada': clean_date(item.get('fecha_terminada')),
                'cliente': item.get('cliente'),
                'last_sync': fields.Datetime.now()
            }

            if op:
                op.write(values)
            else:
                self.create(values)
            processed += 1

        _logger.info(f"Sincronización completada. {processed} registros procesados.")
        return self._show_notification('¡Sincronización Exitosa!', f'Se han procesado {processed} registros.', 'success')

    def _show_notification(self, title, message, n_type):
        """Notificación genérica para la UI."""
        return {
            'type': 'ir.actions.client',
            'tag': 'display_notification',
            'params': {
                'title': title,
                'message': message,
                'type': n_type, # 'success', 'danger', 'warning', 'info'
                'sticky': n_type == 'danger', # Solo los errores se quedan pegados
                'next': {'type': 'ir.actions.client', 'tag': 'reload'} if n_type == 'success' else None
            }
        }

    # --- CÁLCULOS PARA EL DASHBOARD (Usados por Owl) ---
    @api.model
    def get_dashboard_kpis(self):
        """Calcula los KPIs principales leyendo la tabla local sincronizada."""
        total = self.search_count([])
        finished = self.search_count([('estado_actual', '=', 'Finalizado')])
        
        # OPs a tiempo (ejemplo: terminada <= prometida)
        on_time = self.search_count([
            ('estado_actual', '=', 'Finalizado'),
            ('fecha_terminada', '!=', False),
            ('fecha_prometida', '!=', False),
            ('fecha_terminada', '<=', fields.F('fecha_prometida'))
        ])
        
        sla = (on_time / finished * 100) if finished > 0 else 0
        
        return {
            'total_ops': total,
            'sla_percent': round(sla, 1)
        }
