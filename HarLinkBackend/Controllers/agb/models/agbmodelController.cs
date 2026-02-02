using Hangfire;
using HarLink.App_Libs;
using KSIKernel_Core.Database;
using Microsoft.OpenApi.Models;
using Org.BouncyCastle.Asn1.Ocsp;
using System;
using System.Collections;
using System.Collections.Generic;
using System.Data;
using System.Drawing;
using System.Linq;
using System.Web;
using static HarLink.Models.EaftModel;

namespace HarLink.Areas.aga.Models
{
    public class agbModel
    {


        #region 農場下拉
        public static DataTable GET_FARM_DL(string name, string cmp, string FIRST_OPTION_YN)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @" SELECT 
                                CAST(BF_FARMID AS NVARCHAR) AS [KEY], 
                                BF_FARMNAME AS [DESC]
                            FROM AGBFARM
                            WHERE BF_CMP  = @BF_CMP; ";

            if (FIRST_OPTION_YN=="Y")
            {
                sql = @" SELECT '' AS [KEY] , '--請選擇--' AS [DESC]  UNION " + sql;

            }

            sql = sql.Replace(" ORDER BY FARM_ID ", " ORDER BY [KEY] ");
            l_ht.Clear();
            l_ht.Add("@BF_CMP", new StructureSQLParameter(cmp, SqlDbType.NVarChar));
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = name;
            return l_dt;
        }
        public static DataTable GET_FARM_DL(string name, string cmp, string farmerno, string FIRST_OPTION_YN)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @" SELECT 
                                CAST(BF_FARMID AS NVARCHAR) AS [KEY], 
                                BF_FARMNAME AS [DESC]
                            FROM AGBFARM
                            JOIN AGBFARMER ON BF_FARMID = FER_FARMID
                            WHERE BF_CMP  = @BF_CMP
                            AND FER_FARMERNO = @FER_FARMERNO; ";

            if (FIRST_OPTION_YN == "Y")
            {
                sql = @" SELECT '' AS [KEY] , '--請選擇--' AS [DESC]  UNION " + sql;

            }

            sql = sql.Replace(" ORDER BY FARM_ID ", " ORDER BY [KEY] ");
            l_ht.Clear();
            l_ht.Add("@BF_CMP", new StructureSQLParameter(cmp, SqlDbType.NVarChar));
            l_ht.Add("@FER_FARMERNO", new StructureSQLParameter(farmerno, SqlDbType.NVarChar));
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = name;
            return l_dt;
        }
        #endregion

        #region 專家作物名稱下拉
        public static DataTable GET_CROP_DL(string name, string FIRST_OPTION_YN)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @" SELECT 
                                AC_CROPID AS [KEY], AC_CROPNAME AS [DESC]
                            FROM AGACROP
                            WHERE 1=1";

            if (FIRST_OPTION_YN == "Y")
            {
                sql = @" SELECT '' AS [KEY] , '--請選擇--' AS [DESC]  UNION " + sql;

            }

            l_ht.Clear();
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = name;
            return l_dt;
        }
        #endregion

        #region 農場作物名稱下拉
        public static DataTable GET_FARM_CROP_DL(string name, string cmp, string farmid, string FIRST_OPTION_YN)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @" SELECT 
                                BC_CROPID AS [KEY], BC_CROPNAME AS [DESC]
                            FROM AGBCROP
                            WHERE 1=1
                            AND BC_FARMID  = @BC_FARMID
                            AND BC_CMP  = @BC_CMP; ";

            if (FIRST_OPTION_YN == "Y")
            {
                sql = @" SELECT '' AS [KEY] , '--請選擇--' AS [DESC]  UNION " + sql;

            }

            l_ht.Clear();
            l_ht.Add("@BC_CMP", new StructureSQLParameter(cmp, SqlDbType.NVarChar));
            int.TryParse(farmid, out int _farmid);
            l_ht.Add("@BC_FARMID", new StructureSQLParameter(_farmid, SqlDbType.Int));
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = name;
            return l_dt;
        }
        #endregion

        #region 農友使用者下拉
        public static DataTable GET_USER_DL(string name, string cmp, string FIRST_OPTION_YN)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @" 
                SELECT 
                    1 AS SortOrder,
                    CAST(farmerno AS NVARCHAR) AS [KEY], 
                    pass_na AS [DESC]
                FROM SYSPASMI
                WHERE pass_code = 0 AND cmp = @cmp
                ORDER BY SortOrder, [KEY]; ";

            if (FIRST_OPTION_YN == "Y")
            {
                sql = @" SELECT 
                    0 AS SortOrder,
                    '' AS [KEY], 
                    '--請選擇--' AS [DESC]
                UNION ALL " + sql;

            }

            l_ht.Clear();
            l_ht.Add("@cmp", new StructureSQLParameter(cmp, SqlDbType.NVarChar));
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = name;
            return l_dt;
        }
        #endregion

        #region 負責人下拉
        public static DataTable GET_CROPBATCH_FAMERNO_DL(string name, string cropbatchno, string FIRST_OPTION_YN)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @"
                            SELECT DISTINCT CBM.CBM_FARMERNO AS [KEY]
                                , FER.FER_FARMERNAME AS [DESC]
                                FROM AGCCROPBATCHM CBM 
                                LEFT OUTER JOIN AGBFARMER FER ON CBM.CBM_FARMERNO=FER.FER_FARMERNO AND CBM.CBM_CMP=FER.FER_CMP
                            WHERE CBM_CROPBATCHNO = @CBM_CROPBATCHNO; ";

            if (FIRST_OPTION_YN == "Y")
            {
                sql = @" SELECT '' AS [KEY] , '--請選擇--' AS [DESC]  UNION " + sql;

            }

            l_ht.Clear();
            l_ht.Add("@CBM_CROPBATCHNO", new StructureSQLParameter(cropbatchno, SqlDbType.NVarChar));
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = name;
            return l_dt;
        }
        public static DataTable GET_FAMERNO_DL(string name, string cmp, string farmid, string farmerno, string FIRST_OPTION_YN)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @" SELECT 
                                FER_FARMERNO AS [KEY], FER_FARMERNAME AS [DESC]
                            FROM AGBFARMER 
                            WHERE 1=1
                            AND FER_FARMID  = @FER_FARMID
                            AND FER_FARMERNO  = @FER_FARMERNO
                            AND FER_CMP  = @FER_CMP; ";

            if (FIRST_OPTION_YN == "Y")
            {
                sql = @" SELECT '' AS [KEY] , '--請選擇--' AS [DESC]  UNION " + sql;

            }

            l_ht.Clear();
            l_ht.Add("@FER_CMP", new StructureSQLParameter(cmp, SqlDbType.NVarChar));
            int.TryParse(farmid, out int _farmid);
            l_ht.Add("@FER_FARMID", new StructureSQLParameter(_farmid, SqlDbType.Int));
            l_ht.Add("@FER_FARMERNO", new StructureSQLParameter(farmerno, SqlDbType.NVarChar));
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = name;
            return l_dt;
        }
        public static DataTable GET_FAMERNO_DL(string name, string cmp, string farmid, string FIRST_OPTION_YN)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @" SELECT 
                                FER_FARMERNO AS [KEY], FER_FARMERNAME AS [DESC]
                            FROM AGBFARMER 
                            WHERE 1=1
                            AND FER_FARMID  = @FER_FARMID
                            AND FER_CMP  = @FER_CMP; ";

            if (FIRST_OPTION_YN == "Y")
            {
                sql = @" SELECT '' AS [KEY] , '--請選擇--' AS [DESC]  UNION " + sql;

            }

            l_ht.Clear();
            l_ht.Add("@FER_CMP", new StructureSQLParameter(cmp, SqlDbType.NVarChar));
            int.TryParse(farmid, out int _farmid);
            l_ht.Add("@FER_FARMID", new StructureSQLParameter(_farmid, SqlDbType.Int));
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = name;
            return l_dt;
        }
        public static DataTable GET_FAMERNO_DL(string name, string cmp, string FIRST_OPTION_YN)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @" SELECT 
                                FER_FARMERNO AS [KEY], FER_FARMERNAME AS [DESC]
                            FROM AGBFARMER 
                            WHERE 1=1
                            AND FER_CMP  = @FER_CMP; ";

            if (FIRST_OPTION_YN == "Y")
            {
                sql = @" SELECT '' AS [KEY] , '--請選擇--' AS [DESC]  UNION " + sql;

            }

            l_ht.Clear();
            l_ht.Add("@FER_CMP", new StructureSQLParameter(cmp, SqlDbType.NVarChar));
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = name;
            return l_dt;
        }
        public static DataTable GET_BATCH_FAMERNO_DL(string name, string cmp, string FIRST_OPTION_YN)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @" SELECT 
                                FER_FARMERNO AS [KEY], FER_FARMERNAME AS [DESC]
                            FROM AGBFARMER 
                            WHERE 1=1
                            AND FER_CMP  = @FER_CMP; ";

            if (FIRST_OPTION_YN == "Y")
            {
                sql = @" SELECT '' AS [KEY] , '--請選擇--' AS [DESC]  UNION " + sql;

            }

            l_ht.Clear();
            l_ht.Add("@FER_CMP", new StructureSQLParameter(cmp, SqlDbType.NVarChar));
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = name;
            return l_dt;
        }
        public static Boolean IsAdmin(UserInfoData user)
        {
            if (user.PASS_TYPE == "M")
            {
                return true;
            }
            return false;
        }
        public static Boolean IsFarmermanager(UserInfoData user)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @" SELECT 
                                farmerno
                            FROM AGBFARMER 
                            JOIN SYSPASMI ON farmerno = fer_farmerno
                            WHERE 1=1
                            AND cmp = @cmp 
                            AND pass_no = @pno 
                            AND (pass_type = 'M' OR fer_isfarmermanager = '1'); ";

            l_ht.Clear();
            l_ht.Add("@cmp", new StructureSQLParameter(user.CMP, SqlDbType.NVarChar));
            l_ht.Add("@pno", new StructureSQLParameter(user.PNO, SqlDbType.NVarChar));
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            if (l_dt.Rows.Count > 0)
            {
                return true;
            }
            return false;
        }
        public static Boolean IsFarmermanager(UserInfoData user, string farmid)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @" SELECT 
                                farmerno
                            FROM AGBFARMER 
                            JOIN SYSPASMI ON farmerno = fer_farmerno
                            WHERE 1=1
                            AND cmp = @cmp 
                            AND pass_no = @pno 
                            AND (pass_type = 'M' OR fer_isfarmermanager = '1')
                            AND fer_farmid = @farmid; ";

            l_ht.Clear();
            l_ht.Add("@cmp", new StructureSQLParameter(user.CMP, SqlDbType.NVarChar));
            l_ht.Add("@pno", new StructureSQLParameter(user.PNO, SqlDbType.NVarChar));
            int.TryParse(farmid, out int _farmid);
            l_ht.Add("@farmid", new StructureSQLParameter(_farmid, SqlDbType.Int));
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            if (l_dt.Rows.Count > 0)
            {
                return true;
            }
            return false;
        }
        public static Boolean IsOtherFarmermanager(string cmp, string pno, string farmid)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @" SELECT 
                                farmerno
                            FROM AGBFARMER 
                            JOIN SYSPASMI ON farmerno = fer_farmerno
                            WHERE 1=1
                            AND cmp = @cmp 
                            AND pass_no = @pno 
                            AND fer_isfarmermanager = '1'
                            AND fer_farmid <> @farmid; ";

            l_ht.Clear();
            l_ht.Add("@cmp", new StructureSQLParameter(cmp, SqlDbType.NVarChar));
            l_ht.Add("@pno", new StructureSQLParameter(pno, SqlDbType.NVarChar));
            int.TryParse(farmid, out int _farmid);
            l_ht.Add("@farmid", new StructureSQLParameter(_farmid, SqlDbType.Int));
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            if (l_dt.Rows.Count > 0)
            {
                return true;
            }
            return false;
        }
        #endregion

        #region 農地下拉
        public static DataTable GET_FARMLAND_DL(string name, string cropbatchno, string FIRST_OPTION_YN)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @"
                            SELECT distinct M.cbl_landid AS [KEY], FLM.FLM_LANDNAME  AS [DESC]
                                FROM AGCCROPBATCHLANDD M 
                                left outer join AGBFARMLANDM FLM ON M.CBL_LANDID=FLM.FLM_LANDID AND M.CBL_CMP=FLM.FLM_CMP 
                                left outer join AGASECTION S ON FLM.FLM_SECTION=S.SECTCODE
                                WHERE 1=1
                                AND M.CBL_CROPBATCHNO = @CBL_CROPBATCHNO ; ";

            if (FIRST_OPTION_YN == "Y")
            {
                sql = @" SELECT '' AS [KEY] , '--請選擇--' AS [DESC]  UNION " + sql;

            }

            l_ht.Clear();
            l_ht.Add("@CBL_CROPBATCHNO", new StructureSQLParameter(cropbatchno, SqlDbType.NVarChar));
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = name;
            return l_dt;
        }
        public static DataTable GET_FARMLAND_DL(string name, string cmp, string farmid, string FIRST_OPTION_YN)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @" SELECT 
                                CONVERT(nvarchar(1000), FLM_LANDID) AS [KEY], FLM_LANDNAME AS [DESC]
                            FROM AGBFARMLANDM
                            WHERE 1=1
                            AND FLM_FARMID  = @FLM_FARMID
                            AND FLM_CMP  = @FLM_CMP; ";

            if (FIRST_OPTION_YN == "Y")
            {
                sql = @" SELECT '' AS [KEY] , '--請選擇--' AS [DESC]  UNION " + sql;

            }

            l_ht.Clear();
            l_ht.Add("@FLM_CMP", new StructureSQLParameter(cmp, SqlDbType.NVarChar));
            int.TryParse(farmid, out int _farmid);
            l_ht.Add("@FLM_FARMID", new StructureSQLParameter(_farmid, SqlDbType.Int));
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = name;
            return l_dt;
        }
        public static DataTable GET_FARMLAND_DL(string name, string cmp, string farmid, string farmerno, string FIRST_OPTION_YN)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @" SELECT 
                                CONVERT(nvarchar(1000), FLM_LANDID) AS [KEY], FLM_LANDNAME AS [DESC]
                            FROM AGBFARMLANDM
                            WHERE 1=1
                            AND FLM_FARMID  = @FLM_FARMID
                            AND FLM_FAMERNO  = @FLM_FAMERNO
                            AND FLM_CMP  = @FLM_CMP; ";

            if (FIRST_OPTION_YN == "Y")
            {
                sql = @" SELECT '' AS [KEY] , '--請選擇--' AS [DESC]  UNION " + sql;

            }

            l_ht.Clear();
            l_ht.Add("@FLM_CMP", new StructureSQLParameter(cmp, SqlDbType.NVarChar));
            l_ht.Add("@FLM_FAMERNO", new StructureSQLParameter(farmerno, SqlDbType.NVarChar));
            int.TryParse(farmid, out int _farmid);
            l_ht.Add("@FLM_FARMID", new StructureSQLParameter(_farmid, SqlDbType.Int));
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = name;
            return l_dt;
        }
        #endregion

        #region 肥料下拉
        public static DataTable GET_BRAND_DL(string name, string cmp, string farmid, string FIRST_OPTION_YN)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @" SELECT 
                                BRA_BRANDNO AS [KEY], BRA_BRANDNAME AS [DESC]
                            FROM AGBBRAND
                            WHERE 1=1
                            AND BRA_FARMID  = @BRA_FARMID
                            AND BRA_CMP  = @BRA_CMP
                            AND BRA_DELYN  = 'N'; ";

            if (FIRST_OPTION_YN == "Y")
            {
                sql = @" SELECT '' AS [KEY] , '--請選擇--' AS [DESC]  UNION " + sql;

            }

            l_ht.Clear();
            l_ht.Add("@BRA_CMP", new StructureSQLParameter(cmp, SqlDbType.NVarChar));
            int.TryParse(farmid, out int _farmid);
            l_ht.Add("@BRA_FARMID", new StructureSQLParameter(_farmid, SqlDbType.Int));
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = name;
            return l_dt;
        }
        #endregion

        #region 農藥下拉
        public static DataTable GET_PEST_DL(string name, string cmp, string farmid, string FIRST_OPTION_YN)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @" SELECT 
                                PM_PESTNO AS [KEY], PM_PESTNAME AS [DESC]
                            FROM AGBPESTICIDEM
                            WHERE 1=1
                            AND PM_FARMID  = @PM_FARMID
                            AND PM_CMP  = @PM_CMP
                            AND PM_DELYN  = 'N'; ";

            if (FIRST_OPTION_YN == "Y")
            {
                sql = @" SELECT '' AS [KEY] , '--請選擇--' AS [DESC]  UNION " + sql;

            }

            l_ht.Clear();
            l_ht.Add("@PM_CMP", new StructureSQLParameter(cmp, SqlDbType.NVarChar));
            int.TryParse(farmid, out int _farmid);
            l_ht.Add("@PM_FARMID", new StructureSQLParameter(_farmid, SqlDbType.Int));
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = name;
            return l_dt;
        }
        #endregion

        #region 肥料下拉
        public static DataTable GET_AGB007F_BRAND_DL(string name, string cmp, string farmid)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @" SELECT bra_brandno AS [KEY],bra_brandname
                 AS [DESC],bra_weightunit FROM agbbrand
                 WHERE bra_cmp=@cmp AND bra_farmid=@farmid; ";

            l_ht.Clear();
            l_ht.Add("@cmp", new StructureSQLParameter(cmp, SqlDbType.NVarChar));
            int.TryParse(farmid, out int _farmid);
            l_ht.Add("@farmid", new StructureSQLParameter(_farmid, SqlDbType.Int));
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = name;
            return l_dt;
        }
        #endregion

        #region 農藥下拉
        public static DataTable GET_AGB007F_PEST_DL(string name, string cmp, string farmid, string cropid)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @" 
                SELECT pm_pestno as [KEY] ,pm_pestno+'_'+pm_pestname AS [DESC],fpd_dosage AS [PM_DOSAGE],fpd_unit AS [PM_UNIT] FROM AGBPESTICIDEM pm
                LEFT JOIN AGBPESTICIDED fpd 
                ON pm_cmp=fpd_cmp 
                AND pm_farmid=fpd_farmid 
                AND pm_pestno=fpd_pestno
                WHERE pm_cmp=@cmp  
                AND fpd_cropid=@cropid
                AND pm_farmid=@farmid; ";

            l_ht.Clear();
            l_ht.Add("@cmp", new StructureSQLParameter(cmp, SqlDbType.NVarChar));
            int.TryParse(farmid, out int _farmid);
            l_ht.Add("@farmid", new StructureSQLParameter(_farmid, SqlDbType.Int));
            l_ht.Add("@cropid", new StructureSQLParameter(cropid, SqlDbType.NVarChar));
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = name;
            return l_dt;
        }
        #endregion

        #region 履歷組織下拉
        public static DataTable GET_TAFTCLASS_DL(string name, string FIRST_OPTION_YN)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @" SELECT 
                tc_classserno AS [KEY] 
                ,tc_classid AS [DESC]
                ,tc_classname AS [NAME]
                FROM agttaftclass tc
                WHERE 1=1; ";

            if (FIRST_OPTION_YN == "Y")
            {
                sql = @" SELECT '' AS [KEY] , '--請選擇--' AS [DESC], '--請選擇--' AS [NAME] UNION  " + sql;
            }

            l_ht.Clear();
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = name;
            return l_dt;
        }
        #endregion

        #region 履歷負責人下拉
        public static DataTable GET_TAFTFARMER_DL(string name, string CLASSSERNO, string FIRST_OPTION_YN)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @" SELECT 
                tf.tf_farmerno AS [KEY] 
                ,tf.tf_farmername AS [DESC]
                FROM agttaftfarmer tf
                WHERE 1=1
                AND tf_classserno=@classserno; ";

            if (FIRST_OPTION_YN == "Y")
            {
                sql = @" SELECT '' AS [KEY] , '--請選擇--' AS [DESC] UNION " + sql;
            }

            l_ht.Clear();
            l_ht.Add("@classserno", new StructureSQLParameter(CLASSSERNO, SqlDbType.NVarChar));
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = name;
            return l_dt;
        }
        #endregion

        #region 履歷農地下拉
        public static DataTable GET_TAFTFARMLAND_DL(string name, string CLASSSERNO, string FIRST_OPTION_YN)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @" SELECT 
                tflm.tflm_landno AS [KEY] 
                ,CONCAT(tflm.tflm_landsectionname, tflm.tflm_landname, '_', tf.tf_farmername) AS [DESC]
                ,tflm.tflm_farmerno
                ,tflm.tflm_countyname
                ,tflm.tflm_townname
                ,tflm.tflm_landsectionid
                ,tflm.tflm_landsectionname
                ,tflm.tflm_landname
                ,tflm.tflm_culturearea
                FROM agttaftfarmlandm tflm
                LEFT OUTER JOIN agttaftfarmer tf ON tf.tf_farmerno = tflm.tflm_farmerno 
                WHERE 1=1
                AND tflm_classserno=@classserno; ";

            if (FIRST_OPTION_YN == "Y")
            {
                sql = @" SELECT '' AS [KEY] , '--請選擇--' AS [DESC]
                ,NULL AS tflm_farmerno
                ,'' AS tflm_countyname
                ,'' AS tflm_townname
                ,NULL AS tflm_landsectionid
                ,'' AS tflm_landsectionname
                ,'' AS tflm_landname
                ,NULL AS tflm_culturearea  UNION  " + sql;
            }

            l_ht.Clear();
            l_ht.Add("@classserno", new StructureSQLParameter(CLASSSERNO, SqlDbType.NVarChar));
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = name;
            return l_dt;
        }
        #endregion

        #region 履歷肥料名稱下拉
        public static DataTable GET_TAFTBRAND_DL(string name, string CLASSSERNO, string FIRST_OPTION_YN)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @" SELECT 
                tba_brandno AS [KEY] , 
                CONCAT(tba_brandno, '-', tba_brandname) AS [DESC],
                tba_brandname,
                tba_companyname,
                tba_factoryname
                FROM agttaftbrand tba
                WHERE 1=1
                AND tba_classserno=@classserno; ";

            if (FIRST_OPTION_YN == "Y")
            {
                sql = @" SELECT '' AS [KEY] , '--請選擇--' AS [DESC],
                    '' AS tba_brandname,
                    '' AS tba_companyname,
                    '' AS tba_factoryname  UNION " + sql;
            }

            l_ht.Clear();
            l_ht.Add("@classserno", new StructureSQLParameter(CLASSSERNO, SqlDbType.NVarChar));
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = name;
            return l_dt;
        }
        #endregion

        #region 專家品種名稱下拉
        public static DataTable GET_CROP_BREED_DL(string name, string CMP, string FARM_ID, string CROP_ID, string FIRST_OPTION_YN)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @" SELECT bcb_breedid AS [KEY] , bcb_breedname AS [DESC]
                  FROM agbcropbreed
                  WHERE 1=1
                  AND bcb_cmp=@cmp 
                  AND bcb_farmid=@farmid
                  AND bcb_cropid=@cropid";

            if (FIRST_OPTION_YN == "Y")
            {
                sql = @" SELECT '' AS [KEY] , '--請選擇--' AS [DESC]  UNION " + sql;

            }

            l_ht.Clear();
            l_ht.Add("@cmp", new StructureSQLParameter(CMP, SqlDbType.NVarChar));
            int.TryParse(FARM_ID, out int _farmid);
            l_ht.Add("@farmid", new StructureSQLParameter(_farmid, SqlDbType.Int));
            l_ht.Add("@cropid", new StructureSQLParameter(CROP_ID, SqlDbType.NVarChar));
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = name;
            return l_dt;
        }
        public static DataTable GET_BREED_DL(string name, string CROP_ID, string FIRST_OPTION_YN)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @" SELECT acb_breedid AS [KEY] , acb_breedname AS [DESC]
                  FROM agacropbreed
                  WHERE 1=1
                  AND acb_cropid=@crop_id ";

            if (FIRST_OPTION_YN == "Y")
            {
                sql = @" SELECT '' AS [KEY] , '自建-不對應專家品種' AS [DESC]  UNION " + sql;

            }

            l_ht.Clear();
            l_ht.Add("@crop_id", new StructureSQLParameter(CROP_ID, SqlDbType.NVarChar));
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = name;
            return l_dt;
        }
        #endregion

        #region 履歷品種名稱下拉
        public static DataTable GET_TAFTBREED_DL(string name, string CROP_ID, string CLASSSERNO, string FIRST_OPTION_YN)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @" SELECT tbe_breedno AS [KEY] , tbe_breedname AS [DESC]
                FROM agttaftbreed 
                WHERE 1=1
                AND tbe_cropid = @crop_id
                AND tbe_classserno = @classserno";

            if (FIRST_OPTION_YN == "Y")
            {
                sql = @" SELECT '' AS [KEY] , '--請選擇--' AS [DESC]  UNION " + sql;

            }

            l_ht.Clear();
            l_ht.Add("@crop_id", new StructureSQLParameter(CROP_ID, SqlDbType.NVarChar));
            l_ht.Add("@classserno", new StructureSQLParameter(CLASSSERNO, SqlDbType.NVarChar));
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = name;
            return l_dt;
        }
        #endregion

        #region 履歷農藥名稱下拉
        public static DataTable GET_TAFTPEST_DL(string name, string CLASSSERNO, string FIRST_OPTION_YN)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @" 
                SELECT 
                    hp.tpp_pestno AS [KEY], 
                    hp.tpp_pestid + '_' + hp.tpp_pestname + '_' + hp.tpp_brandname + '_' + COALESCE(comi.code_txt, '') + '-' + hp.tpp_pestamt AS [DESC] 
                FROM agttaftpestproduct hp
                LEFT JOIN SYSCOMMI comi 
                    ON hp.tpp_ptypeid = comi.code_no 
                    AND comi.comm_no = 'PEST_TYPE'
                WHERE tpp_classserno=@classserno";

            if (FIRST_OPTION_YN == "Y")
            {
                sql = @" SELECT '' AS [KEY] , '--請選擇--' AS [DESC]  UNION " + sql;

            }

            l_ht.Clear();
            l_ht.Add("@classserno", new StructureSQLParameter(CLASSSERNO, SqlDbType.NVarChar));
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = name;
            return l_dt;
        }
        #endregion

        #region 防檢局建議用藥下拉
        public static DataTable GET_APHIAPEST_DL(string name, string farmid, string FIRST_OPTION_YN)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @"
                --過濾使用者作物 防檢局農藥下拉
                SELECT '自定義農藥' AS [DESC],'-1' AS [KEY] 
                    ,'' AS al_tab109 
                    ,'' AS al_tab112 
                    ,'' AS al_tab122 
                    ,'' AS al_tab116 
                    ,'' AS al_tab114 
                    ,'' AS al_tab120 
                    ,'' AS al_tab103 
                    ,'' AS al_tab119 
                    ,'' AS al_tab125 
                    ,'' AS al_tab127 UNION ALL 
                SELECT 
                  al_tab112 + '-' + al_tab122 + ' 許可證號: ' + al_tab118 + '-'+al_tab115+'-'+al_tab116 AS [DESC], 
                  CASE 
                    WHEN al_tab101 = 10 THEN '1'+al_tab118 ---- 登記種類+顯示許可證號
                    WHEN al_tab101 = 20 THEN '2'+al_tab118 
                    WHEN al_tab101 = 30 THEN '3'+al_tab118 
                    WHEN al_tab101 = 40 THEN '4'+al_tab118 
                    ELSE '' END AS [KEY]
                , al_tab109 AS al_tab109
                , al_tab112 AS al_tab112
                , al_tab122 AS al_tab122
                , al_tab116 AS al_tab116
                , al_tab114 AS al_tab114
                , al_tab120 AS al_tab120
                , al_tab103 AS al_tab103
                , al_tab119 AS al_tab119
                , al_tab125 AS al_tab125
                , al_tab127 AS al_tab127
                FROM (
                  SELECT DISTINCT 
                    al_tab101, -- 國內外
                    al_tab102, al_tab103, al_tab104, -- 公司，106是進口國家
                    al_tab106, al_tab107, al_tab108, -- 國外公司名
                    al_tab109, al_tab110, al_tab111, al_tab112, al_tab114, al_tab115, al_tab116, -- 農藥普通名資料
                    al_tab118, al_tab119, al_tab121, al_tab122, al_tab125, al_tab126, al_tab120 , al_tab127 
                  FROM agkaphialicence al -- 農藥資料
                  LEFT JOIN agkaphiarange ar  -- 普通名農藥使用範圍
                    ON al.al_tab109 = ar.ar_tab201  -- 農藥普通名代碼
                    AND al.al_tab114 = ar.ar_tab203 -- 劑型
                    AND al.al_tab116 = ar.ar_tab204 -- 成份
                  WHERE --al_tab122 <> '' AND  -- 去除空白 
                   ar_tab206 IN (
                      SELECT af_tab301+af_tab3011+af_tab302+af_tab303  -- 抓該使用者建立的常用作物有哪幾種，過濾這幾種作物農藥
                      FROM agbcrop fc
                      LEFT JOIN agacrop ac ON ac.ac_cropid = fc.bc_cropid
	                  LEFT JOIN agkaphiafarm af on af.af_tab304=bc_cropname
                      WHERE fc.bc_farmid = @farmid --帶入農場id
                AND al_tab128 not in('5','6','8')--撤銷類別，5:廢止、6:撤銷、8:逾期廢止、9:申請廢止
                    ) -- 使用 IN 來帶入多個 ac_aphiacropid --測試可用farmid=1測
                ) t;
            ";

            if (FIRST_OPTION_YN == "Y")
            {
                sql = @" SELECT '' AS [KEY] , '--請選擇--' AS [DESC] UNION " + sql;

            }

            l_ht.Clear();
            l_ht.Add("@farmid", new StructureSQLParameter(farmid, SqlDbType.NVarChar));
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = name;
            return l_dt;
        }
        #endregion

        #region 履歷工作類別下拉
        public static DataTable GET_TAFTOPERATIONTYPEID_DL(string name, string cropid, string FIRST_OPTION_YN)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @" 
                SELECT tt_operationtypeid AS [KEY],
                    tt_operationtypename AS [DESC]
                FROM agttaftopoperation
	                WHERE 1=1
	                AND tt_cropid = @cropid
		        GROUP BY tt_operationtypeid,tt_operationtypename
                ";

            if (FIRST_OPTION_YN == "Y")
            {
                sql = @" SELECT '' AS [KEY] , '--請選擇--' AS [DESC]  UNION " + sql;
            }

            l_ht.Clear();
            l_ht.Add("@cropid", new StructureSQLParameter(cropid, SqlDbType.NVarChar));
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = name;
            return l_dt;
        }
        #endregion

        #region 履歷工作項目下拉
        public static DataTable GET_TAFTOPERATIONID_DL(string name, string cropid, string operationtypeid, string FIRST_OPTION_YN)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @" 
                SELECT ''AS[KEY], '自定義工作項目' AS [DESC], '' AS tt_pest, '' AS tt_fert, '' AS tt_other, '' AS tt_organic, '' AS tt_taftstate

                UNION ALL

                SELECT tt_operationid AS [KEY], tt_operationname AS [DESC], tt_pest AS tt_pest, tt_fert AS tt_fert, tt_other AS tt_other, tt_organic AS tt_organic, tt_taftstate AS tt_taftstate  
                FROM agttaftopoperation
	                WHERE tt_cropid = @cropid 
                    AND tt_operationtypeid = @operationtypeid
                ";

            if (FIRST_OPTION_YN == "Y")
            {
                sql = @" SELECT '' AS [KEY] , '--請選擇--' AS [DESC], '' AS tt_pest, '' AS tt_fert, '' AS tt_other, '' AS tt_organic, '' AS tt_taftstate UNION " + sql;

            }

            l_ht.Clear();
            l_ht.Add("@cropid", new StructureSQLParameter(cropid, SqlDbType.NVarChar));
            l_ht.Add("@operationtypeid", new StructureSQLParameter(operationtypeid, SqlDbType.NVarChar));
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = name;
            return l_dt;
        }
        #endregion

        #region 工作類別下拉
        public static DataTable GET_OPERATIONTYPEID_DL(string name, string cmp, string farmid, string cropid, string FIRST_OPTION_YN)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @" 
                SELECT distinct co_operationtypeid AS [KEY], tt_operationtypename AS [DESC]   
                FROM agbcropoperation co 
                inner JOIN  (
                    select distinct tt_operationtypeid, tt_operationtypename
                    from agttaftopoperation
	                WHERE tt_cropid = @cropid OR '' = @cropid 
	            ) tt on co.co_operationtypeid=tt.tt_operationtypeid 
	                WHERE co_cmp = @cmp AND co_farmid = @farmid
                ";

            if (FIRST_OPTION_YN == "Y")
            {
                sql = @" SELECT '' AS [KEY] , '--請選擇--' AS [DESC] UNION " + sql;

            }

            l_ht.Clear();
            l_ht.Add("@cmp", new StructureSQLParameter(cmp, SqlDbType.NVarChar));
            int.TryParse(farmid, out int _farmid);
            l_ht.Add("@farmid", new StructureSQLParameter(_farmid, SqlDbType.Int));
            l_ht.Add("@cropid", new StructureSQLParameter(cropid, SqlDbType.NVarChar));
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = name;
            return l_dt;
        }
        #endregion

        #region 工作項目下拉
        public static DataTable GET_OPERATIONID_DL(string name, string cmp, string farmid, string operationtypeid, string FIRST_OPTION_YN)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @" 
                SELECT co_operationid AS [KEY], co_operationname AS [DESC], CO_OTHERYN, CO_FERTYN, CO_PESTYN
                FROM AGBCROPOPERATION
	                WHERE co_cmp = @cmp AND co_farmid = @farmid AND co_operationtypeid = @operationtypeid
                ";

            if (FIRST_OPTION_YN == "Y")
            {
                sql = @" SELECT '' AS [KEY] , '--請選擇--' AS [DESC], '' AS CO_OTHERYN, '' AS CO_FERTYN, '' AS CO_PESTYN UNION " + sql;

            }

            l_ht.Clear();
            l_ht.Add("@cmp", new StructureSQLParameter(cmp, SqlDbType.NVarChar));
            int.TryParse(farmid, out int _farmid);
            l_ht.Add("@farmid", new StructureSQLParameter(_farmid, SqlDbType.Int));
            l_ht.Add("@operationtypeid", new StructureSQLParameter(operationtypeid, SqlDbType.NVarChar));
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = name;
            return l_dt;
        }
        #endregion

        #region 防檢局用藥量查詢
        public static DataTable GET_AGKAPHIAINSECT(string name, string ar_tab201, string ar_tab204, string ar_tab203)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @" 
                SELECT 
                   ar_tab205--混合註記
                  ,ai_tab404 --防治對象
                  ,ar_tab208--用藥公升
  
                  ,ar_tab209--稀釋倍數
                  ,ar_tab210--使用時期
                  ,ar_tab211--施藥間隔
                  ,ar_tab212--施藥次數
                  ,ar_tab213--安全採收期
                  ,ar_tab220--注意事項
                  ,ar_tab217--施藥方法
                  FROM agkaphiarange ar
                  LEFT JOIN agkaphiainsect ai on ar.ar_tab207=ai_tab401+ai_tab4011+ai_tab402+ai_tab403
                   WHERE ar_tab201=@ar_tab201
                   AND ar_tab204=@ar_tab204
                   AND ar_tab203=@ar_tab203
                   AND (-- 保留空字串的資料
                    ar_tab218 = '' OR ar_tab221 = ''
                    OR 
                    -- 轉換並篩選 ar_tab218 年限
                    (TRY_CONVERT(DATETIME, 
                        CAST((LEFT(ar_tab218, 3) + 1911) AS CHAR(4)) 
                        + RIGHT(ar_tab218, 4), 120) > CAST(GETDATE() AS DATE))
                    OR 
                    -- 轉換並篩選 ar_tab221年限
                    (TRY_CONVERT(DATETIME, 
                        CAST((LEFT(ar_tab221, 3) + 1911) AS CHAR(4)) 
                        + RIGHT(ar_tab221, 4), 120) > CAST(GETDATE() AS DATE)))
                ";

            l_ht.Clear();
            l_ht.Add("@ar_tab201", new StructureSQLParameter(ar_tab201, SqlDbType.NVarChar));
            l_ht.Add("@ar_tab204", new StructureSQLParameter(ar_tab204, SqlDbType.NVarChar));
            l_ht.Add("@ar_tab203", new StructureSQLParameter(ar_tab203, SqlDbType.NVarChar));
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = name;
            return l_dt;
        }
        #endregion

        #region 縣市下拉
        public static DataTable GET_CITY_DL(string name, string FIRST_OPTION_YN)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @" 
                SELECT cityid1　AS [KEY],cityname AS [DESC]  
                FROM agacity
                ";

            if (FIRST_OPTION_YN == "Y")
            {
                sql = @" SELECT '' AS [KEY] , '--請選擇--' AS [DESC] UNION " + sql;

            }

            l_ht.Clear();
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = name;
            return l_dt;
        }
        #endregion

        #region 鄉鎮下拉
        public static DataTable GET_TOWN_DL(string name, string city_id, string FIRST_OPTION_YN)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @" 
                 SELECT townid1　AS [KEY],townname　AS [DESC]  FROM agatown
                    WHERE cityid1=@city_id
                ";

            if (FIRST_OPTION_YN == "Y")
            {
                sql = @" SELECT '' AS [KEY] , '--請選擇--' AS [DESC] UNION " + sql;

            }

            l_ht.Clear();
            l_ht.Add("@city_id", new StructureSQLParameter(city_id, SqlDbType.NVarChar));
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = name;
            return l_dt;
        }
        #endregion

        #region 地段下拉
        public static DataTable GET_SECTION_DL(string name, string town_id, string FIRST_OPTION_YN)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @" 
                SELECT sectcode AS [KEY],sectstr　AS [DESC]  FROM agasection
                    WHERE townid1=@town_id
                ";

            if (FIRST_OPTION_YN == "Y")
            {
                sql = @" SELECT '' AS [KEY] , '--請選擇--' AS [DESC] UNION " + sql;

            }

            l_ht.Clear();
            l_ht.Add("@town_id", new StructureSQLParameter(town_id, SqlDbType.NVarChar));
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = name;
            return l_dt;
        }
        #endregion

        #region 防治對象下拉
        public static DataTable GET_APHIAINSECT_DL(string name, string cropid, string[] pestnos, string FIRST_OPTION_YN)
        {
            DBController l_dbc = new DBController();

            string sql_dl = "";
            Hashtable l_ht_dl = new Hashtable();
            l_ht_dl.Clear();

            DataTable l_dt = new DataTable();
            Hashtable l_ht = new Hashtable();
            string sql = @" 
                SELECT AC_CROPID
                    ,AC_CROPNAME
                    ,AC_APHIACROPID
                FROM agacrop
                WHERE AC_CROPID=@cropid;
                ";

            l_ht.Clear();
            l_ht.Add("@cropid", new StructureSQLParameter(cropid, SqlDbType.NVarChar));
            l_dt = l_dbc.FillDataTable(sql, l_ht);

            string tab206 = "";
            if (l_dt != null && l_dt.Rows.Count > 0)
            {
                tab206 = l_dt.Rows[0]["AC_APHIACROPID"].ToString();
            }

            for (int i = 0; i < pestnos.Length; i++)
            {
                string pestno = pestnos[i];
                l_dt = new DataTable();
                l_ht = new Hashtable();
                sql = @" 
                SELECT PM_APHIAPESTNO,PM_PESTAMT,PM_PTYPEID
                FROM agbpesticidem
                WHERE PM_PESTNO=@pestno;
                ";

                l_ht.Clear();
                l_ht.Add("@pestno", new StructureSQLParameter(pestno, SqlDbType.NVarChar));
                l_dt = l_dbc.FillDataTable(sql, l_ht);

                string tab201 = "";
                string tab203 = "";
                string tab204 = "";
                if (l_dt != null && l_dt.Rows.Count > 0)
                {
                    tab201 = l_dt.Rows[0]["PM_APHIAPESTNO"].ToString();
                    tab203 = l_dt.Rows[0]["PM_PESTAMT"].ToString();
                    tab204 = l_dt.Rows[0]["PM_PTYPEID"].ToString();
                }

                if (sql_dl != "")
                {
                    sql_dl = sql_dl + " UNION ";
                }
                else
                {
                    l_ht_dl.Add("@tab206", new StructureSQLParameter(tab206, SqlDbType.NVarChar));
                }

                sql_dl = sql_dl + @" 
                SELECT ai_tab401+ai_tab4011+ai_tab402+ai_tab403 [KEY],ai_tab404 [DESC] FROM agkaphiarange
                LEFT JOIN agkaphiainsect ON ai_tab401+ai_tab4011+ai_tab402+ai_tab403 =ar_tab207";
                sql_dl = sql_dl + $" WHERE ar_tab206=@tab206 --主檔作物ID ";
                sql_dl = sql_dl + $" AND ar_tab201=@tab201{i} --明細檔農藥普通名ID 農藥檔[agbpesticidem]的pm_aphiapestno ";
                sql_dl = sql_dl + $" AND ar_tab203=@tab203{i} --劑型代號 ";
                sql_dl = sql_dl + $" AND ar_tab204=@tab204{i} --含量內容 ";

                l_ht_dl.Add($"@tab201{i}", new StructureSQLParameter(tab201, SqlDbType.NVarChar));
                l_ht_dl.Add($"@tab203{i}", new StructureSQLParameter(tab203, SqlDbType.NVarChar));
                l_ht_dl.Add($"@tab204{i}", new StructureSQLParameter(tab204, SqlDbType.NVarChar));
            }

            if (FIRST_OPTION_YN == "Y")
            {
                sql_dl = @" SELECT '' AS [KEY] , '--請選擇--' AS [DESC] UNION " + sql_dl;
            }

            DataTable l_dt_dl = l_dbc.FillDataTable(sql_dl, l_ht_dl);
            l_dt_dl.TableName = name;
            return l_dt_dl;
        }
        #endregion
        
        #region 期作下拉
        public static DataTable GET_PERIOD_DL(string name, string crop_id, string FIRST_OPTION_YN)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @" SELECT * FROM ( {FIRST_OPTION_YN}
                    SELECT ap_periodid AS [KEY], ap_periodname AS [DESC], AP_SORTNO
                    FROM agaperiod
                ) AS combined
                ORDER BY CASE WHEN [AP_SORTNO] IS NULL THEN 1 ELSE 0 END, [AP_SORTNO] ";

            if (FIRST_OPTION_YN == "Y")
            {
                sql = sql.Replace(@"{FIRST_OPTION_YN}", @" SELECT '' AS [KEY] , '--請選擇--' AS [DESC], -1 AS [AP_SORTNO] UNION ");

            }
            sql = sql.Replace(@"{FIRST_OPTION_YN}", "");

            l_ht.Clear();
            l_ht.Add("@crop_id", new StructureSQLParameter(crop_id, SqlDbType.NVarChar));
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = name;
            return l_dt;
        }
        #endregion
        #region 是否下拉
        public static DataTable GET_YN_DL(string name, string FIRST_OPTION_YN)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @"  SELECT 'y' AS[KEY], '是' AS [DESC] 
                            UNION ALL
                            SELECT 'n' AS[KEY], '否' AS [DESC]
                            ";

            if (FIRST_OPTION_YN == "Y")
            {
                sql = @" SELECT '' AS [KEY] , '--請選擇--' AS [DESC] UNION " + sql;

            }

            l_ht.Clear();
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = name;
            return l_dt;
        }
        #endregion

        #region 作物生育期下拉
        public static DataTable GET_GROWTHPERIOD_DL(string name, string cropid, string FIRST_OPTION_YN)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @" 
                SELECT gp_growthperiodid as [KEY] ,gp_growthperiodname AS [DESC] 
                FROM agagrowthperiod m 
                WHERE gp_cropid=@cropid
                ORDER BY gp_sortno; ";

            l_ht.Clear();
            l_ht.Add("@cropid", new StructureSQLParameter(cropid, SqlDbType.NVarChar));
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = name;
            return l_dt;
        }
        public static DataTable GET_GROWTHPERIOD_DL(string name, string cropid)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @" 
                SELECT m.*
                FROM agagrowthperiod m 
                WHERE gp_cropid=@cropid
                ORDER BY gp_sortno; ";

            l_ht.Clear();
            l_ht.Add("@cropid", new StructureSQLParameter(cropid, SqlDbType.NVarChar));
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = name;
            return l_dt;
        }
        #endregion

        #region 栽培歷下拉
        public static DataTable GET_OPERATIONSCHEDULNO_DL(string name, string cmp, string farmid, string cropid, string FIRST_OPTION_YN)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @" 
                SELECT wsm_workscheduleno as [KEY] ,wsm_workschedulename AS [DESC] 
                FROM agcworkschedulem 
                WHERE wsm_cmp=@cmp
                AND wsm_farmid=@farmid
                AND wsm_cropid=@cropid
                ORDER BY [KEY]; ";

            if (FIRST_OPTION_YN == "Y")
            {
                sql = @" SELECT '' AS [KEY] , '--請選擇--' AS [DESC]  UNION " + sql;
            }
            l_ht.Clear();
            l_ht.Add("@cmp", new StructureSQLParameter(cmp, SqlDbType.NVarChar));
            int.TryParse(farmid, out int _farmid);
            l_ht.Add("@farmid", new StructureSQLParameter(_farmid, SqlDbType.Int));
            l_ht.Add("@cropid", new StructureSQLParameter(cropid, SqlDbType.NVarChar));
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = name;
            return l_dt;
        }
        #endregion

        #region 批次栽培工作下拉
        public static DataTable GET_CROPBATCH_DL(string name, string cmp, string farmid, string FIRST_OPTION_YN)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @" 
                SELECT cbm_cropbatchno as [KEY] ,cbm_cropbatchname AS [DESC] 
                FROM agccropbatchm 
                WHERE cbm_cmp=@cmp
                AND cbm_farmid=@farmid
                AND (cbm_enddate>getdate() OR cbm_enddate is null)
                AND (cbm_batchstatus='00' OR cbm_batchstatus='01')
                ORDER BY [KEY]; ";

            if (FIRST_OPTION_YN == "Y")
            {
                sql = @" SELECT '' AS [KEY] , '--請選擇--' AS [DESC]  UNION " + sql;
            }
            l_ht.Clear();
            l_ht.Add("@cmp", new StructureSQLParameter(cmp, SqlDbType.NVarChar));
            int.TryParse(farmid, out int _farmid);
            l_ht.Add("@farmid", new StructureSQLParameter(_farmid, SqlDbType.Int));
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = name;
            return l_dt;
        }
        #endregion

        #region 處方籤
        public static DataTable GET_PRESCRIPTION_DL(string name, string cmp, string farmid, string cropid, string type, string FIRST_OPTION_YN)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @" SELECT DISTINCT M.CPM_PRESCRIPTIONNO [KEY], M.CPM_PRESCRIPTIONNAME [DESC]
                FROM AGBCROPPRESCRIPTIONM M 
                LEFT OUTER JOIN AGBCROPPRESCRIPTIOND D ON M.CPM_PRESCRIPTIONNO=D.CPD_PRESCRIPTIONNO 
                WHERE 1=1 
	            AND M.CPM_FARMID = @FARMID
	            AND M.CPM_CROPID = @CROPID
	            AND M.CPM_PRESCRIPTIONTYPE = @TYPE;";

            if (FIRST_OPTION_YN == "Y")
            {
                sql = @" SELECT '' AS [KEY] , '--請選擇--' AS [DESC]  UNION " + sql;
            }

            l_ht.Clear();
            l_ht.Add("@FLM_CMP", new StructureSQLParameter(cmp, SqlDbType.NVarChar));
            int.TryParse(farmid, out int _farmid);
            l_ht.Add("@FARMID", new StructureSQLParameter(_farmid, SqlDbType.Int));
            l_ht.Add("@CROPID", new StructureSQLParameter(cropid, SqlDbType.NVarChar));
            l_ht.Add("@TYPE", new StructureSQLParameter(type, SqlDbType.NVarChar));
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = name;
            return l_dt;
        }
        public static DataTable GET_PRESCRIPTION(string name, string prescriptionno)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @" SELECT DISTINCT D.* 
                FROM AGBCROPPRESCRIPTIOND D
                WHERE 1=1 
	            AND D.CPD_PRESCRIPTIONNO = @PRESCRIPTIONNO;";

            l_ht.Clear();
            l_ht.Add("@PRESCRIPTIONNO", new StructureSQLParameter(prescriptionno, SqlDbType.NVarChar));
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = name;
            return l_dt;
        }
        #endregion


        public static DataTable GET_DTS_DL(string name, string FIRST_OPTION_YN)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @"
                select distinct m.SG_DTSNO AS [KEY], m.SG_DTSNAME AS [DESC]
                        from AGSGRHSENSORSET m
                        where 1=1 ; ";

            if (FIRST_OPTION_YN == "Y")
            {
                sql = @" SELECT '' AS [KEY] , '--請選擇--' AS [DESC]  UNION " + sql;

            }

            l_ht.Clear();
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = name;
            return l_dt;
        }


        #region 生育期
        public static DataTable GET_GROWTHPERIODID(string name, string wso_workscheduleno)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @"
                SELECT *
                FROM agcworkscheduleoperationd
                WHERE wso_workscheduleno = @wso_workscheduleno;";

            l_ht.Clear();
            int.TryParse(wso_workscheduleno, out int _wso_workscheduleno);
            l_ht.Add("@wso_workscheduleno", new StructureSQLParameter(_wso_workscheduleno, SqlDbType.Int));
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = name;
            return l_dt;
        }
        public static DataTable GET_ITEMNO(string name, string cwp_cropid, string cwp_breedno)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @"
                SELECT cwp_itemno
                FROM agacropweatherperiodd
                WHERE cwp_cropid = @cwp_cropid
                AND cwp_breedno = @cwp_breedno;";

            l_ht.Clear();
            l_ht.Add("@cwp_cropid", new StructureSQLParameter(cwp_cropid, SqlDbType.NVarChar));
            l_ht.Add("@cwp_breedno", new StructureSQLParameter(cwp_breedno, SqlDbType.NVarChar));
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = name;
            return l_dt;
        }
        public static DataTable GET_GROWTHPERIOD(string name, string cwv_itemno, string cwv_growthperiodid)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @"
                SELECT cwv.*, gp.gp_growthperiodname
                    
                FROM agacropweathervalued2 cwv 
                LEFT JOIN agagrowthperiod gp ON cwv.cwv_growthperiodid = gp.gp_growthperiodid AND cwv.cwv_cropid = gp.gp_cropid
                WHERE cwv.cwv_itemno = @cwv_itemno 
                AND cwv_growthperiodid = @cwv_growthperiodid
                ORDER BY gp.gp_sortno;";

            l_ht.Clear();
            l_ht.Add("@cwv_itemno", new StructureSQLParameter(cwv_itemno, SqlDbType.NVarChar));
            l_ht.Add("@cwv_growthperiodid", new StructureSQLParameter(cwv_growthperiodid, SqlDbType.NVarChar));
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = name;
            return l_dt;
        }
        #endregion

        #region 最近測站
        public static DataTable GET_STATION(string name, string cmp, string landid)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @"
                SELECT TOP 1
                    aws.ws_stno,
                    aws.ws_stnoname,
                    aws.ws_latitude,
                    aws.ws_longitude,
                    ROUND(
                        6371 * ACOS(
                            COS(RADIANS(CAST(ffg.flm_lat AS float))) * COS(RADIANS(CAST(aws.ws_latitude AS float))) *
                            COS(RADIANS(CAST(aws.ws_longitude AS float)) - RADIANS(CAST(ffg.flm_lon AS float))) +
                            SIN(RADIANS(CAST(ffg.flm_lat AS float))) * SIN(RADIANS(CAST(aws.ws_latitude AS float)))
                        ), 3
                    ) AS distance_km
                FROM agbfarmlandm ffg
                CROSS JOIN agkweatherstation aws
                WHERE ffg.flm_cmp = @cmp  
                  AND ffg.flm_landid = @landid
                  AND aws.ws_latitude IS NOT NULL 
                  AND aws.ws_longitude IS NOT NULL
                ORDER BY distance_km;";

            l_ht.Clear();
            l_ht.Add("@cmp", new StructureSQLParameter(cmp, SqlDbType.NVarChar));
            int.TryParse(landid, out int _landid);
            l_ht.Add("@landid", new StructureSQLParameter(_landid, SqlDbType.Int));
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = name;
            return l_dt;
        }
        #endregion


        #region 計算插秧日至今天的積溫
        public static DataTable GET_TARGET_GDD(string name, DateTime startDate, decimal targetGDD, DateTime today, string sd_dtsno, string wd_stno)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @"
                --計算插秧日至今天的積溫
                --DECLARE @startDate DATE = '2025-01-28';
                --DECLARE @targetGDD NUMERIC(10,1) = 1800;
                --DECLARE @today DATE = CAST(GETDATE() AS DATE);
                --DECLARE @sd_dtsno nvarchar(20)='';--230932
                --DECLARE @wd_stno nvarchar(20)='g2f82';

                WITH Dates AS (
                    SELECT TOP (DATEDIFF(DAY, @startDate, @today) + 1)
                        DATEADD(DAY, ROW_NUMBER() OVER (ORDER BY (SELECT NULL)) - 1, @startDate) AS obs_date
                    FROM master..spt_values
                ),
                SensorData AS (
                    SELECT
                        CAST(sd_datadate AS DATE) AS obs_date,
                        MAX(sd_sensordata) AS max_tx,
                        MIN(sd_sensordata) AS min_tx
                    FROM agssensordata
                    WHERE (sd_dtsno = @sd_dtsno　or @sd_dtsno is null or @sd_dtsno='')
                        AND sd_sensorno IN ('1','9')
                        AND sd_sensordata IS NOT NULL AND sd_sensordata > 0
                    GROUP BY CAST(sd_datadate AS DATE)
                ),
                WeatherData AS (
                    SELECT
                        CAST(wd_obstime AS DATE) AS obs_date,
                        MAX(wd_tx) AS max_tx,
                        MIN(wd_tx) AS min_tx
                    FROM agkweatherdata
                    WHERE wd_stno = @wd_stno
                        AND wd_tx IS NOT NULL AND wd_tx > 0
                    GROUP BY CAST(wd_obstime AS DATE)
                ),
                AvgTempMap AS (
                    SELECT
                        RIGHT('0' + month, 2) + '-' + RIGHT('0' + day, 2) AS mmdd,
                        AVG(avg_tx) AS avg_tx
                    FROM sysweatheravgtx
                    WHERE stno = @wd_stno AND avg_tx IS NOT NULL AND avg_tx > 0
                    GROUP BY month, day
                ),
                CombinedGDD AS (
                    SELECT
                        d.obs_date,
                        CASE
                            WHEN s.max_tx IS NOT NULL AND s.min_tx IS NOT NULL THEN ((s.max_tx + s.min_tx) / 2.0) - 10
                            WHEN w.max_tx IS NOT NULL AND w.min_tx IS NOT NULL THEN ((w.max_tx + w.min_tx) / 2.0) - 10
                            WHEN a.avg_tx IS NOT NULL THEN a.avg_tx - 10
                            ELSE NULL
                        END AS gdd
                    FROM Dates d
                    LEFT JOIN SensorData s ON d.obs_date = s.obs_date
                    LEFT JOIN WeatherData w ON d.obs_date = w.obs_date
                    LEFT JOIN AvgTempMap a ON FORMAT(d.obs_date, 'MM-dd') = a.mmdd
                )

                SELECT 
                    ROUND(SUM(ISNULL(gdd, 0)), 1) AS cumulative_gdd_to_today
                FROM CombinedGDD;";

            l_ht.Clear();
            l_ht.Add("@startDate", new StructureSQLParameter(startDate, SqlDbType.DateTime));
            l_ht.Add("@targetGDD", new StructureSQLParameter(targetGDD, SqlDbType.Decimal));
            l_ht.Add("@today", new StructureSQLParameter(today, SqlDbType.DateTime));
            l_ht.Add("@sd_dtsno", new StructureSQLParameter(sd_dtsno, SqlDbType.NVarChar));
            l_ht.Add("@wd_stno", new StructureSQLParameter(wd_stno, SqlDbType.NVarChar));
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = name;
            return l_dt;
        }
        #endregion

        #region 積溫計算(至收成例如：1800)
        public static DataTable GET_TARGET_GDD_D(
            string name, DateTime StartDate, string Stno, string dtsno, string cmp, 
            string farmid, string cropid, string workscheduleno, string breedno, string itemno)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @"
                --栽培批次若有選擇栽培曆，查出栽培批次的預計工作及日期
                --變數宣告
                --DECLARE @StartDate DATE = '2025-07-01',
                --        @Stno VARCHAR(20) = 'G2F82',
                --        @dtsno VARCHAR(20) = '230927',
                --        @cmp VARCHAR(20) = '003',
                --        @farmid VARCHAR(20) = '11',
                --        @cropid VARCHAR(20) = '11101',
                --        @workscheduleno VARCHAR(20) = '3',
                --        @breedno VARCHAR(20) = '010',
                --        @itemno VARCHAR(20) = 'AGA004F00012';

                -- 全部 CTE 一次寫好
                ;WITH SensorTemp AS (
                    SELECT
                        sd_datadate AS Date,
                        AVG(CASE WHEN sd_sensorno IN (1, 9) THEN sd_sensordata END) AS Temp
                    FROM agssensordata
                    WHERE sd_dtsno = @dtsno
                        AND sd_sensorno IN (1, 9)
                        AND sd_datadate >= @StartDate
                    GROUP BY sd_datadate
                ),
                WeatherTemp AS (
                    SELECT
                        CAST(wd_obstime AS DATE) AS Date,
                        MAX(wd_tx) AS MaxTx,
                        MIN(wd_tx) AS MinTx
                    FROM agkweatherdata
                    WHERE wd_stno = @Stno
                        AND wd_obstime >= @StartDate
                    GROUP BY CAST(wd_obstime AS DATE)
                ),
                MergedTemp AS (
                    SELECT
                        COALESCE(s.Date, w.Date) AS Date,
                        CASE 
                            WHEN s.Temp IS NOT NULL THEN s.Temp
                            WHEN w.MaxTx IS NOT NULL AND w.MinTx IS NOT NULL 
                                THEN (w.MaxTx + w.MinTx) / 2.0
                            ELSE NULL
                        END AS AvgTemp
                    FROM SensorTemp s
                    FULL OUTER JOIN WeatherTemp w ON s.Date = w.Date
                ),
                DailyGDD AS (
                    SELECT
                        Date,
                        CASE 
                            WHEN (AvgTemp - 10) > 0 THEN (AvgTemp - 10)
                            ELSE 0
                        END AS GDD
                    FROM MergedTemp
                    WHERE Date IS NOT NULL
                ),
                FutureGDD AS (
                    SELECT 
                        TRY_CAST(CONCAT(
                            YEAR(@StartDate), '-', 
                            RIGHT('00' + CAST(TRY_CAST(month AS INT) AS VARCHAR), 2), '-', 
                            RIGHT('00' + CAST(TRY_CAST(day AS INT) AS VARCHAR), 2)
                        ) AS DATE) AS Date,
                        CASE WHEN avg_tx > 10 THEN avg_tx - 10 ELSE 0 END AS GDD
                    FROM sysweatheravgtx
                    WHERE stno = @Stno
                        AND TRY_CAST(month AS INT) BETWEEN 1 AND 12
                        AND TRY_CAST(day AS INT) BETWEEN 1 AND 31
                ),
                AllGDD AS (
                    SELECT Date, GDD FROM DailyGDD
                    UNION ALL
                    SELECT Date, GDD FROM FutureGDD WHERE Date >= @StartDate
                ),
                AccumBase AS (
                    SELECT
                        Date,
                        GDD,
                        SUM(GDD) OVER (ORDER BY Date ROWS UNBOUNDED PRECEDING) AS CumulativeGDD
                    FROM AllGDD
                ),
                FinalCutoff AS (
                    SELECT *,
                            MIN(CASE WHEN CumulativeGDD >= 1800 THEN Date END) OVER () AS CutoffDate
                    FROM AccumBase
                ),
                TargetGDDList AS (
                    SELECT 
                        wso.wso_operationid,
                        wso.wso_operationtypeid,
                        wso.wso_growthperiodid,
                        gp.gp_growthperiodname,
                        cwv.cwv_value AS TargetGDD
                    FROM agcworkschedulem wsm
                    JOIN agcworkscheduleoperationd wso ON 
                        wsm_cmp = wso_cmp AND
                        wsm_farmid = wso_farmid AND
                        wsm_cropid = wso_cropid AND
                        wsm_workscheduleno = wso_workscheduleno
                    JOIN agagrowthperiod gp ON 
                        gp_cropid = wso_cropid AND
                        gp_growthperiodid = wso_growthperiodid
                    JOIN agacropweatherm cw ON 
                        cw_cropid = wsm_cropid AND
                        cw_breedno = @breedno AND
                        cw_itemno = @itemno
                    JOIN agacropweathervalued2 cwv ON 
                        cwv_cropid = wsm_cropid AND
                        cwv_breedno = @breedno AND
                        cwv_itemno = @itemno AND
                        cwv_growthperiodid = wso_growthperiodid
                    WHERE wsm_cmp = @cmp
                        AND wsm_farmid = @farmid
                        AND wsm_cropid = @cropid
                        AND wsm_workscheduleno = @workscheduleno
                ),
                WorkGDDMatch AS (
                    SELECT 
                        t.wso_operationid,
                        t.wso_operationtypeid,
                        t.wso_growthperiodid,
                        t.gp_growthperiodname,
                        t.TargetGDD,
                        MIN(f.Date) AS TargetDate
                    FROM TargetGDDList t
                    JOIN FinalCutoff f ON f.CumulativeGDD >= t.TargetGDD
                    GROUP BY 
                        t.wso_operationid,
                        t.wso_operationtypeid,
                        t.wso_growthperiodid,
                        t.gp_growthperiodname,
                        t.TargetGDD
                )

                SELECT 
                    wso_operationid,
                    wso_operationtypeid,
                    wso_growthperiodid,
                    gp_growthperiodname,
                    TargetGDD,
                    CASE when wso_growthperiodid='01' then CONVERT(varchar(10),DATEADD(DAY,-3,TargetDate) , 23) else CONVERT(varchar(10), TargetDate, 23) end AS EstOperationDate
                FROM WorkGDDMatch
                ORDER BY TargetDate;
                ";

            l_ht.Clear();
            l_ht.Add("@StartDate", new StructureSQLParameter(StartDate, SqlDbType.DateTime));
            l_ht.Add("@Stno", new StructureSQLParameter(Stno, SqlDbType.NVarChar));
            l_ht.Add("@dtsno", new StructureSQLParameter(dtsno, SqlDbType.NVarChar));
            l_ht.Add("@cmp", new StructureSQLParameter(cmp, SqlDbType.NVarChar));
            l_ht.Add("@farmid", new StructureSQLParameter(farmid, SqlDbType.NVarChar));
            l_ht.Add("@cropid", new StructureSQLParameter(cropid, SqlDbType.NVarChar));
            l_ht.Add("@workscheduleno", new StructureSQLParameter(workscheduleno, SqlDbType.NVarChar));
            l_ht.Add("@breedno", new StructureSQLParameter(breedno, SqlDbType.NVarChar));
            l_ht.Add("@itemno", new StructureSQLParameter(itemno, SqlDbType.NVarChar));
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = name;
            return l_dt;
        }
        #endregion

        public static int GET_FARMID(string cmp, int classserno)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @" SELECT DISTINCT * 
                FROM AGBFARM
                WHERE 1=1 
	            AND BF_CMP = @BF_CMP
	            AND BF_CLASSSERNO = @BF_CLASSSERNO;";

            l_ht.Clear();
            l_ht.Add("@BF_CMP", new StructureSQLParameter(cmp, SqlDbType.NVarChar));
            l_ht.Add("@BF_CLASSSERNO", new StructureSQLParameter(classserno, SqlDbType.Int));
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            if (l_dt.Rows.Count > 0)
            {
                int.TryParse(l_dt.Rows[0]["BF_FARMID"].ToString(), out int _FARMID);
                return _FARMID;
            }
            return 0;
        }
        public static int GET_BREEDID(string cmp, int breedno)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @" SELECT DISTINCT * 
                FROM AGBCROPBREED
                WHERE 1=1 
	            AND BCB_CMP = @BCB_CMP
	            AND BCB_TAFTBREEDNO = @BCB_TAFTBREEDNO;";

            l_ht.Clear();
            l_ht.Add("@BCB_CMP", new StructureSQLParameter(cmp, SqlDbType.NVarChar));
            l_ht.Add("@BCB_TAFTBREEDNO", new StructureSQLParameter(breedno, SqlDbType.Int));
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            if (l_dt.Rows.Count > 0)
            {
                int.TryParse(l_dt.Rows[0]["BCB_BREEDID"].ToString(), out int _REEDID);
                return _REEDID;
            }
            return 0;
        }
        public static string GET_FARMERNO(string cmp, int farmid, int farmerno)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @" SELECT DISTINCT * 
                FROM AGBFARMER
                WHERE 1=1 
	            AND FER_CMP = @FER_CMP
	            AND FER_FARMID = @FER_FARMID
	            AND FER_TAFTFARMERNO = @FER_TAFTFARMERNO;";

            l_ht.Clear();
            l_ht.Add("@FER_CMP", new StructureSQLParameter(cmp, SqlDbType.NVarChar));
            l_ht.Add("@FER_FARMID", new StructureSQLParameter(farmid, SqlDbType.Int));
            l_ht.Add("@FER_TAFTFARMERNO", new StructureSQLParameter(farmerno, SqlDbType.Int));
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            if (l_dt.Rows.Count > 0)
            {
                return l_dt.Rows[0]["FER_FARMERNO"].ToString();
            }
            return "";
        }
        public static int GET_CROPBATCHNO(string cmp, int taftresumeno)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @" SELECT DISTINCT * 
                FROM AGCCROPBATCHM
                WHERE 1=1 
	            AND CBM_CMP = @CMP
	            AND CBM_TAFTRESUMENO = @TAFTRESUMENOO;";

            l_ht.Clear();
            l_ht.Add("@CMP", new StructureSQLParameter(cmp, SqlDbType.NVarChar));
            l_ht.Add("@TAFTRESUMENO", new StructureSQLParameter(taftresumeno, SqlDbType.Int));
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            if (l_dt.Rows.Count > 0)
            {
                int.TryParse(l_dt.Rows[0]["CBM_CROPBATCHNO"].ToString(), out int _CROPBATCHNO);
                return _CROPBATCHNO;
            }
            return 0;
        }
    }
}