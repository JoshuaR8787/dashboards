/* ==========================================================================
   SISMODE Bot — Capa de Vistas y Funciones (Full)
   Objetivo: Asegurar todos los nombres solicitados (ia_*) existen,
             con definiciones compatibles con iDempiere/Adempiere.
   NOTAS:
   - Ajusta JOINs/columnas según tu instalación si difiere.
   - Todas las vistas son SELECT-only.
   - Este script incluye helpers, views y funciones.
   ========================================================================== */

/* -------------------- Vistas base requeridas -------------------- */

1. Producción y Planificación
***************************************************************************

-- 1) Plan vs Real por orden y centro

Reporte Ordenes de Producción (fplaninicio, fprometida, 
		plandecantidad),
ns_rp_ordenesproduccion

CREATE OR REPLACE VIEW adempiere.dsh_rp_ordenesproduccion AS
SELECT DISTINCT ao.name AS organizacion,
    cb.name AS tercero,
    pp.documentno AS noordenp,
    f.name AS familia,
    mp.value AS cproducto,
    mp.name AS nproducto,
    mp1.value AS cproductomp,
    mp1.name AS nproductomp,
    mp2.value AS cproductomp2,
    mp2.name AS nproductomp2,
    pp.c_orderline_id AS lordenv,
    col.line AS lineaov,
    co.documentno AS ordenno,
    pp.qtyplan AS plandecantidad,
    pp.productionqty AS cantidasproducir,
    pp.datestartplan AS fplaninicio,
    pp.datefinish AS fterminacion,
    pp.datedoc AS fdocumento,
    pp.datepromised AS fprometida,
    pp.orderreleased AS ordenliberada,
    mr.ing_qtyreceivedml AS totaluml,
    mr.ing_totalused AS totalum2,
    mr.qtyplan AS cantidadplaneadaml,
    mr.aream2 AS cantidadplaneadam2,
    mr.ing_rcwidth AS anchorequerido,
    mr.qtyreserved AS cantidadreservada,
    mr.qtyreserved1 AS cantidadreservada1,
    mmi.documentno AS movimientono,
    mmi.movementqty AS cantidadmo,
    ml.value AS aubicacion,
    ROW_NUMBER() OVER () AS dsh_rp_ordenesproduccion_id,
    pp.ad_client_id,
    pp.ad_org_id,
    pp.isactive
   FROM ing_productionplan pp
     JOIN ing_materialrequest mr ON pp.ing_productionplan_id = mr.ing_productionplan_id
     JOIN ing_materialmovementinfo mmi ON mr.ing_materialrequest_id = mmi.ing_materialrequest_id
     JOIN ad_org ao ON pp.ad_org_id = ao.ad_org_id
     JOIN m_product mp ON pp.m_product_id = mp.m_product_id
     LEFT JOIN m_product mp1 ON mr.m_productrm_id = mp1.m_product_id
     LEFT JOIN m_product mp2 ON mr.m_productrm1_id = mp2.m_product_id
     JOIN c_bpartner cb ON pp.c_bpartner_id = cb.c_bpartner_id
     JOIN u_family f ON pp.u_family_id = f.u_family_id
     JOIN c_orderline col ON pp.c_orderline_id = col.c_orderline_id
     JOIN c_order co ON col.c_order_id = co.c_order_id
     JOIN m_locator ml ON mmi.m_locatorto_id = ml.m_locator_id
  WHERE ml.m_locator_id <> 1001844::numeric;
  
  
Reporte Ordenes Cumplidas (ftrealinicio, ftralterminacion, 
			tiempo_teorico, tiempo_real,
			velocidad_teorica, velocidad_real,
			cantidad_planificada, cantidad_producida)
attachment:ML_OP_cumplida.jasper

CREATE OR REPLACE VIEW adempiere.dsh_op_cumplida AS
SELECT 
    ROW_NUMBER() OVER () AS dsh_op_cumplida_id,
    o.ad_client_id,
    o.ad_org_id,
    o.isactive,
    ipp.documentno AS numero_op,
    --substr(mp.value::text, 5, length(mp.value::text)) AS numero_buffer,
    mp.value AS numero_buffer,
    REPLACE(SUBSTR(bp.name::text, 1, 48), ','::text, ''::text) AS cliente,

    bp.taxid AS ruc,
    REPLACE(REPLACE(SUBSTR(mp.name::text, 1, 49), ';'::text, ''::text), ','::text, ''::text) AS nombreproducto,
    CASE 
        WHEN ipp.c_orderline_id IS NOT NULL THEN co.documentno 
        ELSE REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(ipp.help, '\n', ' '), ',', ' '), ';', ' '), '\r', ''), '\t', ' ')
    END AS Orden_Venta,

    COALESCE((mp_material.value::text || '_'::text) || mp_material.name::text, '') AS material_1,

    COALESCE((mp2.value::text || '_'::text) || mp2.name::text, '') AS material_2,

    COALESCE((mp3.value::text || '_'::text) || mp3.name::text, '') AS material_3,
    COALESCE((mp4.value::text || '_'::text) || mp4.name::text, '') AS material_4,
    COALESCE((mp5.value::text || '_'::text) || mp5.name::text, '') AS material_5,

    ipp.datedoc AS fecha_emision_op,

    REPLACE(REPLACE(mp.name, ';', ' '), ',', ' ') AS descripcion_producto,

    imr.ing_rcwidth AS ancho_material,
    imr.qtyplan AS metros_lineales,
    ROUND((imr.ing_rcwidth * imr.qtyplan) / 1000.0, 2) AS metros_cuadrados,

    COALESCE(
        (
            SELECT itdd_p.value
            FROM itoc_dependentdie itdd
            LEFT JOIN m_product itdd_p ON itdd_p.m_product_id = itdd.itoc_dieproduct_id
            WHERE itdd.m_product_id = ipp.m_product_id
            ORDER BY itdd_p.m_product_id DESC
            LIMIT 1
        ), ''
    ) AS troquel,

    ipp.qtyplan AS cantidad_a_producir_op,

    ROUND(
        CASE 
            WHEN ipp.c_orderline_id IS NULL THEN ipp.qtyplan
            ELSE
                CASE
                    WHEN col.c_uom_id = 1000038::numeric THEN (
                        SELECT
                            CASE cuo.c_uom_id
                                WHEN 1000041 THEN 1
                                WHEN 1000042 THEN 2
                                ELSE NULL::numeric
                            END AS "case"
                        FROM c_uom_conversion cuo
                        WHERE cuo.c_uom_to_id = col.c_uom_id
                        ORDER BY (
                            CASE cuo.c_uom_id
                                WHEN 1000041 THEN 3
                                WHEN 1000042 THEN 4
                                ELSE NULL::numeric
                            END
                        ) DESC
                        LIMIT 1
                    )
                    ELSE ROUND(col.qtyordered, 2)
                END
        END, 2
    ) AS qty_ord,

    uf.value || '_' || uf.name AS famiily,
    CASE
        WHEN col.toc_workordertype IS NOT NULL THEN col.toc_workordertype
        ELSE 'STANDARD'::character varying
    END AS toc_workordertype,

    CASE
        WHEN ipp.c_orderline_id IS NOT NULL THEN ROUND(col.linenetamt, 2)
        ELSE 0::numeric
    END AS netoline,

    CASE 
        WHEN imr.m_movement_id IS NOT NULL THEN (
            SELECT immi.updated 
            FROM ING_MaterialMovementInfo immi 
            WHERE immi.m_movement_id = mm.m_movement_id
            ORDER BY immi.updated DESC 
            LIMIT 1
        )
        ELSE mm.movementdate
    END AS fecha_liberacion,

    CASE 
        WHEN ipp.help IS NOT NULL 
             AND (ipp.help ILIKE '%onfirma%' OR col.description ILIKE '%onfirma%') THEN 'CONFIRMADO'
        ELSE (
            SELECT COALESCE(col2.description, '') 
            FROM c_order co2
            JOIN c_orderline col2 ON col2.c_order_id = co2.c_order_id
            WHERE co2.issotrx = 'N'
              AND SUBSTRING(ipp.help, 1, 9) = co2.documentno
        )
    END AS descripcionlineaov,

    imr.ing_qtyreceivedml AS qtyinternaluse,

    itp.ClicheExist AS existeclishe,

    CASE 
        WHEN ipp.c_orderline_id IS NOT NULL THEN DATE(co.dateordered)
        ELSE (
            SELECT DATE(co2.dateordered) 
            FROM c_order co2
            JOIN c_orderline col2 ON col2.c_order_id = co2.c_order_id
            WHERE co2.issotrx = 'N'
              AND SUBSTRING(ipp.help, 1, 9) = co2.documentno 
            ORDER BY 1 
            LIMIT 1
        )
    END::character varying AS fechadeorden,

    DATE(col.sis_datetemp) AS datepromised,
    co.poreference,
    itp.rollwidth AS anchoproducto,
    itp.cylinderno AS CylinderNo,
 
    ipp.C_BPartner_ID,
    ipp.datefinish,
    ipp.productionqty AS cantidad_producida,

    --para búsqueda por fechas, materiales, producto terminado, y troquel
    --ipp.DateFinish,
    DATE(ipp.DatePromised) AS fecha_prometida_op,
    ipp.DateDoc,
    --material1, material2, material3
    imr.M_ProductRM_ID AS imr_M_ProductRM_ID, --buscar
    itp.M_ProductRM2_ID,
    itf.M_ProductRM_ID As itf_M_ProductRM_ID,
    --producto terminado
    ipp.M_Product_ID,
    --troquel
    1 AS op_orden,
    COUNT(ipp.ing_productionplan_id) AS total_cumplidas,
    ROUND(
        (
            imr.ing_rcwidth / 1000
        ) * imr.qtyplan * (
            SELECT 
                CASE 
                    WHEN mpo.toc_grammage IS NOT NULL THEN mpo.toc_grammage 
                END 
            FROM M_Product_PO mpo 
            WHERE mpo.m_product_id = imr.M_ProductRM_ID 
              AND iscurrentvendor = 'Y' 
            ORDER BY 1 
            LIMIT 1
        ) / 1000, 2
    ) AS kg_produccion,
    ipp.toc_workordertype AS tipo_servicio_ipp,
    col.toc_workordertype AS tipo_servicio_ov,

    --campo temporal
    ROUND(mcd.currentcostprice, 2) AS costoactual,
    --fin tmp

    DATE(ipp.datefinish) - DATE(ipp.DatePromised) AS Diferencia,

    sr_iwo.name AS recurso_primero_wc,

    mpc_mp.name AS categoria_mp,
    mpc2_mp.name AS subcategoria_mp,
    ipp.reasondelay,
    (
    SELECT COUNT(*) 
    FROM generate_series(ipp.datedoc::date, ipp.datepromised::date, interval '1 day') g(day)
    WHERE EXTRACT(ISODOW FROM g.day) < 6 -- excluye sábado (6) y domingo (7)
      AND NOT EXISTS (
          SELECT 1 
          FROM C_NonBusinessDay nbd
          WHERE nbd.date1::date = g.day::date
      )
) AS dias_habiles

FROM 
    ing_productionplan ipp
    JOIN c_bpartner bp ON bp.c_bpartner_id = ipp.c_bpartner_id
    JOIN m_product mp ON mp.m_product_id = ipp.m_product_id
    JOIN c_uom cu ON cu.c_uom_id = mp.c_uom_id
    JOIN u_family uf ON uf.u_family_id = ipp.u_family_id
    LEFT JOIN c_orderline col ON col.c_orderline_id = ipp.c_orderline_id
    LEFT JOIN c_order co ON co.c_order_id = col.c_order_id
    JOIN ad_org o ON o.ad_org_id = ipp.ad_org_id
    LEFT JOIN ing_materialrequest imr ON imr.ing_productionplan_id = ipp.ing_productionplan_id
    LEFT JOIN m_movement mm ON mm.m_movement_id = imr.m_movement_id
    LEFT JOIN m_movementline mml ON mml.m_movement_id = mm.m_movement_id
    LEFT JOIN itoc_product itp ON itp.m_product_id = mp.m_product_id
    LEFT JOIN s_resource sr2 ON sr2.s_resource_id = itp.s_resource_id
    LEFT JOIN s_resourcetype srt2 ON srt2.s_resourcetype_id = sr2.s_resourcetype_id

    LEFT JOIN itoc_productfinish itf 
        ON itf.m_product_id = itp.m_product_id 
        AND itf.iTOC_Finish_ID IN (1000001, 1000002, 1000007, 1000008, 1000012) --LAMINADO, PLASTIFICADO, COLD FOIL, Hot Foil, plastificado mate
    LEFT JOIN itoc_finish pfin 
        ON pfin.itoc_finish_id = itf.itoc_finish_id 
        AND pfin.iTOC_Finish_ID IN (1000001, 1000002, 1000007, 1000008, 1000012) --LAMINADO, PLASTIFICADO, COLD FOIL, Hot Foil, plastificado mate
    LEFT JOIN m_product mp_material 
        ON mp_material.m_product_id = imr.m_productrm_id --buscar

    LEFT JOIN m_product_category mpc_mp 
        ON mpc_mp.m_product_category_id = mp_material.m_product_category_id
    LEFT JOIN m_product_category mpc2_mp 
        ON mpc2_mp.m_product_category_id = mp_material.sis_m_product_categorychild_id

    LEFT JOIN m_product mp2 
        ON imr.M_ProductRM1_ID = mp2.m_product_id
    LEFT JOIN m_product mp3 
        ON imr.M_ProductRM2_ID = mp3.M_Product_ID
    LEFT JOIN m_product mp4 
        ON imr.M_ProductRM3_ID = mp4.M_Product_ID
    LEFT JOIN m_product mp5 
        ON imr.M_ProductRM4_ID = mp5.M_Product_ID
    --troquel
    LEFT JOIN (
        itoc_dependentdie itdd
        LEFT JOIN m_product itdd_p 
            ON itdd_p.m_product_id = itdd.itoc_dieproduct_id
    ) 
    ON itdd.m_product_id = ipp.m_product_id

    --temporal
    LEFT JOIN m_production mpp 
        ON mpp.ing_productionplan_id = ipp.ing_productionplan_id
    LEFT JOIN M_ProductionLine mppl 
        ON mppl.m_production_id = mpp.m_production_id 
        AND mp.m_product_id = mppl.m_product_id
    LEFT JOIN m_costdetail mcd 
        ON mcd.M_ProductionLine_id = mppl.M_ProductionLine_id

    JOIN ING_WorkOrder iwo 
        ON iwo.ING_ProductionPlan_ID = ipp.ING_ProductionPlan_ID 
        AND iwo.line = 10
    JOIN s_resource sr_iwo 
        ON sr_iwo.s_resource_id = iwo.s_resource_id
    --fin tmp

WHERE 
    (
        ipp.datepromised IS NOT NULL
        AND ipp.productionqty > 0
        AND ipp.isactive = 'Y'
        AND ipp.datefinish IS NOT NULL
        AND ipp.created >= '2025-01-01'

        --AND (
        --    (DATE(ipp.DateFinish) >= DATE($P{Fechai}) 
        --     AND DATE(ipp.DateFinish) <= DATE($P{Fechaf}))
        --    OR ($P{Fechai} = '') 
        --    OR $P{Fechaf} = ''
        --)
        --AND (ipp.C_BPartner_ID = $P{C_BPartner_ID} OR $P{C_BPartner_ID} = 0)
        --AND (ipp.M_Product_ID = $P{M_Product_ID} OR $P{M_Product_ID} = 0)
        --AND (itdd.iTOC_DieProduct_ID = $P{iTOC_DieProduct_ID} OR $P{iTOC_DieProduct_ID} = 0)
        --AND (imr.M_ProductRM_ID = $P{M_ProductRM_ID} OR $P{M_ProductRM_ID} = 0)
    )
    OR
    (
        -- OPs Bodega Producto Terminado solo MTA (producto terminado Activo nivel reabastecimiento >0)
        ipp.datepromised IS NULL
        AND ipp.productionqty > 0
        AND ipp.isactive = 'Y'
        AND ipp.datefinish IS NOT NULL
        AND (SELECT sis_flow_replenish_level(ipp.m_product_id, 1000141)) > 0
        AND ipp.created >= '2025-01-01'
        
        --AND (
        --    (DATE(ipp.DateFinish) >= DATE($P{Fechai}) 
        --     AND DATE(ipp.DateFinish) <= DATE($P{Fechaf}))
        --    OR ($P{Fechai} = '') 
        --    OR $P{Fechaf} = ''
        --)
        --AND (ipp.C_BPartner_ID = $P{C_BPartner_ID} OR $P{C_BPartner_ID} = 0)
        --AND (ipp.M_Product_ID = $P{M_Product_ID} OR $P{M_Product_ID} = 0)
        --AND (itdd.iTOC_DieProduct_ID = $P{iTOC_DieProduct_ID} OR $P{iTOC_DieProduct_ID} = 0)
        --AND (imr.M_ProductRM_ID = $P{M_ProductRM_ID} OR $P{M_ProductRM_ID} = 0)
    )

GROUP BY 
    col.description,
    itp.S_Resource_ID,
    imr.ing_qtyreceivedml,
    o.ad_client_id, 
    o.ad_org_id, 
    bp.name, 
    bp.taxid, 
    mp.value, 
    mp.name, 
    co.documentno, 
    uf.value, 
    ipp.documentno, 
    col.c_uom_id, 
    col.qtyordered, 
    col.toc_workordertype, 
    col.linenetamt, 
    ipp.datepromised, 
    mm.movementdate, 
    ipp.description, 
    itp.isstencil, 
    itp.dieno, 
    co.dateordered, 
    itp.cylinderno, 
    itp.rollwidth, 
    mp_material.value, 
    mp_material.name, 
    ipp.ing_productionplan_id, 
    imr.qtyplan, 
    cu.uomsymbol, 
    itp.isdie, 
    col.sis_datetemp, 
    co.poreference,
    srt2.name,
    sr2.name,
    uf.U_Resource_speed,
    imr.m_movement_id,
    mm.m_movement_id,
    itp.clicheexist,
    co.c_order_id,
    mp2.value, 
    mp2.name,
    mp3.value, 
    mp3.name,
    imr.ing_rcwidth,
    imr.m_productrm_id,
    itp.M_ProductRM2_ID,
    itf.M_ProductRM_ID,
    ipp.M_Product_ID,
    uf.name,
    --temporal
    mcd.currentcostprice,
    sr_iwo.name,
    mp4.value,
    mp4.name,
    mp5.value,
    mp5.name,
    mpc_mp.name,
    mpc2_mp.name 
    --fin tmp

ORDER BY 
    DateFinish,
    ipp.documentno ASC;




***************************************************************************

-- 2) Eficiencia por centro de trabajo
Reporte Ordenes Cumplidas (ccr_actual, velocidad_teorica, 
			velocidad_real, cantidad_planificada, 
			cantidad_producida, tiempo_real, 
			tiempo_teorico)
attachment:ML_OP_cumplida.jasper
dsh_op_cumplida

Reporte Recurso Actual Producción (porcentaje_total)
v_recurso_actual_v4

CREATE OR REPLACE VIEW adempiere.dsh_recurso_actual_v4 AS
 SELECT DISTINCT 
    ROW_NUMBER() OVER () AS dsh_recurso_actual_v4_id,
    pl.ad_client_id,
    pl.ad_org_id,
    pl.isactive,
    pl.createdby,
    pl.created,
    pl.updatedby,
    pl.updated,
    pl.documentno,
    pl.c_bpartner_id,
    pl.m_product_id,
    wo.ing_productionplan_id,
    wo.ing_workorder_id,
    wo.m_product_id AS productoid,
    wo.tocworkcenter,
    wo.datestart,
    wo.datefinish,
    pl.qtyplan,
    mp.c_uom_id,
    pl.datepromised,
    pl.orderreleased,
    pl.releasedate AS release_date,
    pl.u_family_id
   FROM ing_productionplan pl
     JOIN m_product mp ON mp.m_product_id = pl.m_product_id
     JOIN ing_workorder wo ON wo.ing_productionplan_id = pl.ing_productionplan_id
   WHERE pl.created >= '2025-01-01' 
  ORDER BY pl.datepromised DESC;


***************************************************************************

-- 3) Consumo y scrap de materia prima
Reporte control de balance MP (plan_de_cantidad, cantidad_liberada, 
			cantidad_usada, desperdicio, 
			costoactual, cant_sistematica),
sis_control_balance_mp

CREATE OR REPLACE VIEW adempiere.dsh_control_balance_mp AS
 SELECT 
    ROW_NUMBER() OVER () AS dsh_control_balance_mp_id,
    ip.ad_client_id,
    ip.ad_org_id,
    ip.createdby,
    ip.updated,
    ip.updatedby,
    ip.isactive,
    ip.created,
    ip.documentno,
    sr_iwo.name AS ccr_actual,
    mp.m_product_id,
    ip.c_bpartner_id,
    ip.productionqty,
    ip.qtyplan,
    mp.c_uom_id,
    im.qtyplan AS cant_sistematica,
    im.ing_qtyreceivedml AS cantidad_liberada,
    ip2.width,
    ip2.m_productrm_id,
    ip2.m_productrm1_id,
    ( SELECT sum(iwo_sub.ing_totalused) AS sum
           FROM ing_workorder iwo_sub
          WHERE iwo_sub.ing_productionplan_id = ip.ing_productionplan_id AND (iwo_sub.line = ANY (ARRAY[10::numeric, 20::numeric]))) AS cantidad_usada,
    iwo.qtyscrap,
    (( SELECT sum(iwo_sub.ing_totalused) AS sum
           FROM ing_workorder iwo_sub
          WHERE iwo_sub.ing_productionplan_id = ip.ing_productionplan_id AND (iwo_sub.line = ANY (ARRAY[10::numeric, 20::numeric])))) - COALESCE(im.qtyplan, 0::numeric) AS diferencia_ml_usados,
    im.qtyreject,
    round(im.ing_rcwidth / 1000::numeric * im.qtyplan * (( SELECT
                CASE
                    WHEN mpo.toc_grammage IS NOT NULL THEN mpo.toc_grammage
                    ELSE NULL::numeric
                END AS "case"
           FROM m_product_po mpo
          WHERE mpo.m_product_id = im.m_productrm_id AND mpo.iscurrentvendor = 'Y'::bpchar
          ORDER BY (
                CASE
                    WHEN mpo.toc_grammage IS NOT NULL THEN mpo.toc_grammage
                    ELSE NULL::numeric
                END)
         LIMIT 1)) / 1000::numeric, 2) AS kg_produccion,
    round(mcd.currentcostprice, 2) AS costoactual,
    ip.datefinish,
    date(ip.datepromised) AS fecha_prometida_op,
    ip.datedoc,
    COALESCE(( SELECT itdd_p_1.value
           FROM itoc_dependentdie itdd_1
             LEFT JOIN m_product itdd_p_1 ON itdd_p_1.m_product_id = itdd_1.itoc_dieproduct_id
          WHERE itdd_1.m_product_id = ip.m_product_id
          ORDER BY itdd_p_1.m_product_id DESC
         LIMIT 1), ''::character varying) AS troquel,
    ip2.rollwidth,
    round(ip2.rollwidth * COALESCE(im.qtyplan, 0::numeric) / 1000.0, 2) AS total_m2_programados,
    round(ip2.rollwidth * COALESCE(im.ing_qtyreceivedml, 0::numeric) / 1000.0, 2) AS total_m2_usados,
    round(ip2.rollwidth * ((( SELECT sum(iwo_sub.ing_totalused) AS sum
           FROM ing_workorder iwo_sub
          WHERE iwo_sub.ing_productionplan_id = ip.ing_productionplan_id AND (iwo_sub.line = ANY (ARRAY[10::numeric, 20::numeric])))) - COALESCE(im.qtyplan, 0::numeric)) / 1000.0, 2) AS diferencia_m2_usados,
    ip2.dieno,
        CASE
            WHEN "substring"(mpt.value::text, 1, 2) = ANY (ARRAY['T3'::text, 'T5'::text, 'T9'::text, 'T6'::text]) THEN 'Plano'::text
            ELSE
            CASE
                WHEN "substring"(mpt.value::text, 1, 1) = 'R'::text THEN 'No usa Troquel'::text
                ELSE 'Rotativo'::text
            END
        END AS troquel_val,
    fa.amtacctdr,
    co.priceactual
   FROM ing_productionplan ip
     LEFT JOIN m_product mp ON ip.m_product_id = mp.m_product_id
     JOIN ing_workorder iwo ON iwo.ing_productionplan_id = ip.ing_productionplan_id AND iwo.line = 10::numeric
     JOIN s_resource sr_iwo ON sr_iwo.s_resource_id = iwo.s_resource_id
     LEFT JOIN ing_materialrequest im ON im.ing_productionplan_id = ip.ing_productionplan_id
     LEFT JOIN itoc_product ip2 ON mp.m_product_id = ip2.m_product_id
     LEFT JOIN m_production mpp ON mpp.ing_productionplan_id = ip.ing_productionplan_id
     LEFT JOIN fact_acct fa ON fa.record_id = mpp.m_production_id
     LEFT JOIN m_productionline mppl ON mppl.m_production_id = mpp.m_production_id AND mp.m_product_id = mppl.m_product_id
     LEFT JOIN m_costdetail mcd ON mcd.m_productionline_id = mppl.m_productionline_id
     LEFT JOIN (itoc_dependentdie itdd
     LEFT JOIN m_product itdd_p ON itdd_p.m_product_id = itdd.itoc_dieproduct_id) ON itdd.m_product_id = ip.m_product_id
     LEFT JOIN c_orderline co ON co.c_orderline_id = ip.c_orderline_id
     JOIN m_product mpt ON mpt.m_product_id = itdd.itoc_dieproduct_id
  WHERE ip.isactive = 'Y'::bpchar AND ip.datefinish IS NOT NULL AND fa.ad_table_id = '325'::numeric AND fa.account_id = '1002779'::numeric
  AND ip.created >= '2025-01-01' 

  GROUP BY ip.documentno, co.priceactual, fa.amtacctdr, ip2.dieno, mpt.value, sr_iwo.name, mp.m_product_id, ip.c_bpartner_id, ip.productionqty, ip.qtyplan, mp.c_uom_id, im.qtyplan, im.ing_qtyreceivedml, im.ing_rcwidth, ip2.width, ip2.m_productrm_id, ip2.m_productrm1_id, iwo.qtyscrap, im.qtyreject, ip.ing_productionplan_id, im.m_productrm_id, ip.datepromised, (round(im.ing_rcwidth / 1000::numeric * im.qtyplan * (( SELECT
                CASE
                    WHEN mpo.toc_grammage IS NOT NULL THEN mpo.toc_grammage
                    ELSE NULL::numeric
                END AS "case"
           FROM m_product_po mpo
          WHERE mpo.m_product_id = im.m_productrm_id AND mpo.iscurrentvendor = 'Y'::bpchar
          ORDER BY (
                CASE
                    WHEN mpo.toc_grammage IS NOT NULL THEN mpo.toc_grammage
                    ELSE NULL::numeric
                END)
         LIMIT 1)) / 1000::numeric, 2)), (round(mcd.currentcostprice, 2)), ip.datefinish, ip2.rollwidth
  ORDER BY ip.datefinish, ip.documentno;


Liberación de materia prima (cantidad liberada, avance)
sis_liberacion_materia_prima_v4
dsh_liberacion_mp_v4

CREATE OR REPLACE VIEW adempiere.dsh_liberacion_mp_v4 AS
 SELECT 
    ROW_NUMBER() OVER () AS dsh_liberacion_mp_v4_id,
    ip.ad_client_id,
    ip.ad_org_id,
    ip.createdby,
    ip.updated,
    ip.updatedby,
    ip.isactive,
    ip.created,
    ip.ing_productionplan_id,
    ip.documentno,
        CASE
            WHEN ip.c_bpartner_id = 1012160::numeric AND ip.c_orderline_id IS NULL THEN 'MTA'::text
            ELSE 'MTO'::text
        END AS tipo_op,
    ir.s_resource_id,
    ir.line,
    ip.datedoc,
    calcular_fecha_liberacion_sugerida_v4(uf.u_time_buffer, ip.datepromised) AS fecha_liberacion_sugerida,
    mm.movementdate,
    ip.releasedate,
    ip.datepromised,
    ip.c_bpartner_id,
    im.m_productrm_id,
    im.m_productrm1_id,
    im.ing_rcwidth,
    im.qtyplan,
    ( SELECT sum(mai.value::numeric) AS sum
           FROM m_movementline ml
             JOIN m_attributeinstance mai ON mai.m_attributesetinstance_id = ml.m_attributesetinstance_id
          WHERE mai.m_attribute_id = 1000044::numeric AND ml.m_movement_id = mm.m_movement_id) AS cantidad_liberada,
        CASE
            WHEN ip.datefinish IS NOT NULL THEN 'FINALIZADO'::text
            ELSE 'ABIERTO'::text
        END AS estado,
        CASE
            WHEN ip.isvalidateonly = 'Y'::bpchar THEN 'Si'::text
            ELSE 'No'::text
        END AS isvalidateonly,
        CASE
            WHEN ip.orderreleased = 'Y'::bpchar THEN 'Si'::text
            ELSE 'No'::text
        END AS orderreleased,
    ip.datefinish,
    ip.m_product_id,
        CASE
            WHEN ip.datefinish IS NOT NULL THEN
            CASE
                WHEN ip.datepromised IS NULL THEN NULL::text
                WHEN (ip.datepromised::timestamp with time zone - (uf.u_time_buffer + uf.u_standardtime) + '1 day'::interval) > ip.datefinish THEN 'Celeste'::text
                WHEN (round(100::numeric / (uf.u_time_buffer + uf.u_standardtime), 2) * EXTRACT(day FROM ip.datefinish - (ip.datepromised::timestamp with time zone - (uf.u_time_buffer + uf.u_standardtime) + '1 day'::interval))) <= 33.33 THEN 'Verde'::text
                WHEN (round(100::numeric / (uf.u_time_buffer + uf.u_standardtime), 2) * EXTRACT(day FROM ip.datefinish - (ip.datepromised::timestamp with time zone - (uf.u_time_buffer + uf.u_standardtime) + '1 day'::interval))) <= 66.67 THEN 'Amarrillo'::text
                WHEN (round(100::numeric / (uf.u_time_buffer + uf.u_standardtime), 2) * EXTRACT(day FROM ip.datefinish - (ip.datepromised::timestamp with time zone - (uf.u_time_buffer + uf.u_standardtime) + '1 day'::interval))) <= 100::numeric THEN 'Rojo'::text
                ELSE 'Negro'::text
            END
            ELSE
            CASE
                WHEN ip.datepromised IS NULL THEN NULL::text
                WHEN (ip.datepromised::timestamp with time zone - (uf.u_time_buffer + uf.u_standardtime) + '1 day'::interval) > CURRENT_DATE THEN 'Celeste'::text
                WHEN (round(100::numeric / (uf.u_time_buffer + uf.u_standardtime), 2) * EXTRACT(day FROM CURRENT_DATE::timestamp without time zone - (ip.datepromised::timestamp with time zone - (uf.u_time_buffer + uf.u_standardtime) + '1 day'::interval))) <= 33.33 THEN 'Verde'::text
                WHEN (round(100::numeric / (uf.u_time_buffer + uf.u_standardtime), 2) * EXTRACT(day FROM CURRENT_DATE::timestamp without time zone - (ip.datepromised::timestamp with time zone - (uf.u_time_buffer + uf.u_standardtime) + '1 day'::interval))) <= 66.67 THEN 'Amarrillo'::text
                WHEN (round(100::numeric / (uf.u_time_buffer + uf.u_standardtime), 2) * EXTRACT(day FROM CURRENT_DATE::timestamp without time zone - (ip.datepromised::timestamp with time zone - (uf.u_time_buffer + uf.u_standardtime) + '1 day'::interval))) <= 100::numeric THEN 'Rojo'::text
                ELSE 'Negro'::text
            END
        END AS color,
    round(100::numeric / (uf.u_time_buffer + uf.u_standardtime), 2) * EXTRACT(day FROM CURRENT_DATE::timestamp without time zone - (ip.datepromised::timestamp with time zone - (uf.u_time_buffer + uf.u_standardtime) + '1 day'::interval)) AS porcentaje_total,
        CASE
            WHEN mm.docstatus = 'CO'::bpchar THEN 'Si'::text
            ELSE 'No'::text
        END AS materia_prima_liberada,
    ip.qtyplan AS plan_cantidad,
    ip.productionqty,
        CASE
            WHEN ip.datefinish IS NOT NULL AND ip.datepromised IS NOT NULL THEN EXTRACT(day FROM date_trunc('day'::text, ip.datefinish) - date_trunc('day'::text, ip.datepromised))
            ELSE NULL::numeric
        END AS diferencia_dias,
    ip2.dieno,
    ip2.rollwidth,
    date_trunc('day'::text, ip.datefinish) AS fecha_terminacion_dias,
    mp.c_uom_id AS unidad_medida,
    mp.c_uom_id,
    ip2.u_family_id,
    ip.isnotacording,
    ip2.clicheexist,
    col.linenetamt,
    co.documentno AS documentno_ov,
    ip2.cylinderno,
    calcular_fecha_entrega(ip.datepromised) AS fecha_entrega,
    ip.reasondelay,
    calculos.dias_habiles,
    calculos.fecha_intermedia,
    im.ing_qtyreceivedml,
        CASE
            WHEN "substring"(mpt.value::text, 1, 2) = ANY (ARRAY['T3'::text, 'T5'::text, 'T9'::text, 'T6'::text]) THEN 'Plano'::text
            ELSE
            CASE
                WHEN "substring"(mpt.value::text, 1, 1) = 'R'::text THEN 'No usa Troquel'::text
                ELSE 'Rotativo'::text
            END
        END AS troquel,
    itp.advancedesign,
    ip.reasondelay_release,
    im.m_productrm2_id
   FROM ing_productionplan ip
     JOIN itoc_product itp ON itp.m_product_id = ip.m_product_id
     LEFT JOIN itoc_dependentdie idd ON idd.m_product_id = itp.m_product_id
     LEFT JOIN m_product mpt ON mpt.m_product_id = idd.itoc_dieproduct_id
     LEFT JOIN c_orderline col ON ip.c_orderline_id = col.c_orderline_id
     LEFT JOIN c_order co ON col.c_order_id = co.c_order_id
     LEFT JOIN u_family uf ON ip.u_family_id = uf.u_family_id
     LEFT JOIN itoc_route ir ON uf.u_family_id = ir.u_family_id
     LEFT JOIN ing_materialrequest im ON ip.ing_productionplan_id = im.ing_productionplan_id
     LEFT JOIN m_movement mm ON im.ing_materialrequest_id = mm.ing_materialrequest_id
     LEFT JOIN m_product mp ON ip.m_product_id = mp.m_product_id
     LEFT JOIN itoc_product ip2 ON mp.m_product_id = ip2.m_product_id
     LEFT JOIN LATERAL ( SELECT count(*) AS dias_habiles,
            max(
                CASE
                    WHEN sub.rn::numeric = ceil(sub.total::numeric / 2.0) THEN sub.day
                    ELSE NULL::timestamp with time zone
                END) AS fecha_intermedia
           FROM ( SELECT g.day,
                    row_number() OVER (ORDER BY g.day) AS rn,
                    count(*) OVER () AS total
                   FROM generate_series(ip.created::date::timestamp with time zone, ip.datepromised::date::timestamp with time zone, '1 day'::interval) g(day)
                  WHERE EXTRACT(isodow FROM g.day) < 6::numeric AND NOT (EXISTS ( SELECT 1
                           FROM c_nonbusinessday nb
                          WHERE nb.date1 = g.day))) sub) calculos ON true
  WHERE ip.isactive = 'Y'::bpchar AND ir.line = 10::numeric
  AND ip.created >= '2025-01-01' 
  
  ORDER BY ip.documentno DESC;

***************************************************************************

-- 4) Avance de órdenes (backlog)
Reporte de avance producción (porcentaje_avance),
sis_reporte_avance_produccion

CREATE OR REPLACE VIEW adempiere.dsh_reporte_avance_produccion AS
 SELECT
    ROW_NUMBER() OVER () AS dsh_reporte_avance_produccion_id,    
    ip.ad_client_id,
    ip.ad_org_id,
    ip.createdby,
    ip.updated,
    ip.updatedby,
    ip.isactive,
    ip.created,
    ip.documentno,
    ip.c_bpartner_id,
    ip.m_product_id,
    ip.qtyplan,
    iw.s_resource_id,
    ip.datepromised,
    calculo_porcentaje_avance(ip.ing_productionplan_id::bigint) AS porcentaje_avance,
        CASE
            WHEN ip.datefinish IS NOT NULL THEN
            CASE
                WHEN ip.datepromised IS NULL THEN NULL::text
                WHEN (ip.datepromised::timestamp with time zone - (uf.u_time_buffer + uf.u_standardtime)::double precision * '01:00:00'::interval + '1 day'::interval) > ip.datefinish THEN 'Celeste'::text
                WHEN (round(100::numeric / (uf.u_time_buffer + uf.u_standardtime), 2) * EXTRACT(day FROM ip.datefinish::timestamp with time zone - (ip.datepromised::timestamp with time zone - (uf.u_time_buffer + uf.u_standardtime)::double precision * '01:00:00'::interval + '1 day'::interval))) <= 33.33 THEN 'Verde'::text
                WHEN (round(100::numeric / (uf.u_time_buffer + uf.u_standardtime), 2) * EXTRACT(day FROM ip.datefinish::timestamp with time zone - (ip.datepromised::timestamp with time zone - (uf.u_time_buffer + uf.u_standardtime)::double precision * '01:00:00'::interval + '1 day'::interval))) <= 66.67 THEN 'Amarillo'::text
                WHEN (round(100::numeric / (uf.u_time_buffer + uf.u_standardtime), 2) * EXTRACT(day FROM ip.datefinish::timestamp with time zone - (ip.datepromised::timestamp with time zone - (uf.u_time_buffer + uf.u_standardtime)::double precision * '01:00:00'::interval + '1 day'::interval))) <= 100::numeric THEN 'Rojo'::text
                ELSE 'Negro'::text
            END
            ELSE
            CASE
                WHEN ip.datepromised IS NULL THEN NULL::text
                WHEN (ip.datepromised::timestamp with time zone - (uf.u_time_buffer + uf.u_standardtime)::double precision * '01:00:00'::interval + '1 day'::interval) > CURRENT_DATE THEN 'Celeste'::text
                WHEN (round(100::numeric / (uf.u_time_buffer + uf.u_standardtime), 2) * EXTRACT(day FROM CURRENT_DATE::timestamp without time zone::timestamp with time zone - (ip.datepromised::timestamp with time zone - (uf.u_time_buffer + uf.u_standardtime)::double precision * '01:00:00'::interval + '1 day'::interval))) <= 33.33 THEN 'Verde'::text
                WHEN (round(100::numeric / (uf.u_time_buffer + uf.u_standardtime), 2) * EXTRACT(day FROM CURRENT_DATE::timestamp without time zone::timestamp with time zone - (ip.datepromised::timestamp with time zone - (uf.u_time_buffer + uf.u_standardtime)::double precision * '01:00:00'::interval + '1 day'::interval))) <= 66.67 THEN 'Amarillo'::text
                WHEN (round(100::numeric / (uf.u_time_buffer + uf.u_standardtime), 2) * EXTRACT(day FROM CURRENT_DATE::timestamp without time zone::timestamp with time zone - (ip.datepromised::timestamp with time zone - (uf.u_time_buffer + uf.u_standardtime)::double precision * '01:00:00'::interval + '1 day'::interval))) <= 100::numeric THEN 'Rojo'::text
                ELSE 'Negro'::text
            END
        END AS color,
    CURRENT_DATE AS fecha_actual
   FROM ing_productionplan ip
     LEFT JOIN u_family uf ON ip.u_family_id = uf.u_family_id
     LEFT JOIN ing_workorder iw ON iw.ing_productionplan_id = ip.ing_productionplan_id
  WHERE ip.isactive = 'Y'::bpchar AND iw.line = (( SELECT
                CASE
                    WHEN count(*) FILTER (WHERE iw_sub.isworkreleased = 'Y'::bpchar) > 0 THEN ( SELECT min(iw_sub_1.line) AS min
                       FROM ing_workorder iw_sub_1
                      WHERE iw_sub_1.ing_productionplan_id = ip.ing_productionplan_id AND iw_sub_1.isworkreleased = 'Y'::bpchar)
                    WHEN sum(
                    CASE
                        WHEN iw_sub.datestart IS NOT NULL AND iw_sub.datefinish IS NOT NULL THEN 1
                        ELSE 0
                    END) = count(*) THEN max(iw_sub.line)
                    ELSE min(iw_sub.line)
                END AS min
           FROM ing_workorder iw_sub
          WHERE iw_sub.ing_productionplan_id = ip.ing_productionplan_id))
  AND ip.created >= '2025-01-01' 
  ORDER BY ip.documentno DESC;


Reporte Ordenes de Producción (plandecantidad),
ns_rp_ordenesproduccion
dsh_rp_ordenesproduccion

Reporte Ordenes Cumplidas (cantidad_producida)
attachment:ML_OP_cumplida.jasper
dsh_OP_cumplida



***************************************************************************

-- 5) Estado en tiempo real de máquinas
Reporte Recurso Actual Producción (resource, Document No, 
				producto, cantidad_producida, 
				plan_de_cantidad, porcentaje_total, 
				velocidad_m_minutos, duracion_h, 
				numero_cilindro)
v_recurso_actual_v4
dsh_recurso_actual_v4


Visualización recurso actual v9(resource, Document No, 
				producto, cantidad_producida, 
				plan_de_cantidad, porcentaje_total, 
				velocidad_m_minutos, duracion_h, 
				numero_cilindro)
sis_visualizacion_recurso_actual_V12

CREATE OR REPLACE VIEW adempiere.dsh_visualizacion_recurso_actual_V12 AS
 SELECT DISTINCT 
    ROW_NUMBER() OVER () AS dsh_visualizacion_recurso_actual_V12_id,
    pl.ad_client_id,
    pl.ad_org_id,
    pl.isactive,
    pl.createdby,
    pl.created,
    pl.updatedby,
    pl.updated,
    pl.documentno,
    ir.line,
    ir.s_resource_id,
    pl.c_bpartner_id,
    pl.m_product_id,
    pl.qtyplan,
    mp.c_uom_id,
    pl.datepromised,
        CASE
            WHEN (pl.datepromised::timestamp with time zone - (uf.u_time_buffer + uf.u_standardtime) + '1 day'::interval) > CURRENT_DATE THEN 'Celeste'::text
            WHEN (round(100::numeric / (uf.u_time_buffer + uf.u_standardtime), 2) * EXTRACT(day FROM CURRENT_DATE::timestamp without time zone - (pl.datepromised::timestamp with time zone - (uf.u_time_buffer + uf.u_standardtime) + '1 day'::interval))) <= 33.33 THEN 'Verde'::text
            WHEN (round(100::numeric / (uf.u_time_buffer + uf.u_standardtime), 2) * EXTRACT(day FROM CURRENT_DATE::timestamp without time zone - (pl.datepromised::timestamp with time zone - (uf.u_time_buffer + uf.u_standardtime) + '1 day'::interval))) <= 66.67 THEN 'Amarrillo'::text
            WHEN (round(100::numeric / (uf.u_time_buffer + uf.u_standardtime), 2) * EXTRACT(day FROM CURRENT_DATE::timestamp without time zone - (pl.datepromised::timestamp with time zone - (uf.u_time_buffer + uf.u_standardtime) + '1 day'::interval))) <= 100::numeric THEN 'Rojo'::text
            ELSE 'Negro'::text
        END AS color,
    round(100::numeric / (uf.u_time_buffer + uf.u_standardtime), 2) * EXTRACT(day FROM CURRENT_DATE::timestamp without time zone - (pl.datepromised::timestamp with time zone - (uf.u_time_buffer + uf.u_standardtime) + '1 day'::interval)) AS porcentaje_total,
    mr.qtyplan AS cantidad_m,
    mm.movementdate AS fecha_movimiento,
    pl.releasedate AS release_date,
    ip.cylinderno AS numero_cilindro,
    pl.u_family_id,
    ir.toc_speed AS velocidad_m_minutos,
        CASE
            WHEN ir.toc_speed IS NOT NULL AND ir.toc_speed <> 0::numeric THEN round(mr.qtyplan / ir.toc_speed / 60.0, 4)
            ELSE 0::numeric
        END AS duracion_h,
    pl.orderreleased
   FROM ing_productionplan pl
     JOIN ing_materialrequest mr ON mr.ing_productionplan_id = pl.ing_productionplan_id
     JOIN m_product mp ON mp.m_product_id = pl.m_product_id
     JOIN u_family uf ON uf.u_family_id = pl.u_family_id
     JOIN itoc_route ir ON ir.u_family_id = uf.u_family_id
     JOIN itoc_product ip ON ip.m_product_id = mp.m_product_id
     JOIN m_movement mm ON mm.ing_materialrequest_id = mr.ing_materialrequest_id
  WHERE pl.datedoc IS NOT NULL AND pl.datefinish IS NULL AND pl.datepromised IS NOT NULL AND pl.isactive = 'Y'::bpchar
  AND pl.created >= '2025-01-01'
  ORDER BY pl.datepromised DESC;
  

***************************************************************************

-- 6) Paros por recurso y motivo
REPORTE DE PAROS POR ORDEN DE PRODUCCIÓN (Recurso, Motivo, 
		Parada, Fecha Inicio, 
		Fecha Fin, Hora Inicio, 
		Hora Fin, Diferencia Horas),
ns_reporteparosOP5

CREATE OR REPLACE VIEW adempiere.dsh_reporteparosOP5 AS
 SELECT
     ROW_NUMBER() OVER () AS dsh_reporteparosOP5_id,
    ipp.ing_productionplan_id,
    ipp.c_bpartner_id,
    ipp.m_product_id,
    iwo.s_resource_id,
    iws.ing_stopreason_id,
    iws.description,
    iws.ad_client_id,
    iwo.updatedby,
    ipp.documentno,
    iws.isactive
   FROM ing_wostoplog iws
     JOIN ing_workorder iwo ON iwo.ing_workorder_id = iws.ing_workorder_id
     JOIN ing_productionplan ipp ON ipp.ing_productionplan_id = iwo.ing_productionplan_id
   WHERE ipp.created >= '2025-01-01';


Reporte Recurso Actual Producción (porcentaje_total)
v_recurso_actual_v4
dsh_recurso_actual_v4

***************************************************************************

-- 7) Uso de troqueles por orden
sis_itoc_troqueles (O.P, SKU, Metros Lin.,Troquel Usado, Material 1/2),

CREATE OR REPLACE VIEW adempiere.dsh_itoc_troqueles AS
 SELECT 
    ROW_NUMBER() OVER () AS dsh_itoc_troqueles_id, 
    ipp.ad_client_id,
    ipp.ad_org_id,
    ipp.ing_productionplan_id,
    ipp.c_bpartner_id,
    ipp.m_product_id,
    ipp.u_family_id,
    ipp.documentno,
    bp.name AS cliente,
    mp.value AS product_value,
    ipp.datestartplan AS fecha_inicio_op,
    round(imr.qtyplan, 2) AS metros_lineales,
    ipp.datedoc,
    uf.name AS familia,
    mp_troquel.value AS troquel,
    itdd.itoc_dieproduct_id,
    mp.name AS product_nombre,
    uf.value AS familia_value,
    mp_troquel.name AS troquel_name,
    ipp.datefinish,
    ipp.productionqty,
    ipp.isactive
   FROM ing_productionplan ipp
     JOIN c_bpartner bp ON bp.c_bpartner_id = ipp.c_bpartner_id
     JOIN m_product mp ON mp.m_product_id = ipp.m_product_id
     LEFT JOIN ing_materialrequest imr ON imr.ing_productionplan_id = ipp.ing_productionplan_id
     LEFT JOIN u_family uf ON uf.u_family_id = ipp.u_family_id
     LEFT JOIN itoc_product itp ON itp.m_product_id = ipp.m_product_id
     LEFT JOIN itoc_dependentdie itdd ON itdd.m_product_id = itp.m_product_id
     LEFT JOIN m_product mp_troquel ON mp_troquel.m_product_id = itdd.itoc_dieproduct_id
   WHERE ipp.created >= '2025-01-01';
   

Reporte Ordenes Cumplidas (para agregar tiempos y scrap)
attachment:ML_OP_cumplida.jasper
sdh_op_cumplida


***************************************************************************

-- 8) Duración de operaciones
Reporte control de tiempos producción(Fecha Inicio, Fecha Terminación, horas_diferencia),
sis_control_tiempos_produccion

Reporte Ordenes de Trabajo (para nombre de operación)
sis_reporte_ordenes_trabajo
dsh_reporte_ordenes_trabajo

CREATE OR REPLACE VIEW adempiere.dsh_reporte_ordenes_trabajo AS 

SELECT
    ROW_NUMBER() OVER () AS dsh_reporte_ordenes_trabajo_id,
    ip.ad_client_id,
    ip.ad_org_id,
    ip.isactive,
    ip.created,
    ip.createdby,
    ip.updated,
    ip.updatedby,
    ip.ing_productionplan_id,
    ip.documentno,
    ip.c_bpartner_id,
    iw.tocworkcenter,
    iw.s_resource_id,
    iw.datestart,
    iw.datefinish,
    im.ing_rcwidth,
    im.qtyplan,
    im.ing_qtyreceivedml,
    ip.datedoc,
    ip.datepromised,
    iw.datestart::date AS fecha_inicio,
    to_char(iw.datestart, 'HH24:MI:SS'::text) AS hora_inicio,
    iw.datefinish::date AS fecha_fin,
    to_char(iw.datefinish, 'HH24:MI:SS'::text) AS hora_fin,
    ip.u_family_id,
    iw.isworkfinish,
    iw.isworkstarted,
    ip.m_product_id,
        CASE
            WHEN ip.datefinish IS NOT NULL THEN 'FINALIZADO'::text
            ELSE 'ABIERTO'::text
        END AS estado,
    iw.line
   FROM adempiere.ing_productionplan ip
     LEFT JOIN adempiere.ing_workorder iw ON ip.ing_productionplan_id = iw.ing_productionplan_id
     LEFT JOIN adempiere.ing_materialrequest im ON im.ing_productionplan_id = ip.ing_productionplan_id;
     
   WHERE ip.created >= '2025-01-01'


***************************************************************************

-- 9) Capacidad de carga general
Reporte Ordenes de Producción
ns_rp_ordenesproduccion
dsh_rp_ordenesproduccion


Reporte Ordenes de Trabajo para planificar tiempos;
sis_reporte_ordenes_trabajo
dsh_reporte_ordenes_trabajo


Reporte Ordenes Cumplidas para duraciones reales
attachment:ML_OP_cumplida.jasper
dsh_op_cumplida



***************************************************************************

-- 10) Inventario de órdenes en cola
sis_iToc_Orders_Pendings (NUMERO DE OP, Fecha Prometida OP, 
			# BUFFER, CLIENTE, 
			M. LINEALES, CANTIDAD A PRODUCIR, 
			Recurso, Familia)
attachment:ML_OP.jasper
dsh_op

CREATE OR REPLACE VIEW adempiere.dsh_op AS
SELECT
    ROW_NUMBER() OVER () AS dsh_op_id,
    o.ad_client_id,
    o.ad_org_id,
    ipp.documentno AS numero_op,
    --substr(mp.value::text, 5, length(mp.value::text)) AS numero_buffer,
    mp.value as numero_buffer,
    replace(substr(bp.name::text, 1, 48), ','::text, ''::text) AS cliente,
    bp.taxid AS ruc,
    replace(replace(substr(mp.name::text, 1, 49), ';'::text, ''::text), ','::text, ''::text) AS nombreproducto,
    case when ipp.c_orderline_id is not null then co.documentno else replace(replace(replace(replace(replace(ipp.help,'
    ',' '),',',' '),';',' '),'
    ',''),'
    ','')
    end as Orden_Venta,
    COALESCE((mp_material.value::text || '_'::text) || mp_material.name::text,'') AS material_1,
    COALESCE( (mp2.value::text || '_'::text) || mp2.name::text,'') AS material_2,
    COALESCE((mp3.value::text || '_'::text) || mp3.name::text,'') AS material_3,
    ipp.datedoc as fecha_emision_op,
    replace(replace(mp.name, ';',' '), ',',' ') AS descripcion_producto,
    imr.ing_rcwidth as ancho_material,
    imr.qtyplan as metros_lineales,
    COALESCE(( SELECT itdd_p.value
		FROM adempiere.itoc_dependentdie itdd
		LEFT JOIN adempiere.m_product itdd_p ON itdd_p.m_product_id = itdd.itoc_dieproduct_id
		WHERE itdd.m_product_id = ipp.m_product_id
		ORDER BY itdd_p.m_product_id DESC
		LIMIT 1),'') AS troquel,

    ipp.qtyplan as cantidad_a_producir_op,
    ROUND(CASE WHEN ipp.c_orderline_id IS NULL then ipp.qtyplan
    ELSE
        CASE
            WHEN col.c_uom_id = 1000038::numeric THEN ( SELECT
                    CASE cuo.c_uom_id
                        WHEN 1000041 THEN 1--round(col.qtyordered / cuo.multiplyrate, 2)
                        WHEN 1000042 THEN 2--round(col.qtyordered / cuo.multiplyrate, 2)
                        ELSE NULL::numeric
                    END AS "case"
               FROM adempiere.c_uom_conversion cuo
              WHERE cuo.c_uom_to_id = col.c_uom_id
              ORDER BY (
                    CASE cuo.c_uom_id
                        WHEN 1000041 THEN 3--round(col.qtyordered / cuo.multiplyrate, 2)
                        WHEN 1000042 THEN 4--round(col.qtyordered / cuo.multiplyrate, 2)
                        ELSE NULL::numeric
                    END) DESC
             LIMIT 1)
            ELSE round(col.qtyordered, 2)
        END
    END,2) AS qty_ord,
    uf.value AS famiily,
        CASE
            WHEN col.toc_workordertype IS NOT NULL THEN col.toc_workordertype
            ELSE 'STANDARD'::character varying
        END AS toc_workordertype,

        CASE
            WHEN ipp.c_orderline_id IS NOT NULL THEN round(col.linenetamt, 2)
            ELSE 0::numeric
        END AS netoline,

    CASE WHEN imr.m_movement_id IS NOT NULL THEN
	(SELECT immi.updated from adempiere.ING_MaterialMovementInfo immi where immi.m_movement_id=mm.m_movement_id
	ORDER BY immi.updated desc limit 1)
    ELSE
	mm.movementdate
    END AS fecha_liberacion,

    CASE WHEN ipp.help IS NOT NULL AND (ipp.help ilike '%onfirma%' OR col.description ilike '%onfirma%') THEN 'CONFIRMADO'
    ELSE (SELECT coalesce(col2.description,'') FROM adempiere.c_order co2
		JOIN adempiere.c_orderline col2 on col2.c_order_id=co2.c_order_id
	WHERE co2.issotrx='N' AND SUBSTRING(ipp.help,1,9)=co2.documentno)
    END AS descripcionlineaov,
    imr.ing_qtyreceivedml as qtyinternaluse,
    itp.ClicheExist AS existeclishe,

    CASE WHEN ipp.c_orderline_id IS NOT NULL THEN date(co.dateordered)
    ELSE
	(SELECT date(co2.dateordered) FROM adempiere.c_order co2
		JOIN adempiere.c_orderline col2 on col2.c_order_id=co2.c_order_id
	WHERE co2.issotrx='N' AND SUBSTRING(ipp.help,1,9)=co2.documentno order by 1 limit 1)
    END ::character varying AS fechadeorden,

    date(ipp.DatePromised) AS datepromised,
    co.poreference,
    itp.rollwidth AS anchoproducto

    --para búusqueda por fechas,materiales,producto terminado, y troquel
    ,ipp.DateFinish,
    --ipp.DatePromised,
    ipp.DateDoc,
    --material1,material2,material3
    imr.M_ProductRM_ID AS imr_M_ProductRM_ID, --buscar
    itp.M_ProductRM2_ID,
    itf.M_ProductRM_ID AS itf_M_ProductRM_ID,
    --producto terminado
    ipp.M_Product_ID
    --troquel

    ,itdd.iTOC_DieProduct_ID
    ,1 as op_orden
    ,sr2.name as recurso,
    uf.name as familiaa,
    ipp.isactive
    FROM adempiere.ing_productionplan ipp
    JOIN adempiere.c_bpartner bp ON bp.c_bpartner_id = ipp.c_bpartner_id
    JOIN adempiere.m_product mp ON mp.m_product_id = ipp.m_product_id
    JOIN adempiere.c_uom cu ON cu.c_uom_id = mp.c_uom_id
    JOIN adempiere.u_family uf ON uf.u_family_id = ipp.u_family_id
    LEFT JOIN adempiere.c_orderline col ON col.c_orderline_id = ipp.c_orderline_id
    LEFT JOIN adempiere.c_order co ON co.c_order_id = col.c_order_id
    JOIN adempiere.ad_org o ON o.ad_org_id = ipp.ad_org_id
    LEFT JOIN adempiere.ing_materialrequest imr ON imr.ing_productionplan_id = ipp.ing_productionplan_id
    LEFT JOIN adempiere.m_movement mm ON mm.m_movement_id = imr.m_movement_id
    LEFT JOIN adempiere.m_movementline mml ON mml.m_movement_id = mm.m_movement_id
    LEFT JOIN adempiere.itoc_product itp ON itp.m_product_id = mp.m_product_id
    LEFT JOIN adempiere.s_resource sr2 ON sr2.s_resource_id = itp.s_resource_id
    LEFT JOIN adempiere.s_resourcetype srt2 ON srt2.s_resourcetype_id = sr2.s_resourcetype_id
    LEFT JOIN adempiere.m_product mp_material ON mp_material.m_product_id = imr.m_productrm_id
    LEFT JOIN adempiere.m_product mp2 on mp2.m_product_id=itp.M_ProductRM2_ID
    LEFT JOIN adempiere.itoc_productfinish itf on itf.m_product_id=itp.m_product_id and itf.iTOC_Finish_ID in (1000001,1000002,1000007,1000008,1000012) --LAMINADO, PLASTIFICADO, COLD FOIL, Hot Foil,plastificado mate
    LEFT JOIN adempiere.itoc_finish pfin on pfin.itoc_finish_id = itf.itoc_finish_id and pfin.iTOC_Finish_ID in (1000001,1000002,1000007,1000008,1000012) --LAMINADO, PLASTIFICADO, COLD FOIL, Hot Foil,pĺastificado mate
    LEFT JOIN adempiere.m_product mp3 on itf.M_ProductRM_ID=mp3.M_Product_ID
    --troquel
    LEFT JOIN (adempiere.itoc_dependentdie itdd
    LEFT JOIN adempiere.m_product itdd_p ON itdd_p.m_product_id = itdd.itoc_dieproduct_id
    ) on itdd.m_product_id = ipp.m_product_id


    WHERE
    --ipp.datepromised is not null and
    ipp.productionqty=0
    AND ipp.isactive='Y'
    AND ipp.datefinish is null
    --AND ipp.documentno='1000311' --'1000268' --'1000311'
    --and (ipp.C_BPartner_ID=$P{C_BPartner_ID} or $P{C_BPartner_ID}=0)
    --and (ipp.M_Product_ID=$P{M_Product_ID} or $P{M_Product_ID}=0)
    --and (itdd.iTOC_DieProduct_ID=$P{iTOC_DieProduct_ID} or $P{iTOC_DieProduct_ID}=0)
    --and (imr.M_ProductRM_ID=$P{M_ProductRM_ID} or $P{M_ProductRM_ID}=0)
    --and ((date(ipp.datedoc)>=date($P{Fechai}) and date(ipp.datedoc)<=date($P{Fechaf})) or ($P{Fechai} ='') or $P{Fechaf}='')

    GROUP BY col.description,
    itp.S_Resource_ID,
    imr.ing_qtyreceivedml,
    o.ad_client_id, 
    o.ad_org_id, 
    bp.name, 
    bp.taxid, 
    mp.value, 
    mp.name, 
    co.documentno, 
    uf.value, 
    ipp.documentno, 
    col.c_uom_id, 
    col.qtyordered, 
    col.toc_workordertype, 
    col.linenetamt, 
    ipp.datepromised, 
    mm.movementdate, 
    ipp.description, 
    itp.isstencil, 
    itp.dieno, 
    co.dateordered, 
    itp.cylinderno, 
    itp.rollwidth, 
    mp_material.value, 
    mp_material.name, 
    ipp.ing_productionplan_id, 
    imr.qtyplan, 
    cu.uomsymbol, 
    itp.isdie, 
    col.sis_datetemp, 
    co.poreference,
    srt2.name,sr2.name,
    uf.U_Resource_speed,
    imr.m_movement_id,
    mm.m_movement_id,
    itp.clicheexist,
    co.c_order_id,
    mp2.value,mp2.name,
    mp3.value,mp3.name,
    imr.ing_rcwidth,
    imr.m_productrm_id,
    itp.M_ProductRM2_ID,
    itf.M_ProductRM_ID,
    ipp.M_Product_ID,
    itdd.iTOC_DieProduct_ID,
    recurso,
    familiaa
    
    ORDER BY numero_op,ipp.datepromised





***************************************************************************

/* -------------------- Vistas base requeridas -------------------- */

2. Mantenimiento
***************************************************************************

-- 1) Paros por motivo y duración
ns_reporteparosOP5 (Recurso, Motivo Parada, Fecha Inicio, Hora Inicio, Fecha Fin, Hora Fin, Diferencia Horas)
dsh_reporteparosOP5

***************************************************************************

-- 2) Alertas de fallas críticas
ns_reporteparosOP5 (Duraciones de paros)
dsh_reporteparosOP5

criterios de umbral se definen manualmente

***************************************************************************

-- 3) Preventivas vs Correctivas por activo
No cubierto


***************************************************************************

-- 4) Alertas de inspecciones preventivas perdidas
No cubierto

***************************************************************************

-- 5) Duración de reparaciones (MTTR)
ns_reporteparosOP5 (duración de paros)
dsh_reporteparosOP5


***************************************************************************

/* -------------------- Vistas base requeridas -------------------- */

3. Inventarios y Abastecimiento
***************************************************************************

-- 1) Valor de inventario por categoría
REVISAR PROCESO
Reporte Valor de Inventario (Código, Nombre, Categoria, SubCategoria, Cantidad en Existencia, Costo)
org.compiere.process.InventoryValue
RV_T_InventoryValue
T_InventoryValue


***************************************************************************

-- 2) Rotación de inventarios
Detalle Inventario uso Interno (Cantidad utilizada, producto),
rv_m_inventoryinternal
dsh_m_inventoryinternal

CREATE OR REPLACE VIEW adempiere.dsh_m_inventoryinternal AS
 SELECT 
    ROW_NUMBER() OVER () AS dsh_m_inventoryinternal_id,
    i.ad_org_id,
    i.ad_client_id,
    i.m_inventory_id,
    i.created,
    i.updated,
    u.c_uom_id,
    i.description,
    i.movementdate,
    il.description AS descriptionline,
    pc.m_product_category_id,
    pc.name,
    d.c_doctype_id,
    w.m_warehouse_id,
    p.m_product_id,
    (p.value::text || '-'::text) || p.name::text AS producto,
    il.c_charge_id,
    il.qtycount,
    i.docstatus,
    il.qtyinternaluse AS cantidad_uso_interno,
    itp.advancedesign AS avance,
    itp.widthdesign AS ancho,
    itp.stikerproductionno AS etiqueta_fila_produccion,
    itp.stickerno AS etiqueta_rollo,
    itp.rollwidth AS ancho_rollo,
    itp.gapwidth AS ancho_gap,
    itp.gapadvance AS avance_gap,
    itp.m_productrm_id,
    m_prima.value AS m_prima_value,
    m_prima.name AS m_prima_name,
    il.m_attributesetinstance_id,
    il.qtybook,
        CASE
            WHEN (il.qtybook - il.qtycount) < 0::numeric THEN 'Sobrante'::text
            ELSE
            CASE
                WHEN (il.qtybook - il.qtycount) > 0::numeric THEN 'Faltante'::text
                ELSE 'Sin Novedad'::text
            END
        END AS resultados,
    il.qtybook - il.qtycount AS diferencias,
    sis_costo_fecha(il.m_product_id, date(i.movementdate)) AS costo_unitario,
    sis_costo_fecha(il.m_product_id, date(i.movementdate)) * (il.qtybook - il.qtycount) AS costot_dif,
    sis_costo_fecha(il.m_product_id, date(i.movementdate)) * il.qtycount AS costot_qtycount,
    sis_costo_fecha(il.m_product_id, date(i.movementdate)) * il.qtybook AS costot_qtybook,
    mp2.sis_duration,
    bp.name AS tercero,
    bp.taxid AS identificacion,
    add_months(i.movementdate::timestamp with time zone, mp2.sis_duration) AS fecha_duracion,
    mp2.name AS subcategoria,
    i.isactive
   FROM m_inventory i
     JOIN m_inventoryline il ON i.m_inventory_id = il.m_inventory_id
     JOIN c_doctype d ON i.c_doctype_id = d.c_doctype_id
     JOIN m_warehouse w ON i.m_warehouse_id = w.m_warehouse_id
     LEFT JOIN m_product p ON il.m_product_id = p.m_product_id
     LEFT JOIN c_uom u ON p.c_uom_id = u.c_uom_id
     LEFT JOIN m_product_category pc ON p.m_product_category_id = pc.m_product_category_id
     LEFT JOIN itoc_product itp ON itp.m_product_id = p.m_product_id
     LEFT JOIN m_product m_prima ON m_prima.m_product_id = itp.m_productrm_id
     LEFT JOIN c_charge cc ON cc.c_charge_id = il.c_charge_id
     LEFT JOIN m_product_category mp2 ON mp2.m_product_category_id = p.sis_m_product_categorychild_id
     LEFT JOIN c_bpartner bp ON bp.c_bpartner_id = i.c_bpartner_id
  WHERE il.ad_client_id = 1000002::numeric
  AND ip.created >= '2025-01-01' ;
  
  
  

REVISAR PROCESO
Reporte Valor de Inventario (valor inventario)
org.compiere.process.InventoryValue
RV_T_InventoryValue
T_InventoryValue

***************************************************************************

-- 3) Días promedio en almacén
Detalle Inventario uso Interno (Cantidad utilizada, producto),
rv_m_inventoryinternal
dsh_m_inventoryinternal

REVISAR PROCESO
Reporte Valor de Inventario (valor inventario)
org.compiere.process.InventoryValue
RV_T_InventoryValue
T_InventoryValue

***************************************************************************

-- 4) Uso interno/dotaciones
Detalle Inventario uso Interno (producto, materia prima, 
				cantidad utilizada, ancho real, 
				ancho, planificado, 
				almacén, fecha, 
				duración meses, fecha de expiración)

rv_m_inventoryinternal
dsh_m_inventoryinternal


***************************************************************************

-- 5) Solicitudes vs liberaciones de materia prima
Control línea roja (No. Orden, materia prima solicitada, fecha/hora solicitud, fecha/hora respuesta, días de entrega)
v_bi_total_reporte_clr
dsh_bi_total_reporte_clr

CREATE OR REPLACE VIEW adempiere.dsh_bi_total_reporte_clr AS
 SELECT 
    ROW_NUMBER() OVER () AS dsh_bi_total_reporte_clr_id,    
    id_registro,
    c_bpartner_id,
    ad_client_id,
    ad_org_id,
    createdby,
    updated,
    updatedby,
    isactive,
    name,
    tipo_documento,
    orden,
    documentno,
    producto,
    created,
    etapa_actual,
    m_product_id,
    round(COALESCE(EXTRACT(epoch FROM created - lag(created) OVER (PARTITION BY id_registro ORDER BY created)) / 3600::numeric / 24::numeric, 0::numeric), 2) AS tiempo_en_dias,
    COALESCE(lag(etapa_actual) OVER (PARTITION BY id_registro ORDER BY id_registro), NULL::text) AS anterior_etapa
   FROM v_bi
   WHERE created >= '2025-01-01' 
   

Liberación de MP (material liberado, cantidad liberada, fecha sugerida, fecha real liberación/entrega, motivo retraso)
sis_liberacion_materia_prima_v4
dsh_liberacion_mp_v4



***************************************************************************

-- 6) Stock promedio por almacén
REVISAR PROCESO
Reporte Valor de Inventario(cantidad en existencia, costo)
org.compiere.process.InventoryValue
RV_T_InventoryValue
T_InventoryValue


***************************************************************************

-- 7) Inventarios relacionados /Proveedores
Reporte de Productos Proveedor (Código, Nombre, 
				Descripción, Categoría del Producto, 
				Business Partner, Cantidad en Existencia)

rv_productvendor
sdh_productvendor

CREATE OR REPLACE VIEW adempiere.sdh_productvendor AS
 SELECT 
    ROW_NUMBER() OVER () AS sdh_productvendor_id,
    p.ad_client_id,
    p.ad_org_id,
    p.m_product_id,
    p.value,
    p.name,
    p.isactive,
    pc.m_product_category_id,
    pc.name AS categoria,
    p.description,
    bp.c_bpartner_id,
    po.iscurrentvendor,
    p.et_tariff_id,
    ( SELECT COALESCE(sum(s.qtyonhand), 0::numeric) AS "coalesce"
           FROM m_storage s
          WHERE s.m_product_id = p.m_product_id AND s.ad_client_id = 1000002::numeric) AS qtyonhand,
    ( SELECT
                CASE
                    WHEN mpp.pricestd = 0::numeric THEN mpp.pricestd
                    ELSE mpp.pricestd
                END AS pricestd
           FROM m_productprice mpp,
            m_pricelist mpl,
            m_pricelist_version mplv
          WHERE mplv.m_pricelist_version_id = mpp.m_pricelist_version_id AND mplv.m_pricelist_id = mpl.m_pricelist_id AND mpl.m_pricelist_id = 1000842::numeric AND mpp.m_product_id = p.m_product_id
          ORDER BY mplv.m_pricelist_version_id DESC
         LIMIT 1) AS listapreciosismode,
    ( SELECT
                CASE
                    WHEN mpp.pricestd = 0::numeric THEN mpp.pricestd
                    ELSE mpp.pricestd
                END AS pricestd
           FROM m_productprice mpp,
            m_pricelist mpl,
            m_pricelist_version mplv
          WHERE mplv.m_pricelist_version_id = mpp.m_pricelist_version_id AND mplv.m_pricelist_id = mpl.m_pricelist_id AND mpl.m_pricelist_id = bp.po_pricelist_id AND mpp.m_product_id = p.m_product_id
          ORDER BY mplv.m_pricelist_version_id DESC
         LIMIT 1) AS listaprecioproveedor,
    ( SELECT mpp.pricestd
           FROM m_productprice mpp,
            m_pricelist mpl,
            m_pricelist_version mplv
          WHERE mplv.m_pricelist_version_id = mpp.m_pricelist_version_id AND mplv.m_pricelist_id = mpl.m_pricelist_id AND mpl.m_pricelist_id = 1000582::numeric AND mpp.m_product_id = p.m_product_id
          ORDER BY mplv.m_pricelist_version_id DESC
         LIMIT 1) AS listaprecioclientea
   FROM m_product p
     JOIN m_product_po po ON po.m_product_id = p.m_product_id
     JOIN m_product_category pc ON pc.m_product_category_id = p.m_product_category_id
     JOIN c_bpartner bp ON bp.c_bpartner_id = po.c_bpartner_id
     
***************************************************************************

/* -------------------- Vistas base requeridas -------------------- */

4. Comercial y Financiero
***************************************************************************

-- 1) Ventas totales y por sucursal
sis_AnexoVentas (Tipo_Doc, FechaFactura, 
		Cod_estab, Cod_pventa, 
		Cliente, base_iva_total, 
		base_0_total, Monto_iva, 
		valor_ret_iva, Valor_ret_venta, 
		Forma Pago)
attachment:AnexoVentas.jasper
dsh_AnexoVentas
CREATE OR REPLACE VIEW adempiere.dsh_AnexoVentas AS
(SELECT 
	ROW_NUMBER() OVER () AS dsh_AnexoVentas_id,
	i.c_invoice_id,    i.ad_client_id,    i.ad_org_id,
	'' as NReg,
	'' as Error,
	replace(replace(b.name,',',''),' ','') as Nombre,
	substring(lct.name,1,1) as TipoID,
	b.taxid as RUC_CI,
	'' as parte_rel,
	case d.docbasetype
	when 'ARI' then '18' --FActura cxc
	when 'ARC' then '4'  --NC
	end as tipo_comp,
	d.name as tipo_documento,
	to_char(date(i.dateinvoiced),'DD/MM/YYYY') as Fecha_emision_factura,
	substring(i.documentno::text,1,3) as code_establecimiento,
	substring(i.documentno::text,5,3) as code_pventa,
	substring(i.documentno::text,9,9) as sec_factura,
	'1' as cant_comp,
	'n/a' as base_no_obj_iva,

	coalesce((select sum(cil.linenetamt) from adempiere.c_invoiceline cil where cil.c_invoice_id=i.c_invoice_id
	and (cil.C_Tax_ID=1000683 or C_Tax_ID=1000745)),0) --697 ok
	as base_0_total,

	coalesce( (select sum(cil.linenetamt) from adempiere.c_invoiceline cil where cil.c_invoice_id=i.c_invoice_id
	and (cil.C_Tax_ID=1000781 or cil.C_Tax_ID=1000783 or cil.C_Tax_ID=1000679 or cil.C_Tax_ID=1000687 or cil.C_Tax_ID=1000739  or cil.C_Tax_ID=1000740)),0)
	as base_iva_total,

	coalesce((select sum(cit.taxamt) from adempiere.c_invoicetax cit where cit.c_invoice_id=i.c_invoice_id),0) as monto_iva, --****

	coalesce((Select sum(liw2.taxamt )
	from adempiere.LCO_InvoiceWithholding liw2
	where liw2.c_invoice_id=i.c_invoice_id and liw2.LCO_WithholdingType_ID=1000008
	and liw2.processed='Y' and liw2.isactive='Y'
	),0) as valor_ret_iva ,

	coalesce((Select sum(liw2.taxamt )
	from adempiere.LCO_InvoiceWithholding liw2
	where liw2.c_invoice_id=i.c_invoice_id and liw2.LCO_WithholdingType_ID=1000010
	and liw2.processed='Y' and liw2.isactive='Y'
	),0)  as valor_ret_venta,

	'n/a' as venta_credito,
	'n/a' as observaciones,
	'n/a' as sucursal
	,(select adempiere.sis_anexos_formadepago(i.C_Invoice_ID,'Y')) as fpago,
	i.isactive

	FROM adempiere.c_invoice i
	JOIN adempiere.c_doctype d ON i.c_doctype_id = d.c_doctype_id
	JOIN adempiere.c_bpartner b ON i.c_bpartner_id = b.c_bpartner_id
	JOIN adempiere.c_invoiceline il ON i.c_invoice_id = il.c_invoice_id
	JOIN adempiere.LCO_TaxIdType lct on lct.LCO_TaxIdType_ID=b.LCO_TaxIdType_ID
	LEFT JOIN adempiere.LCO_InvoiceWithholding liw ON liw.c_invoice_id=i.c_invoice_id

	WHERE (il.c_charge_id IS NOT NULL OR il.m_product_id IS NOT NULL)
	and i.ad_client_id=1000002

	--and i.dateinvoiced between $P{Fechai} and $P{Fechaf}
	and i.dateinvoiced  >= '2025-01-01'
	
	and i.issotrx='Y' and i.docstatus='CO' and i.c_doctype_id not in (1000098,1000138,1000139,1000099,1000136,1000137) --NDI, NCI y NCA
	
	--and (liw.dateacct between $P{Fechai} and $P{Fechaf} and liw.processed='Y' and liw.isactive='Y') 
	and (liw.dateacct >= '2025-01-01' and liw.processed='Y' and liw.isactive='Y') 
	
	AND i.created >= '2025-01-01' 
	group by i.c_invoice_id,b.name,lct.name,b.taxid,d.docbasetype,d.name,liw.dateacct
	order by dateinvoiced)


UNION --2: Facturas de otro mes y retenciones del mismo mes

	(SELECT 
	ROW_NUMBER() OVER () AS dsh_AnexoVentas_id,
	i.c_invoice_id,    i.ad_client_id,    i.ad_org_id,
	'' as NReg,
	'' as Error,
	replace(replace(b.name,',',''),' ','') as Nombre,
	substring(lct.name,1,1) as TipoID,
	b.taxid as RUC_CI,
	'' as parte_rel,
	case d.docbasetype
	when 'ARI' then '18' --FActura cxc
	when 'ARC' then '4'  --NC
	end as tipo_comp,
	d.name as tipo_documento,
	to_char(date(i.dateinvoiced),'DD/MM/YYYY') as Fecha_emision_factura,
	substring(i.documentno::text,1,3) as code_establecimiento,
	substring(i.documentno::text,5,3) as code_pventa,
	substring(i.documentno::text,9,9) as sec_factura,
	'1' as cant_comp,
	'n/a' as base_no_obj_iva,

	0 as base_0_total,

	0 as base_iva_total,

	0 as monto_iva,

	coalesce((Select sum(liw.taxamt )
	from adempiere.LCO_InvoiceWithholding liw
	where liw.c_invoice_id=i.c_invoice_id and LCO_WithholdingType_ID=1000008
	and processed='Y' and isactive='Y'
	),0) as valor_ret_iva ,

	coalesce((Select sum(liw.taxamt )
	from adempiere.LCO_InvoiceWithholding liw
	where liw.c_invoice_id=i.c_invoice_id and LCO_WithholdingType_ID=1000010
	and processed='Y' and isactive='Y'
	),0)  as valor_ret_venta,

	'n/a' as venta_credito,
	'n/a' as observaciones,
	'n/a' as sucursal

	,(select adempiere.sis_anexos_formadepago(i.C_Invoice_ID,'Y')) as fpago,
	i.isactive
	
	FROM adempiere.c_invoice i
	JOIN adempiere.c_doctype d ON i.c_doctype_id = d.c_doctype_id
	JOIN adempiere.c_bpartner b ON i.c_bpartner_id = b.c_bpartner_id
	--JOIN c_invoiceline il ON i.c_invoice_id = il.c_invoice_id
	JOIN adempiere.LCO_TaxIdType lct on lct.LCO_TaxIdType_ID=b.LCO_TaxIdType_ID
	LEFT JOIN adempiere.LCO_InvoiceWithholding liw ON liw.c_invoice_id=i.c_invoice_id
	
	WHERE --(il.c_charge_id IS NOT NULL OR il.m_product_id IS NOT NULL) and
	i.ad_client_id=1000002
	
	--and not(i.dateinvoiced between $P{Fechai} and $P{Fechaf})
	and not(i.dateinvoiced >= '2025-01-01')
	
	and i.issotrx='Y' and i.docstatus='CO' and i.c_doctype_id not in (1000098,1000138,1000139,1000099,1000136,1000137) --NDI y NCI
	
	--and liw.dateacct between $P{Fechai} and $P{Fechaf} 
	and liw.dateacct  >= '2025-01-01'
	
	and liw.processed='Y' and liw.isactive='Y'

	AND i.created >= '2025-01-01' 

	group by i.c_invoice_id,b.name,lct.name,b.taxid,d.docbasetype,d.name,liw.dateacct

	order by dateinvoiced) --224 regs  46743ms


UNION --3: Facturas del mismo mes sin retenciones

	(SELECT 
	ROW_NUMBER() OVER () AS dsh_AnexoVentas_id,

	i.c_invoice_id,    i.ad_client_id,    i.ad_org_id,
	'' as NReg,
	'' as Error,
	replace(replace(b.name,',',''),' ','') as Nombre,
	substring(lct.name,1,1) as TipoID,
	b.taxid as RUC_CI,
	'' as parte_rel,
	case d.docbasetype
	when 'ARI' then '18' --FActura cxc
	when 'ARC' then '4'  --NC
	end as tipo_comp,
	d.name as tipo_documento,
	to_char(date(i.dateinvoiced),'DD/MM/YYYY') as Fecha_emision_factura,
	substring(i.documentno::text,1,3) as code_establecimiento,
	substring(i.documentno::text,5,3) as code_pventa,
	substring(i.documentno::text,9,9) as sec_factura,
	'1' as cant_comp,
	'n/a' as base_no_obj_iva,

	coalesce((select sum(cil.linenetamt) from adempiere.c_invoiceline cil where cil.c_invoice_id=i.c_invoice_id
	and (cil.C_Tax_ID=1000683 OR C_Tax_ID=1000745)),0)
	as base_0_total,

	coalesce((select sum(cil.linenetamt) from adempiere.c_invoiceline cil where cil.c_invoice_id=i.c_invoice_id
	and (cil.C_Tax_ID=1000781 or cil.C_Tax_ID=1000783 or cil.C_Tax_ID=1000679 or cil.C_Tax_ID=1000687  or cil.C_Tax_ID=1000739  or cil.C_Tax_ID=1000740)),0)
	as base_iva_total,

	coalesce((select sum(cit.taxamt) from adempiere.c_invoicetax cit where cit.c_invoice_id=i.c_invoice_id),0) as monto_iva, --****

	0 as valor_ret_iva ,

	0  as valor_ret_venta, --***

	'n/a' as venta_credito,
	'n/a' as observaciones,
	'n/a' as sucursal

	,(select adempiere.sis_anexos_formadepago(i.C_Invoice_ID,'Y')) as fpago,
	i.isactive

	FROM adempiere.c_invoice i
	JOIN adempiere.c_doctype d ON i.c_doctype_id = d.c_doctype_id
	JOIN adempiere.c_bpartner b ON i.c_bpartner_id = b.c_bpartner_id
	JOIN adempiere.c_invoiceline il ON i.c_invoice_id = il.c_invoice_id
	JOIN adempiere.LCO_TaxIdType lct on lct.LCO_TaxIdType_ID=b.LCO_TaxIdType_ID

	WHERE (il.c_charge_id IS NOT NULL OR il.m_product_id IS NOT NULL)
	and i.ad_client_id=1000002
	
	--and i.dateinvoiced between $P{Fechai} and $P{Fechaf}
	and i.dateinvoiced >= '2025-01-01'
	
	and i.issotrx='Y' and i.docstatus='CO' and i.c_doctype_id not in (1000098,1000138,1000139,1000099,1000136,1000137) --NDI y NCI
	and i.c_invoice_id not in
	(
	select liw.c_invoice_id from adempiere.LCO_InvoiceWithholding liw where liw.ad_client_id=1000002
	)
	AND i.created >= '2025-01-01' 

	group by i.c_invoice_id,b.name,lct.name,b.taxid,d.docbasetype,d.name
	order by i.dateinvoiced) --192 reg. 38191ms


UNION --4 Facturas del mismo mes con retenciones sin procesar

	(SELECT 
	ROW_NUMBER() OVER () AS dsh_AnexoVentas_id,

	i.c_invoice_id,    i.ad_client_id,    i.ad_org_id,
	'' as NReg,
	'' as Error,
	replace(replace(b.name,',',''),' ','') as Nombre,
	substring(lct.name,1,1) as TipoID,
	b.taxid as RUC_CI,
	'' as parte_rel,
	case d.docbasetype
	when 'ARI' then '18' --FActura cxc
	when 'ARC' then '4'  --NC
	end as tipo_comp,
	d.name as tipo_documento,
	to_char(date(i.dateinvoiced),'DD/MM/YYYY') as Fecha_emision_factura,
	substring(i.documentno::text,1,3) as code_establecimiento,
	substring(i.documentno::text,5,3) as code_pventa,
	substring(i.documentno::text,9,9) as sec_factura,
	'1' as cant_comp,
	'n/a' as base_no_obj_iva,

	coalesce((select sum(cil.linenetamt) from adempiere.c_invoiceline cil where cil.c_invoice_id=i.c_invoice_id
	and (cil.C_Tax_ID=1000683 or cil.C_Tax_ID=1000745)),0)
	as base_0_total,

	coalesce( (select sum(cil.linenetamt) from adempiere.c_invoiceline cil where cil.c_invoice_id=i.c_invoice_id
	and (cil.C_Tax_ID=1000781 or cil.C_Tax_ID=1000783 or cil.C_Tax_ID=1000679 or cil.C_Tax_ID=1000687  or cil.C_Tax_ID=1000739  or cil.C_Tax_ID=1000740)),0)
	as base_iva_total,

	coalesce((select sum(cit.taxamt) from adempiere.c_invoicetax cit where cit.c_invoice_id=i.c_invoice_id),0) as monto_iva, --****

	0 as valor_ret_iva ,

	0  as valor_ret_venta, --***

	'n/a' as venta_credito,
	'n/a' as observaciones,
	'n/a' as sucursal
	,(select adempiere.sis_anexos_formadepago(i.C_Invoice_ID,'Y')) as fpago,
	i.isactive

	FROM adempiere.c_invoice i
	JOIN adempiere.c_doctype d ON i.c_doctype_id = d.c_doctype_id
	JOIN adempiere.c_bpartner b ON i.c_bpartner_id = b.c_bpartner_id
	JOIN adempiere.c_invoiceline il ON i.c_invoice_id = il.c_invoice_id
	JOIN adempiere.LCO_TaxIdType lct on lct.LCO_TaxIdType_ID=b.LCO_TaxIdType_ID
	LEFT JOIN adempiere.LCO_InvoiceWithholding liw ON liw.c_invoice_id=i.c_invoice_id

	WHERE (il.c_charge_id IS NOT NULL OR il.m_product_id IS NOT NULL)
	and i.ad_client_id=1000002
	--and i.c_invoice_id= 1257770--C_Invoice_ID=1258076 --C_Invoice_ID=1258383
	
	--and i.dateinvoiced between $P{Fechai} and $P{Fechaf}
	and i.dateinvoiced >= '2025-01-01'
	
	and i.issotrx='Y' and i.docstatus='CO' and i.c_doctype_id not in (1000098,1000138,1000139,1000099,1000136,1000137) --NDI y NCI
	and liw.processed='N'
	and i.c_invoice_id not in
	(
	select liw.c_invoice_id from adempiere.LCO_InvoiceWithholding liw where liw.ad_client_id=1000002 and liw.processed='Y'
	)
	AND i.created >= '2025-01-01' 

	group by i.c_invoice_id,b.name,lct.name,b.taxid,d.docbasetype,d.name
	order by dateinvoiced) --159 reg  14104 ms

UNION --5 facturas del mismo mes y retenciones en otros mes

	( SELECT 
	ROW_NUMBER() OVER () AS dsh_AnexoVentas_id,
	i.c_invoice_id,    i.ad_client_id,    i.ad_org_id,
	'' as NReg,
	'' as Error,
	replace(replace(b.name,',',''),' ','') as Nombre,
	substring(lct.name,1,1) as TipoID,
	b.taxid as RUC_CI,
	'' as parte_rel,
	case d.docbasetype
	when 'ARI' then '18' --FActura cxc
	when 'ARC' then '4'  --NC
	end as tipo_comp,
	d.name as tipo_documento,
	to_char(date(i.dateinvoiced),'DD/MM/YYYY') as Fecha_emision_factura,
	substring(i.documentno::text,1,3) as code_establecimiento,
	substring(i.documentno::text,5,3) as code_pventa,
	substring(i.documentno::text,9,9) as sec_factura,
	'1' as cant_comp,
	'n/a' as base_no_obj_iva,

	coalesce((select sum(cil.linenetamt) from adempiere.c_invoiceline cil where cil.c_invoice_id=i.c_invoice_id
	and (cil.C_Tax_ID=1000683 or C_Tax_ID=1000745)),0)
	as base_0_total,

	coalesce((select sum(cil.linenetamt) from adempiere.c_invoiceline cil where cil.c_invoice_id=i.c_invoice_id
	and (cil.C_Tax_ID=1000781 or cil.C_Tax_ID=1000783 or cil.C_Tax_ID=1000679 or cil.C_Tax_ID=1000687  or cil.C_Tax_ID=1000739  or cil.C_Tax_ID=1000740)),0)
	as base_iva_total,

	coalesce((select sum(cit.taxamt) from adempiere.c_invoicetax cit where cit.c_invoice_id=i.c_invoice_id),0) as monto_iva, --****

	0 as valor_ret_iva ,

	0  as valor_ret_venta,

	'n/a' as venta_credito,
	'n/a' as observaciones,
	'n/a' as sucursal
	,(select adempiere.sis_anexos_formadepago(1276679,'Y')) as fpago,
	i.isactive

	FROM adempiere.c_invoice i
	JOIN adempiere.c_doctype d ON i.c_doctype_id = d.c_doctype_id
	JOIN adempiere.c_bpartner b ON i.c_bpartner_id = b.c_bpartner_id
	JOIN adempiere.c_invoiceline il ON i.c_invoice_id = il.c_invoice_id
	JOIN adempiere.LCO_TaxIdType lct on lct.LCO_TaxIdType_ID=b.LCO_TaxIdType_ID
	LEFT JOIN adempiere.LCO_InvoiceWithholding liw ON liw.c_invoice_id=i.c_invoice_id

	WHERE (il.c_charge_id IS NOT NULL OR il.m_product_id IS NOT NULL)
	and i.ad_client_id=1000002
	
	--and i.dateinvoiced between $P{Fechai} and $P{Fechaf}
	and i.dateinvoiced >= '2025-01-01'
	
	and i.issotrx='Y' and i.docstatus='CO' and i.c_doctype_id not in (1000098,1000138,1000139,1000099,1000136,1000137) --NDI , NCI y NCA

	--and not (liw.dateacct between $P{Fechai} and $P{Fechaf})
	and not (liw.dateacct >= '2025-01-01')
	
	and liw.processed='Y' and liw.isactive='Y'
	AND i.created >= '2025-01-01' 

	group by i.c_invoice_id,b.name,lct.name,b.taxid,d.docbasetype,d.name,liw.dateacct
	order by dateinvoiced)
	
	



***************************************************************************

-- 2) IVA y retenciones
sis_AnexoVentas
dsh_AnexoVentas

***************************************************************************

-- 3) Top clientes
sis_AnexoVentas
dsh_AnexoVentas

***************************************************************************

-- 4) Participaciónpor forma de pago
sis_AnexoVentas (Forma Pago)
dsh_AnexoVentas

***************************************************************************

-- 5) Conversión comercial (funnel)
Reporte Conversion Comercial (fase_actual, fase_anterior, 
				registro_id, tiempo_dias, 
				Representante Comercial)
v_bi_conversion_comercial
dsh_bi_conversion_comercial
CREATE OR REPLACE VIEW adempiere.dsh_bi_conversion_comercial AS
 SELECT
    ROW_NUMBER() OVER () AS dsh_bi_conversion_comercial_id,
    registro_id,
    c_bpartner_id,
    ad_client_id,
    ad_org_id,
    createdby,
    updated,
    updatedby,
    isactive,
    name,
    tipo_de_documento,
    orden_no,
    documentno,
    nombre_de_producto,
    created,
    fase_actual,
    m_product_id,
    salesrep_id,
    cuantia,
    c_uom_id,
    totallines,
    round(COALESCE(EXTRACT(epoch FROM created - lag(created) OVER (PARTITION BY registro_id ORDER BY created)) / 3600::numeric / 24::numeric, 0::numeric), 2) AS tiempo_dias,
    COALESCE(lag(fase_actual) OVER (PARTITION BY registro_id ORDER BY registro_id), NULL::text) AS fase_anterior
   FROM v_bi2
   WHERE created >= '2025-01-01' 
   

***************************************************************************

-- 6) Márgenes y estado de resultados
rv_sis_financiero_margen_ev_mensual (conceptos: ventas, costo de venta, 
					throughput, gastos fijos, 
					gastos variables, depreciaciones, 
					intereses, impuestos, 
					margen operativo, liquidez),

attachment:Balance_Financiero_Margen_Operativo.jasper
dsh_Balance_Financiero_Margen_Operativo

CREATE OR REPLACE VIEW adempiere.dsh_Balance_Financiero_Margen_Operativo AS
SELECT 
 ROW_NUMBER() OVER () AS dsh_Balance_Financiero_Margen_Operativo_id,
 1000002 AS ad_client_id,
 0 AS ad_org_id,
 'Y' AS isactive,
 (SELECT sum(v.saldo_ventas) as saldo_ventas
 FROM rv_sis_financiero_ventas v
 WHERE v.dateacct >= '2025-01-01')
,
(SELECT sum(c.saldo_costos) as saldo_costos
FROM rv_sis_financiero_costos c
WHERE c.dateacct >= '2025-01-01')


rv_sis_fact_acct_activity (costos por cuenta)
rv_sis_fact_acct_activity
dsh_sis_fact_acct_activity


***************************************************************************

-- 7) Costos y gastos por cuenta
rv_sis_fact_acct_activity (Cuenta, Actividad, Importe Contable, Fecha Contable)
rv_sis_fact_acct_activity
dsh_sis_fact_acct_activity

CREATE OR REPLACE VIEW adempiere.dsh_sis_fact_acct_activity AS
 SELECT
    ROW_NUMBER() OVER () AS dsh_sis_fact_acct_activity_id,
    f.ad_client_id,
    f.ad_org_id,
    f.isactive,
    f.created,
    f.createdby,
    f.updated,
    f.updatedby,
    f.fact_acct_id,
    f.c_acctschema_id,
    f.account_id,
    f.datetrx,
    f.dateacct,
    f.c_period_id,
    f.ad_table_id,
    f.record_id,
    f.line_id,
    f.gl_category_id,
    f.gl_budget_id,
    f.c_tax_id,
    f.m_locator_id,
    f.postingtype,
    f.c_currency_id,
    f.amtsourcedr,
    f.amtsourcecr,
    f.amtsourcedr - f.amtsourcecr AS amtsource,
    f.amtacctdr,
    f.amtacctcr,
    f.amtacctdr - f.amtacctcr AS amtacct,
        CASE
            WHEN (f.amtsourcedr - f.amtsourcecr) = 0::numeric THEN 0::numeric
            ELSE (f.amtacctdr - f.amtacctcr) / (f.amtsourcedr - f.amtsourcecr)
        END AS rate,
    f.c_uom_id,
    f.qty,
    f.m_product_id,
    f.c_bpartner_id,
    f.ad_orgtrx_id,
    f.c_locfrom_id,
    f.c_locto_id,
    f.c_salesregion_id,
    f.c_project_id,
    f.c_campaign_id,
    f.c_activity_id,
    f.user1_id,
    f.user2_id,
    f.a_asset_id,
    f.description,
    o.value AS orgvalue,
    o.name AS orgname,
    ev.value AS accountvalue,
    ev.name,
    ev.accounttype,
    bp.value AS bpartnervalue,
    bp.name AS bpname,
    bp.c_bp_group_id,
    p.value AS productvalue,
    p.name AS productname,
    p.upc,
    p.m_product_category_id,
    f.c_projectphase_id,
    f.c_projecttask_id,
    f.c_subacct_id,
    f.userelement1_id,
    f.userelement2_id,
    o.description AS ad_org_description,
    o.isactive AS ad_org_isactive,
    ev.ad_org_id AS c_elementvalue_ad_org_id,
    ev.c_bankaccount_id,
    ev.c_currency_id AS c_elementvalue_c_currency_id,
    ev.c_element_id,
    ev.c_elementvalue_id,
    ev.description AS c_elementvalue_description,
    ev.isactive AS c_elementvalue_isactive,
    ev.isbankaccount,
    ev.isforeigncurrency,
    ev.issummary AS c_elementvalue_issummary,
    bp.acqusitioncost AS c_bp_acqusitioncost,
    bp.actuallifetimevalue AS c_bp_actuallifetimevalue,
    bp.ad_language AS c_bp_ad_language,
    bp.ad_orgbp_id AS c_bp_ad_orgbp_id,
    bp.ad_org_id AS c_bp_ad_org_id,
    bp.bpartner_parent_id AS c_bp_bpartner_parent_id,
    bp.c_dunning_id AS c_bp_c_dunning_id,
    bp.c_greeting_id AS c_bp_c_greeting_id,
    bp.c_invoiceschedule_id AS c_bp_c_invoiceschedule_id,
    bp.c_paymentterm_id AS c_bp_c_paymentterm_id,
    bp.created AS c_bp_created,
    bp.createdby AS c_bp_createdby,
    bp.c_taxgroup_id AS c_bp_c_taxgroup_id,
    bp.deliveryrule AS c_bp_deliveryrule,
    bp.deliveryviarule AS c_bp_deliveryviarule,
    bp.description AS c_bp_description,
    bp.dunninggrace AS c_bp_dunninggrace,
    bp.duns,
    bp.firstsale AS c_bp_firstsale,
    bp.flatdiscount AS c_bp_flatdiscount,
    bp.freightcostrule AS c_bp_freightcostrule,
    bp.invoicerule AS c_bp_invoicerule,
    bp.isactive AS c_bp_isactive,
    bp.iscustomer AS c_bp_iscustomer,
    bp.isdiscountprinted AS c_bp_isdiscountprinted,
    bp.isemployee AS c_bp_isemployee,
    bp.ismanufacturer AS c_bp_ismanufacturer,
    bp.isonetime AS c_bp_isonetime,
    bp.ispotaxexempt AS c_bp_ispotaxexempt,
    bp.isprospect AS c_bp_isprospect,
    bp.issalesrep AS c_bp_issalesrep,
    bp.issummary AS c_bp_issummary,
    bp.istaxexempt AS c_bp_istaxexempt,
    bp.isvendor AS c_bp_isvendor,
    bp.logo_id AS c_bp_logo_id,
    bp.m_discountschema_id AS c_bp_m_discountschema_id,
    bp.m_pricelist_id AS c_bp_m_pricelist_id,
    bp.naics,
    bp.name2 AS c_bp_name2,
    bp.numberemployees AS c_bp_numberemployees,
    bp.paymentrule AS c_bp_paymentrule,
    bp.paymentrulepo AS c_bp_paymentrulepo,
    bp.po_discountschema_id AS c_bp_po_discountschema_id,
    bp.po_paymentterm_id AS c_bp_po_paymentterm_id,
    bp.po_pricelist_id AS c_bp_po_pricelist_id,
    bp.poreference AS c_bp_poreference,
    bp.potentiallifetimevalue AS c_bp_potentiallifetimevalue,
    bp.rating AS c_bp_rating,
    bp.referenceno,
    bp.salesrep_id AS c_bp_salesrep_id,
    bp.salesvolume AS c_bp_salesvolume,
    bp.sendemail AS c_bp_sendemail,
    bp.shareofcustomer AS c_bp_shareofcustomer,
    bp.shelflifeminpct AS c_bp_shelflifeminpct,
    bp.so_creditlimit AS c_bp_so_creditlimit,
    bp.socreditstatus AS c_bp_socreditstatus,
    bp.so_creditused AS c_bp_so_creditused,
    bp.so_description AS c_bp_so_description,
    bp.taxid,
    bp.totalopenbalance AS c_bp_totalopenbalance,
    bp.updated AS c_bp_updated,
    bp.updatedby AS c_bp_updatedby,
    bp.url AS c_bp_url,
    p.ad_org_id AS m_product_ad_org_id,
    p.classification,
    p.copyfrom AS m_product_copyfrom,
    p.created AS m_product_created,
    p.createdby AS m_product_createdby,
    p.c_revenuerecognition_id,
    p.c_subscriptiontype_id,
    p.c_taxcategory_id,
    p.c_uom_id AS m_product_c_uom_id,
    p.description AS m_product_description,
    p.descriptionurl,
    p.discontinued,
    p.discontinuedat,
    p.documentnote,
    p.group1,
    p.group2,
    p.guaranteedays,
    p.guaranteedaysmin,
    p.help,
    p.imageurl,
    p.isactive AS m_product_isactive,
    p.isdropship,
    p.isexcludeautodelivery,
    p.isinvoiceprintdetails,
    p.ispicklistprintdetails,
    p.ispurchased,
    p.isselfservice,
    p.issold,
    p.isstocked,
    p.issummary AS m_product_issummary,
    p.isverified,
    p.iswebstorefeatured,
    p.lowlevel,
    p.m_attributeset_id AS m_product_m_attributeset_id,
    p.m_attributesetinstance_id AS m_product_m_asi_id,
    p.m_freightcategory_id,
    p.m_locator_id AS m_product_m_locator_id,
    p.processing AS m_product_processing,
    p.producttype,
    p.r_mailtext_id,
    p.salesrep_id AS m_product_salesrep_id,
    p.s_expensetype_id,
    p.shelfdepth,
    p.shelfheight,
    p.shelfwidth,
    p.sku,
    p.s_resource_id,
    p.unitsperpack,
    p.unitsperpallet,
    p.updated AS m_product_updated,
    p.updatedby AS m_product_updatedby,
    p.versionno,
    p.volume,
    p.weight,
        CASE f.ad_table_id
            WHEN 318::numeric THEN ( SELECT i.documentnote AS autorizacion
               FROM c_invoice i
              WHERE f.record_id = i.c_invoice_id)
            ELSE NULL::character varying
        END AS autorizacion,
        CASE f.ad_table_id
            WHEN 318::numeric THEN ( SELECT i.c_charge_id
               FROM c_invoiceline i
              WHERE f.line_id = i.c_invoiceline_id)
            WHEN 335::numeric THEN ( SELECT pm.c_charge_id
               FROM c_payment pm
              WHERE f.record_id = pm.c_payment_id)
            ELSE NULL::numeric
        END AS c_charge_id,
        CASE f.ad_table_id
            WHEN 335::numeric THEN ( SELECT pm.description
               FROM c_payment pm
              WHERE f.record_id = pm.c_payment_id)
            ELSE NULL::character varying
        END AS descripcionpago,
        CASE f.ad_table_id
            WHEN 318::numeric THEN (( SELECT dt.c_doctype_id AS doctype
               FROM c_doctype dt,
                c_invoice i,
                c_invoiceline il
              WHERE i.c_doctype_id = dt.c_doctype_id AND f.record_id = i.c_invoice_id AND f.line_id = il.c_invoiceline_id))::text
            WHEN 335::numeric THEN (( SELECT dt.c_doctype_id
               FROM c_doctype dt,
                c_payment pm
              WHERE pm.c_doctype_id = dt.c_doctype_id AND f.record_id = pm.c_payment_id))::text
            WHEN 323::numeric THEN (( SELECT dt.c_doctype_id
               FROM c_doctype dt,
                m_movement m,
                m_movementline ml
              WHERE m.c_doctype_id = dt.c_doctype_id AND f.record_id = m.m_movement_id AND f.line_id = ml.m_movementline_id))::text
            WHEN 319::numeric THEN (( SELECT dt.c_doctype_id
               FROM c_doctype dt,
                m_inout io,
                m_inoutline inol
              WHERE io.c_doctype_id = dt.c_doctype_id AND f.record_id = io.m_inout_id AND inol.m_inoutline_id = f.line_id))::text
            WHEN 321::numeric THEN (( SELECT dt.c_doctype_id
               FROM c_doctype dt,
                m_inventory mi,
                m_inventoryline invl
              WHERE mi.c_doctype_id = dt.c_doctype_id AND f.record_id = mi.m_inventory_id AND invl.m_inventoryline_id = f.line_id))::text
            WHEN 224::numeric THEN (( SELECT dt.c_doctype_id
               FROM c_doctype dt,
                gl_journal jj,
                gl_journalline gl
              WHERE jj.c_doctype_id = dt.c_doctype_id AND f.record_id = jj.gl_journal_id AND gl.gl_journalline_id = f.line_id))::text
            WHEN 225::numeric THEN (( SELECT dt.c_doctype_id
               FROM c_doctype dt,
                gl_journalbatch jb
              WHERE jb.c_doctype_id = dt.c_doctype_id AND f.record_id = jb.gl_journalbatch_id))::text
            WHEN 259::numeric THEN (( SELECT dt.c_doctype_id
               FROM c_doctype dt,
                c_order co
              WHERE co.c_doctype_id = dt.c_doctype_id AND f.record_id = co.c_order_id))::text
            ELSE f.description::text
        END AS doctype,
    lo.m_warehouse_id,
        CASE f.ad_table_id
            WHEN 318::numeric THEN ( SELECT i.documentno
               FROM c_invoice i
              WHERE f.record_id = i.c_invoice_id)
            WHEN 335::numeric THEN ( SELECT pm.documentno
               FROM c_payment pm
              WHERE f.record_id = pm.c_payment_id)
            WHEN 323::numeric THEN ( SELECT m.documentno
               FROM m_movement m,
                m_movementline ml
              WHERE f.record_id = m.m_movement_id AND f.line_id = ml.m_movementline_id)
            WHEN 319::numeric THEN ( SELECT io.documentno
               FROM m_inout io,
                m_inoutline inol
              WHERE f.record_id = io.m_inout_id AND inol.m_inoutline_id = f.line_id)
            WHEN 321::numeric THEN ( SELECT mi.documentno
               FROM m_inventory mi,
                m_inventoryline invl
              WHERE f.record_id = mi.m_inventory_id AND invl.m_inventoryline_id = f.line_id)
            WHEN 224::numeric THEN ( SELECT jj.documentno
               FROM gl_journal jj,
                gl_journalline gl
              WHERE f.record_id = jj.gl_journal_id AND gl.gl_journalline_id = f.line_id)
            WHEN 225::numeric THEN ( SELECT jb.documentno
               FROM gl_journalbatch jb
              WHERE f.record_id = jb.gl_journalbatch_id)
            WHEN 735::numeric THEN ( SELECT i.documentno
               FROM c_allocationhdr ah,
                c_allocationline al,
                c_invoice i
              WHERE f.record_id = ah.c_allocationhdr_id AND ah.c_allocationhdr_id = al.c_allocationhdr_id AND al.c_allocationline_id = f.line_id AND al.c_invoice_id = i.c_invoice_id
              ORDER BY al.c_invoice_id
             LIMIT 1)
            ELSE NULL::character varying
        END AS numerodocumento,
        CASE f.ad_table_id
            WHEN 318::numeric THEN ( SELECT i.poreference
               FROM c_invoice i
              WHERE f.record_id = i.c_invoice_id)
            ELSE NULL::character varying
        END AS poreference,
        CASE f.ad_table_id
            WHEN 318::numeric THEN ( SELECT lcoi.documentno
               FROM lco_invoicewithholding lcoi
              WHERE lcoi.c_invoice_id = f.record_id AND lcoi.processed = 'Y'::bpchar
              GROUP BY lcoi.documentno, lcoi.processed, lcoi.lco_invoicewithholding_id
              ORDER BY lcoi.lco_invoicewithholding_id
             LIMIT 1)
            WHEN 735::numeric THEN ( SELECT lcoi.documentno
               FROM c_allocationhdr ah,
                c_allocationline al,
                lco_invoicewithholding lcoi
              WHERE f.record_id = ah.c_allocationhdr_id AND ah.c_allocationhdr_id = al.c_allocationhdr_id AND lcoi.processed = 'Y'::bpchar AND al.c_invoice_id = lcoi.c_invoice_id
              ORDER BY lcoi.lco_invoicewithholding_id
             LIMIT 1)
            ELSE NULL::character varying
        END AS retencion,
    bp.taxid AS ruc,
    mpc.name AS subcategoria,
    trunc(date_part('year'::text, f.dateacct))::numeric AS anio,
    trunc(date_part('month'::text, f.dateacct))::numeric AS mes,
    ev.value,
    ev.sis_costs
   FROM fact_acct f
     JOIN ad_org o ON f.ad_org_id = o.ad_org_id
     JOIN c_elementvalue ev ON f.account_id = ev.c_elementvalue_id
     LEFT JOIN c_bpartner bp ON f.c_bpartner_id = bp.c_bpartner_id
     LEFT JOIN m_product p ON f.m_product_id = p.m_product_id
     LEFT JOIN m_locator lo ON f.m_locator_id = lo.m_locator_id
     LEFT JOIN m_product_category mpc ON mpc.m_product_category_id = p.sis_m_product_categorychild_id
  WHERE f.ad_org_id = ANY (ARRAY[1000012::numeric, 1000017::numeric])
  AND f.created >= '2025-01-01';


***************************************************************************

-- 8) Propuesta de liquidez
rv_sis_financiero_margen_ev_mensual
attachment:Balance_Financiero_Margen_Operativo.jasper
dsh_Balance_Financiero_Margen_Operativo

***************************************************************************

-- 9) Throughput por orden y familia
Truput por OP (Número de OP, Número OV, 
		# Buffer, Familia de Producción, 
		Cliente, Material 1, 
		Fecha emisión OP, Fecha Cumplimiento de la OP,
		Fecha Prometida OP, Diferencia en días,
		M Lineales, Cantidad a Producir OP,
		Cantidad Producida, KG producción,
		Costo unitario, Primer Recurso del WC,
		Cantidad, Precio factura, Truput)
		
sis_truput_op
dsh_truput_op

CREATE OR REPLACE VIEW adempiere.dsh_truput_op AS
 SELECT 
    ROW_NUMBER() OVER () AS dsh_truput_op_id,
    ip.createdby,
    ip.ad_client_id,
    ip.ad_org_id,
    ip.updated,
    ip.updatedby,
    ip.isactive,
    ip.documentno,
    co.documentno AS ov,
    ip.m_product_id,
    ip.u_family_id,
    ip.c_bpartner_id,
    im.m_productrm_id,
    ip.created,
    ip.datefinish,
    ip.datepromised,
    trunc(abs(date_part('day'::text, ip.datepromised - ip.datefinish))) AS diferencia_en_dias,
    ip.help,
    im.ing_qtyreceivedml,
    ip.qtyplan,
    ip.productionqty,
    round(im.ing_rcwidth / NULLIF(1000, 0)::numeric * im.qtyplan * (( SELECT
                CASE
                    WHEN mpo.toc_grammage IS NOT NULL THEN mpo.toc_grammage
                    ELSE NULL::numeric
                END AS "case"
           FROM m_product_po mpo
          WHERE mpo.m_product_id = im.m_productrm_id AND mpo.iscurrentvendor = 'Y'::bpchar
          ORDER BY (
                CASE
                    WHEN mpo.toc_grammage IS NOT NULL THEN mpo.toc_grammage
                    ELSE NULL::numeric
                END)
         LIMIT 1)) / NULLIF(1000, 0)::numeric, 2) AS kg_produccion,
    iwo.s_resource_id,
    df.linenetamt,
    df.trpnew_truput,
    df.trpnew_costounit_inout,
    df.qtyinvoic
   FROM ing_productionplan ip
     LEFT JOIN c_orderline cl ON cl.c_orderline_id = ip.c_orderline_id
     LEFT JOIN c_order co ON co.c_order_id = cl.c_order_id
     LEFT JOIN ing_materialrequest im ON im.ing_productionplan_id = ip.ing_productionplan_id
     JOIN ing_workorder iwo ON iwo.ing_productionplan_id = ip.ing_productionplan_id AND iwo.line = 10::numeric
     LEFT JOIN ( SELECT il.c_orderline_id,
                CASE
                    WHEN charat(d.docbasetype::character varying, 3)::text = 'C'::text THEN il.linenetamt * (- 1::numeric)
                    ELSE il.linenetamt
                END AS linenetamt,
                CASE
                    WHEN charat(d.docbasetype::character varying, 3)::text = 'C'::text THEN il.qtyinvoiced * (- 1::numeric)
                    ELSE il.qtyinvoiced
                END AS qtyinvoic,
            round(
                CASE
                    WHEN charat(d.docbasetype::character varying, 3)::text = 'C'::text THEN il.linenetamt * (- 1::numeric)
                    ELSE il.linenetamt
                END -
                CASE
                    WHEN gll.costo_gl IS NULL AND cil.costo_ci IS NULL THEN COALESCE(mc.amt, 0::numeric)
                    ELSE gll.costo_gl
                END, 2) AS trpnew_truput,
            round(
                CASE
                    WHEN gll.costo_gl IS NULL THEN COALESCE(mc.currentcostprice, 0::numeric)
                    ELSE gll.costo_gl / NULLIF(il.qtyinvoiced, 0::numeric)
                END, 2) AS trpnew_costounit_inout,
            i.docstatus
           FROM c_invoice i
             JOIN c_doctype d ON i.c_doctype_id = d.c_doctype_id
             JOIN c_invoiceline il ON i.c_invoice_id = il.c_invoice_id
             LEFT JOIN c_orderline col ON col.c_orderline_id = il.c_orderline_id
             LEFT JOIN m_costdetail mc ON mc.m_inoutline_id = il.m_inoutline_id
             LEFT JOIN ( SELECT sum(gl.amtsourcedr) + sum(gl.amtsourcecr) AS costo_gl,
                    gl.c_project_id
                   FROM gl_journalline gl
                     JOIN gl_journal g ON g.gl_journal_id = gl.gl_journal_id
                  GROUP BY gl.c_project_id) gll ON gll.c_project_id = il.c_project_id
             LEFT JOIN ( SELECT sum(gl.linenetamt) AS costo_ci,
                    gl.c_project_id
                   FROM c_invoiceline gl
                     JOIN c_invoice g ON g.c_invoice_id = gl.c_invoice_id
                  GROUP BY gl.c_project_id) cil ON cil.c_project_id = il.c_project_id
          WHERE il.c_charge_id IS NOT NULL OR il.m_product_id IS NOT NULL) df ON df.c_orderline_id = cl.c_orderline_id
  WHERE df.docstatus = 'CO'::bpchar
  AND ip.created >= '2025-01-01'   
  ORDER BY ip.created DESC;
  
  

***************************************************************************
		
/* -------------------- Vistas base requeridas -------------------- */

5. Activos fijos (Maquinaria Mantenimiento)
***************************************************************************

-- 1) Valor de activos por grupo y ubicación
Reporte Activos Fijos (Grupo Activo, Ubicación, Costo Activo, Saldo)
ns_reporteactivosfijos
dsh_reporteactivosfijos

CREATE OR REPLACE VIEW adempiere.dsh_reporteactivosfijos AS
 SELECT 
    ROW_NUMBER() OVER () AS dsh_reporteactivosfijos_id,
    aa.value,
    aa.name,
    aa.inventoryno,
    ade.a_asset_cost,
    ade.expense,
    ade.a_asset_remaining,
    ade.a_accumulated_depr,
    ade.dateacct,
    ade.a_period,
    aa.ad_client_id,
    aa.ad_org_id,
    aa.isactive,
    aag.name AS grupoactivo,
    aa.a_asset_createdate,
    adw.a_asset_life_current_year,
    adw.uselifeyears,
    adw.uselifeyears_f,
    adw.uselifemonths,
    adw.uselifemonths_f,
    aag.a_asset_group_id,
    aaa.a_salvage_value,
    aa.assetservicedate
   FROM a_asset aa
     RIGHT JOIN a_depreciation_exp ade ON ade.a_asset_id = aa.a_asset_id
     LEFT JOIN a_depreciation_workfile adw ON adw.a_asset_id = aa.a_asset_id
     LEFT JOIN a_asset_group aag ON aag.a_asset_group_id = aa.a_asset_group_id
     LEFT JOIN a_asset_addition aaa ON aaa.a_asset_id = aa.a_asset_id
   WHERE aa.created >= '2025-01-01';
   
   

***************************************************************************

-- 2) Depreciación acumulada por grupo
Reporte Activos Fijos (Depreciación Acumulada)
ns_reporteactivosfijos
dsh_reporteactivosfijos


***************************************************************************

-- 3) Vida útil restante
Reporte Activos Fijos (Fecha Servicio, Vida Útil años/meses)
ns_reporteactivosfijos
dsh_reporteactivosfijos


***************************************************************************

-- 4) Gasto anual de depreciación
Reporte Activos Fijos (Gasto)
ns_reporteactivosfijos
dsh_reporteactivosfijos


***************************************************************************
/* -------------------- Vistas base requeridas -------------------- */

6. Calidad
***************************************************************************

-- 1) Defectos por tipo y producto

REVISAR PROCESO
Reporte de Calidad (Defectos, Producto, 
			Orden de Producción, Familia de Producción, 
			Fecha Creación)


***************************************************************************

-- 2) Defectos por recurso y operador

REVISAR PROCESO
Reporte de Calidad (Operadores de impresión/rebobinado,Defectos)


***************************************************************************

-- 3) Tiempo de resolución
No cubierto

***************************************************************************

-- 4) Coste de no calidad
No cubierto

***************************************************************************
/* -------------------- Vistas base requeridas -------------------- */

7. Diseño/Arte y Fiabilidad
***************************************************************************

-- 1) Uso efectivo del
No cubierto

***************************************************************************

-- 2) Throughput de conversiones de arte
No cubierto

***************************************************************************
REVISAR PROCESO
-- 3) Trabajo destiempos
Destiempos o fallos en arte vs trabajos totales 

***************************************************************************

-- 4) Fiabilidad (OEE y disponibilidad)
No cubierto

***************************************************************************

-- 5) Proporción de tipos de arte
No cubierto

***************************************************************************









