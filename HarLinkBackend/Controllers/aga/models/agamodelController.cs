using HarLink.App_Libs;
using KSIKernel_Core.Database;
using System;
using System.Collections;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Web;

namespace HarLink.Areas.aga.Models
{
    public class agaModel
    {
        #region 履歷農藥下拉
        public static DataTable GET_PEST_DL(string name, string FARM_ID)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @" SELECT M.PEST_NO AS [KEY], CONVERT(NVARCHAR, PEST_NO) + '_' + M.PEST_NAME +'_'+Brand_Name AS [DESC] 
                            FROM TARI_TAFT_PEST_PRODUCT M
                            LEFT JOIN SYSPASMI M1 ON M.CLASS_SERNO = M1.CLASS_SERNO
                            WHERE M1.FARM_ID = @FARM_ID ORDER BY M.PEST_NO ";
            sql = @" SELECT '' AS [KEY] , '--請選擇--' AS [DESC]  UNION " + sql;
            sql = sql.Replace(" ORDER BY M.PEST_NO ", " ORDER BY [KEY] ");
            l_ht.Clear();
            l_ht.Add("@FARM_ID", new StructureSQLParameter(FARM_ID, SqlDbType.NVarChar));
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = name;
            return l_dt;
        }
        #endregion

        #region 履歷農藥下拉(查詢)
        public static DataTable GET_PEST_QL(string name, string FARM_ID)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @" SELECT CONVERT(NVARCHAR, PEST_NO) AS [KEY], M.PEST_NAME AS [DESC] 
                            FROM TARI_TAFT_PEST_PRODUCT M
                            LEFT JOIN SYSPASMI M1 ON M.CLASS_SERNO = M1.CLASS_SERNO
                            WHERE M1.FARM_ID = @FARM_ID ORDER BY [KEY] ";
            sql = @" SELECT '' AS [KEY] , '--請選擇--' AS [DESC]  UNION " + sql;
            //sql = sql.Replace(" ORDER BY M.PEST_NO ", " ORDER BY [KEY] ");
            l_ht.Clear();
            l_ht.Add("@FARM_ID", new StructureSQLParameter(FARM_ID, SqlDbType.NVarChar));
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = name;
            return l_dt;
        }
        #endregion

        #region 供應商下拉(查詢)
        public static DataTable GET_VENDOR_QL(string name, string FARM_ID)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @" SELECT CONVERT(NVARCHAR, VENDOR_ID) AS [KEY], VENDOR_NAME AS [DESC] FROM BUY_VENDOR WHERE FARM_ID = @FARM_ID ";
            sql = @" SELECT '' AS [KEY] , '--請選擇--' AS [DESC]  UNION " + sql;
            sql = sql.Replace(" ORDER BY VENDOR_ID ", " ORDER BY [KEY] ");
            l_ht.Clear();
            l_ht.Add("@FARM_ID", new StructureSQLParameter(FARM_ID, SqlDbType.NVarChar));
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = name;
            return l_dt;
        }
        #endregion

        #region 產品下拉
        public static DataTable GET_PRODUCT_DL(string name, string FARM_ID)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @" SELECT PRODUCT_ID AS [KEY], PRODUCT_NAME AS [DESC] FROM CMS_PRODUCT WHERE FARM_ID = @FARM_ID AND IS_ON = 'Y' ";
            sql = @" SELECT '' AS [KEY] , '--請選擇--' AS [DESC]  UNION " + sql;
            sql = sql.Replace(" ORDER BY PRODUCT_ID ", " ORDER BY [KEY] ");
            l_ht.Clear();
            l_ht.Add("@FARM_ID", new StructureSQLParameter(FARM_ID, SqlDbType.NVarChar));
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = name;
            return l_dt;
        }
        #endregion

        #region 對應產品下拉
        public static DataTable GET_O_PRODUCT_DL(string name, string FARM_ID)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @" SELECT CONVERT(NVARCHAR, PRODUCT_ID) AS [KEY], PRODUCT_NAME AS [DESC] FROM CMS_PRODUCT WHERE FARM_ID = @FARM_ID AND IS_ON = 'Y' ";
            sql = @" SELECT '' AS [KEY] , '--請選擇--' AS [DESC]  UNION " + sql;
            sql = sql.Replace(" ORDER BY PRODUCT_ID ", " ORDER BY [KEY] ");
            l_ht.Clear();
            l_ht.Add("@FARM_ID", new StructureSQLParameter(FARM_ID, SqlDbType.NVarChar));
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = name;
            return l_dt;
        }
        #endregion

        #region 農場下拉
        public static DataTable GET_FARM_DL(string name, string FARM_ID)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @" SELECT FARM_ID AS [KEY], FARM_NAME AS [DESC] FROM TARI_FARM
             WHERE 1=1 ORDER BY FARM_ID ";
            sql = @" SELECT '' AS [KEY] , '--請選擇--' AS [DESC]  UNION " + sql;
            sql = sql.Replace(" ORDER BY FARM_ID ", " ORDER BY [KEY] ");
            l_ht.Clear();
            l_ht.Add("@FARM_ID", new StructureSQLParameter(FARM_ID, SqlDbType.NVarChar));
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = name;
            return l_dt;
        }
        #endregion

        #region 農場下拉(查詢)
        public static DataTable GET_FARM_QL(string name, string FARM_ID)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @" SELECT CONVERT(NVARCHAR, FARM_ID) AS [KEY], FARM_NAME AS [DESC] FROM TARI_FARM
            WHERE 1=1 ORDER BY FARM_ID ";
            sql = @" SELECT '' AS [KEY] , '--請選擇--' AS [DESC]  UNION " + sql;

            sql = sql.Replace(" ORDER BY FARM_ID ", " ORDER BY [KEY] ");
            l_ht.Clear();
            l_ht.Add("@FARM_ID", new StructureSQLParameter(FARM_ID, SqlDbType.NVarChar));
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = name;
            return l_dt;
        }
        #endregion

        #region 農場下拉(過濾使用者)
        public static DataTable GET_FARM_ID_DL(string name, string USER_ID)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @" SELECT CAST( A.FARM_ID AS NVARCHAR )AS [KEY], A.FARM_NAME AS [DESC]
							FROM TARI_FARM A
							JOIN SYSPASMI B ON A.FARM_ID = B.FARM_ID
							WHERE 1 = 1
							AND B.PASS_NO = @USER_ID
							 ORDER BY SORT ";
            sql = @" SELECT '' AS [KEY] , '--請選擇--' AS [DESC]  UNION " + sql;
            sql = sql.Replace(" ORDER BY SORT ", " ORDER BY [KEY] ");
            l_ht.Clear();
            l_ht.Add("@USER_ID", new StructureSQLParameter(USER_ID, SqlDbType.NVarChar));
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = name;
            return l_dt;
        }
        #endregion

        #region 農場下拉(權限)
        public static DataTable GET_FARM_DL(string name, string FARM_ID, string PASS_TYPE, string PASS_NO)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @" SELECT CONVERT(INT, M.O_FARM_ID) AS [KEY], N.FARM_NAME AS [DESC] FROM TARI_FARM_ORG M
                            JOIN TARI_FARM N ON M.O_FARM_ID = N.FARM_ID WHERE 1=1 ORDER BY M.O_FARM_ID ";
            if (PASS_TYPE == "U")
            {
                sql = sql.Replace(" 1=1 ", " 1=1 AND M.FARM_ID = @FARM_ID ");
            }
            if (PASS_TYPE == "M")
            {
                sql = @" SELECT '' AS [KEY] , '--請選擇--' AS [DESC]  UNION " + sql;
                sql = sql.Replace(" 1=1 ", " 1=1 AND M.MANAGER_NO = @MANAGE_NO ");
            }
            sql = sql.Replace(" ORDER BY M.O_FARM_ID ", " ORDER BY [KEY] ");
            l_ht.Clear();
            l_ht.Add("@FARM_ID", new StructureSQLParameter(FARM_ID, SqlDbType.NVarChar));
            l_ht.Add("@PASS_NO", new StructureSQLParameter(PASS_NO, SqlDbType.NVarChar));
            l_ht.Add("@MANAGE_NO", new StructureSQLParameter(PASS_NO, SqlDbType.NVarChar));
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = name;
            return l_dt;
        }
        #endregion

        #region 農場下拉(查詢)(權限)
        public static DataTable GET_FARM_QL(string name, string FARM_ID, string PASS_TYPE, string PASS_NO)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @" SELECT CONVERT(NVARCHAR, M.O_FARM_ID) AS [KEY], N.FARM_NAME AS [DESC] FROM TARI_FARM_ORG M
                            JOIN TARI_FARM N ON M.O_FARM_ID = N.FARM_ID WHERE 1=1 ORDER BY M.O_FARM_ID ";
            if (PASS_TYPE == "U")
            {
                sql = sql.Replace(" 1=1 ", " 1=1 AND M.FARM_ID = @FARM_ID ");
            }
            if (PASS_TYPE == "M")
            {
                sql = @" SELECT '' AS [KEY] , '--請選擇--' AS [DESC]  UNION " + sql;
                sql = sql.Replace(" 1=1 ", " 1=1 AND M.MANAGER_NO = @MANAGE_NO ");
            }
            sql = sql.Replace(" ORDER BY M.O_FARM_ID ", " ORDER BY [KEY] ");
            l_ht.Clear();
            l_ht.Add("@FARM_ID", new StructureSQLParameter(FARM_ID, SqlDbType.NVarChar));
            l_ht.Add("@MANAGE_NO", new StructureSQLParameter(PASS_NO, SqlDbType.NVarChar));
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = name;
            return l_dt;
        }
        #endregion

        #region 鄉鎮市區下拉
        public static DataTable GET_CITY_DL(string name)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @"SELECT CITY_NAME AS [KEY]  ,CITY_NAME AS [DESC]
                            FROM SS_CITY
                            WHERE 1=1 ORDER BY SORT ";
            sql = @" SELECT '' AS [KEY] , '--請選擇--' AS [DESC]  UNION " + sql;
            sql = sql.Replace(" ORDER BY SORT ", " ORDER BY [KEY] ");
            l_ht.Clear();
            DataTable dt = l_dbc.FillDataTable(sql, l_ht);
            dt.TableName = name;
            return dt;
        }
        #endregion

        #region 農地負責人下拉
        public static DataTable GET_PERSON_DL(string name, string FARM_ID)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @"SELECT PERSON_ID AS [KEY]  ,PERSON_NAME+( CASE M.TGAP_FARMER_NO WHEN 0 THEN '_無履歷對應' ELSE '' END) AS [DESC],
TGAP_FARMER_NO AS CODE
                            FROM AGRI_PERSON M
                            WHERE 1=1 AND DISPLAY_YN='Y' AND FARM_ID=@FARM_ID ORDER BY PERSON_ID ";
            sql = @" SELECT '' AS [KEY] , '--請選擇--' AS [DESC],'9999999' AS CODE  UNION " + sql;
            sql = sql.Replace(" ORDER BY PERSON_ID ", " ORDER BY [KEY] ");
            l_ht.Clear();
            l_ht.Add("@FARM_ID", new StructureSQLParameter(FARM_ID, SqlDbType.NVarChar));
            DataTable dt = l_dbc.FillDataTable(sql, l_ht);
            dt.TableName = name;
            return dt;
        }
        #endregion

        #region 農地負責人下拉(查詢)
        public static DataTable GET_PERSON_QL(string name, string FARM_ID)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @"SELECT  CONVERT(NVARCHAR, PERSON_ID) AS [KEY]  ,PERSON_NAME+( CASE M.TGAP_FARMER_NO WHEN 0 THEN '_無履歷對應' ELSE '' END) AS [DESC],
TGAP_FARMER_NO AS CODE
                            FROM AGRI_PERSON M
                            WHERE 1=1 AND DISPLAY_YN='Y' AND FARM_ID=@FARM_ID ORDER BY PERSON_ID ";
            sql = @" SELECT '' AS [KEY] , '--請選擇--' AS [DESC],'9999999' AS CODE  UNION " + sql;
            sql = sql.Replace(" ORDER BY PERSON_ID ", " ORDER BY [KEY] ");
            l_ht.Clear();
            l_ht.Add("@FARM_ID", new StructureSQLParameter(FARM_ID, SqlDbType.NVarChar));
            DataTable dt = l_dbc.FillDataTable(sql, l_ht);
            dt.TableName = name;
            return dt;
        }
        #endregion



        #region 履歷農友下拉
        public static DataTable GET_TGAP_FARMER_NO_DL(string name, string CLASS_SERNO)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @" SELECT FARMER_NO  AS [KEY],FARMER_NO,FARMER_NAME  [DESC]  FROM TARI_TAFT_FARMER
 WHERE Class_SerNo=@CLASS_SERNO
 ORDER BY FARMER_NO
 ";
            sql = @" SELECT '0' AS [KEY] ,0 AS FARMER_NO,'--請選擇--' AS [DESC]  UNION " + sql;
            sql = sql.Replace(" ORDER BY PERSON_ID ", " ORDER BY [KEY] ");
            l_ht.Clear();
            l_ht.Add("@CLASS_SERNO", new StructureSQLParameter(CLASS_SERNO, SqlDbType.NVarChar));
            DataTable dt = l_dbc.FillDataTable(sql, l_ht);
            dt.TableName = name;
            return dt;
        }
        #endregion

        #region 履歷作物名稱下拉
        public static DataTable GET_CROP_DL(string name, string FARM_ID, string CLASS_SERNO)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @" SELECT DISTINCT
                            CROP_ID AS [KEY], CROP_NAME AS [DESC] 
                            FROM TARI_TAFT_CROP 
                            WHERE 1=1
                            ORDER BY CROP_ID ";
            if (!string.IsNullOrEmpty(CLASS_SERNO))
            {
                sql = sql.Replace("1=1", "1=1 AND CLASS_SERNO = @CLASS_SERNO");
            }
            sql = @" SELECT '' AS [KEY] , '--請選擇--' AS [DESC]  UNION " + sql;
            sql = sql.Replace(" ORDER BY CROP_ID ", " ORDER BY [KEY] ");
            l_ht.Clear();
            l_ht.Add("@FARM_ID", new StructureSQLParameter(FARM_ID, SqlDbType.NVarChar));
            l_ht.Add("@CLASS_SERNO", new StructureSQLParameter(CLASS_SERNO, SqlDbType.NVarChar));
            DataTable dt = l_dbc.FillDataTable(sql, l_ht);
            dt.TableName = name;
            return dt;
        }
        #endregion

        #region 作物工作下拉(查詢)
        public static DataTable GET_CROP_QL(string name, string FARM_ID, string isRequired = "0")
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @"   SELECT DISTINCT
                                M1.CROP_ID AS [KEY], M1.CROP_NAME AS [DESC] 
                                FROM TARI_FAVORITE_CROP M
                                LEFT JOIN TARI_TAFT_CROP M1 ON M.FAVORITE_CROP_ID = M1.CROP_ID
                                WHERE 1=1
                                AND M.FARM_ID=@FARM_ID
						        ORDER BY SORT ";
            if (isRequired == "0")
            {
                sql = @" SELECT '' AS [KEY] , '--請選擇--' AS [DESC]  UNION " + sql;
                sql = sql.Replace(" ORDER BY SORT ", " ORDER BY [KEY] ");
            }
            l_ht.Clear();
            l_ht.Add("@FARM_ID", new StructureSQLParameter(FARM_ID, SqlDbType.NVarChar));
            DataTable dt = l_dbc.FillDataTable(sql, l_ht);
            dt.TableName = name;
            return dt;
        }
        #endregion

        #region 取得農場作物
        public static DataTable GET_FAVORITE_CROP_DL(string name, string FARM_ID)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @"   SELECT M1.CROP_ID AS [KEY]  ,M1.CROP_NAME AS [DESC]
							FROM TARI_FAVORITE_CROP M
							JOIN TARI_TAFT_CROP M1 ON M1.CROP_ID = M.FAVORITE_CROP_ID --AND M.FARM_ID = M1.FARM_ID
							WHERE 1=1
							AND M.DISPLAY_YN = 'Y'
							AND M.DEL_YN = 'N'
							AND M.FARM_ID=@FARM_ID
							GROUP BY M1.CROP_ID,M1.CROP_NAME
							 ORDER BY SORT 
						     ";
            sql = @" SELECT '' AS [KEY] , '--請選擇--' AS [DESC]  UNION " + sql;
            sql = sql.Replace(" ORDER BY SORT ", " ORDER BY [KEY] ");
            l_ht.Clear();
            l_ht.Add("@FARM_ID", new StructureSQLParameter(FARM_ID, SqlDbType.NVarChar));

            DataTable dt = l_dbc.FillDataTable(sql, l_ht);
            dt.TableName = name;
            return dt;
        }
        #endregion

        #region 履歷作物品種下拉
        public static DataTable GET_BREED_DL(string name, string FARM_ID)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();

            string sql = @" SELECT DISTINCT
                            CONVERT(NVARCHAR, M1.BREED_NO) AS [KEY], M1.BREED_NAME AS [DESC], M1.CROP_ID
                            FROM TARI_FAVORITE_CROP M
                            LEFT JOIN TARI_TAFT_BREED M1 ON M.FAVORITE_CROP_ID = M1.CROP_ID
                            WHERE 1=1
                            AND M.FARM_ID = @FARM_ID
                            ORDER BY M1.BREED_NO ";
            sql = @"    SELECT '' AS [KEY] , '--請選擇--' AS [DESC], '' AS CROP_ID   UNION " + sql;
            sql = sql.Replace(" ORDER BY M1.BREED_NO ", " ORDER BY [KEY] ");
            l_ht.Clear();
            l_ht.Add("@FARM_ID", new StructureSQLParameter(FARM_ID, SqlDbType.NVarChar));

            DataTable dt = l_dbc.FillDataTable(sql, l_ht);
            dt.TableName = name;
            return dt;
        }
        #endregion

        #region 履歷肥料名稱下拉
        public static DataTable GET_BRAND_NAME_DL(string name, string FARM_ID)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();

            string sql = @"     SELECT   CAST ( BRAND_NO AS NVarchar) AS BRAND_NO, CAST ( BRAND_ID AS NVARCHAR) AS BRAND_ID, COMPANY_NAME, FACTORY_NAME, CAST ( BRAND_NO AS NVarchar) AS [KEY], BRAND_NAME AS [DESC], 
                                EXPIRE_DATE, CAST ( ISTAFT AS NVarchar) AS ISTAFT, CAST ( M.CLASS_SERNO AS NVarchar) AS CLASS_SERNO
                                FROM TARI_TAFT_BRAND M
                                LEFT JOIN SYSPASMI M1 ON M1.CLASS_SERNO = M.CLASS_SERNO
							    WHERE 1=1 
                                AND M1.FARM_ID = @FARM_ID ORDER BY BRAND_NO ";
            sql = @"    SELECT '' AS BRAND_NO, '' AS BRAND_ID, '' AS COMPANY_NAME,'' AS FACTORY_NAME, '' AS [KEY], '--請選擇--' AS [DESC],
                                '' AS EXPIRE_DATE,'' AS ISTAFT,'' AS CLASS_SERNO   UNION " + sql;
            //sql = sql.Replace(" ORDER BY SORT ", " ORDER BY [KEY] ");
            l_ht.Clear();
            l_ht.Add("@FARM_ID", new StructureSQLParameter(FARM_ID, SqlDbType.NVarChar));

            DataTable dt = l_dbc.FillDataTable(sql, l_ht);
            dt.TableName = name;
            return dt;
        }
        #endregion

        #region 查詢作物工作清單
        public static DataTable GET_OPERATIONTYPE_ID_DL(string name, string crop_id)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();

            string sql = @"    SELECT OPERATIONTYPE_ID [KEY]
							,OPERATIONTYPE_NAME [DESC]
							--,CROP_ID
							FROM TARI_TAFT_TASK
							WHERE 1=1
							--AND FARM_ID = @FARM_ID
							AND CROP_ID = @CROP_ID
							GROUP BY OPERATIONTYPE_ID,OPERATIONTYPE_NAME
							--,CROP_ID
					
						    ORDER BY SORT ";
            sql = @"    SELECT '' AS [KEY],'--請選擇--' AS [DESC]  UNION " + sql;
            sql = sql.Replace(" ORDER BY SORT ", " ORDER BY [KEY] ");
            l_ht.Clear();
            //l_ht.Add("@FARM_ID", new StructureSQLParameter(FARM_ID, SqlDbType.NVarChar));
            l_ht.Add("@CROP_ID", new StructureSQLParameter(crop_id, SqlDbType.NVarChar));

            DataTable dt = l_dbc.FillDataTable(sql, l_ht);
            dt.TableName = name;
            return dt;
        }
        #endregion

        #region 查詢作物項目清單
        public static DataTable GET_OPERATIONTYPE_NAME_DL(string name, string CROP_ID, string OPERATIONTYPE_ID)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();

            string sql = @"    SELECT Operation_ID [KEY]
							,Operation_Name [DESC] ,OperationType_ID
							FROM TARI_TAFT_TASK
							WHERE CROP_ID = @CROP_ID AND　OperationType_ID=@OPERATIONTYPE_ID
					
						    ORDER BY SORT ";
            sql = @"    SELECT '' AS [KEY],'--請選擇--' AS [DESC],'0'OperationType_ID  UNION " + sql;
            sql = sql.Replace(" ORDER BY SORT ", " ORDER BY [KEY] ");
            l_ht.Clear();
            l_ht.Add("@CROP_ID", new StructureSQLParameter(CROP_ID, SqlDbType.NVarChar));
            l_ht.Add("@OPERATIONTYPE_ID", new StructureSQLParameter(OPERATIONTYPE_ID, SqlDbType.NVarChar));

            DataTable dt = l_dbc.FillDataTable(sql, l_ht);
            dt.TableName = name;
            return dt;
        }
        #endregion

        #region 取得計畫作物工作
        public static DataTable GET_OPERATION_ID_DL(string name, string QFARM_ID, string QCROP_ID, String QTASK_TYPE)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();

            string sql = @"   SELECT OPERATION_ID [KEY]
							 ,OPERATION_NAME [DESC]
							 FROM TARI_CROP_TASK
							 where 1=1
							 and FARM_ID = @FARM_ID
							 and CROP_ID = @CROP_ID
							 and ((@TASK_TYPE = '2' AND FERT ='1')
							 OR (@TASK_TYPE = '3' AND PEST ='1')
							 OR (@TASK_TYPE = '1' AND FERT !='1' AND PEST != '1'))
							 and ORGANIC = '0'					
						    ORDER BY SORT ";
            sql = @"    SELECT '' AS [KEY],'--請選擇--' AS [DESC]  UNION " + sql;
            sql = sql.Replace(" ORDER BY SORT ", " ORDER BY [KEY] ");
            l_ht.Clear();

            l_ht.Add("@FARM_ID", new StructureSQLParameter(QFARM_ID, SqlDbType.NVarChar));
            l_ht.Add("@CROP_ID", new StructureSQLParameter(QCROP_ID, SqlDbType.NVarChar));
            l_ht.Add("@TASK_TYPE", new StructureSQLParameter(QTASK_TYPE, SqlDbType.NVarChar));

            DataTable dt = l_dbc.FillDataTable(sql, l_ht);
            dt.TableName = name;
            return dt;
        }
        #endregion

        #region 防治對象
        public static DataTable GET_PRE_DL(string name)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();

            string sql = @"   SELECT DISTINCT  PRE_NA [KEY]
							 ,PRE_NA [DESC]
							 FROM AGRIC_OAPI_PESTICIDEDATA_USERA
							 WHERE 1=1				
						    ORDER BY SORT ";
            sql = @"    SELECT '' AS [KEY],'--請選擇--' AS [DESC]  UNION " + sql;
            sql = sql.Replace(" ORDER BY SORT ", " ORDER BY [KEY] ");
            l_ht.Clear();

            DataTable dt = l_dbc.FillDataTable(sql, l_ht);
            dt.TableName = name;
            return dt;
        }
        #endregion

        #region 履歷組織下拉
        public static DataTable GET_CLASS_DL(string name)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();

            string sql = @"  SELECT  Class_SerNo [KEY], CONVERT(NVARCHAR, CLASS_SERNO) + '_' + Class_Name [DESC], Class_ID
							 FROM TARI_TAFT_CLASS
							 WHERE 1=1				
						     ORDER BY Class_SerNo ";
            sql = @"    SELECT '' AS [KEY],'--請選擇--' AS [DESC], 0 AS Class_ID  UNION " + sql;
            sql = sql.Replace(" ORDER BY Class_SerNo ", " ORDER BY [KEY] ");
            l_ht.Clear();

            DataTable dt = l_dbc.FillDataTable(sql, l_ht);
            dt.TableName = name;
            return dt;
        }
        #endregion

        #region 產銷履歷農地下拉 
        public static DataTable GET_TGAP_LAND_DL(string name, string CLASS_SERNO)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            //string CLASS_SERNO = UserInfo.getUserInfo(Session).CLASS_SERNO;


            string sql = @"      select trim(CAST(D.FLand_No AS CHAR)) AS [KEY],
Land_Section_Name+Land_Name+'_'+D1.Farmer_Name AS [DESC] , D1.Farmer_No,O.PERSON_ID,Farmer_Name
from TARI_TAFT_FARMPLACE D
                                LEFT JOIN TARI_TAFT_FARMER D1 ON D.FARMER_NO = D1.FARMER_NO
         LEFT JOIN AGRI_PERSON O ON D1.FARMER_NO = O.TGAP_FARMER_NO  
                                WHERE 1=1 AND D1.Class_SerNo=@CLASS_SERNO --產銷履歷
					
						    ORDER BY SORT ";
            sql = @"    SELECT '' AS [KEY],'--請選擇--' AS [DESC],'0' AS Farmer_No, '0' AS PERSON_ID,'' AS PERSON_NAME   UNION " + sql;
            sql = sql.Replace(" ORDER BY SORT ", " ORDER BY [KEY] ");
            l_ht.Clear();
            //l_ht.Add("@FARM_ID", new StructureSQLParameter(FARM_ID, SqlDbType.NVarChar));
            l_ht.Add("@CLASS_SERNO", new StructureSQLParameter(CLASS_SERNO, SqlDbType.NVarChar));

            DataTable dt = l_dbc.FillDataTable(sql, l_ht);
            dt.TableName = name;
            return dt;
        }



        #endregion
    }
}