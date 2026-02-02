using Hangfire;
using HarLink.App_Libs;
using KSIKernel_Core.Database;
using Microsoft.OpenApi.Models;
using Org.BouncyCastle.Asn1.Ocsp;
using System;
using System.Collections;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Web;

namespace HarLink.Areas.aga.Models
{
    public class aghModel
    {
        #region 組織下拉
        public static DataTable GET_CLASS_DL(string name, string cmp, string FIRST_OPTION_YN)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @" SELECT DISTINCT
                                CAST(A.TC_CLASSSERNO AS NVARCHAR) AS [KEY], 
                                A.TC_CLASSNAME AS [DESC]
                            FROM AGTTAFTCLASS A
                            JOIN AGBFARM B ON A.tc_classserno = B.bf_classserno
                            WHERE 1=1 AND B.bf_cmp = @CMP";

            if (FIRST_OPTION_YN == "Y")
            {
                sql = @" SELECT '' AS [KEY] , '--請選擇--' AS [DESC]  UNION " + sql;

            }
            l_ht.Clear();
            l_ht.Add("@CMP", new StructureSQLParameter(cmp, SqlDbType.NVarChar));
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = name;
            return l_dt;
        }
        #endregion

        #region 組織成員下拉
        public static DataTable GET_FARMER_DL(string name, string cmp, string FIRST_OPTION_YN)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @" SELECT DISTINCT 
                                A.TF_FARMERNO AS [KEY], A.TF_FARMERNAME AS [DESC]
                            FROM AGTTAFTFARMER A JOIN AGBFARM B ON A.TF_CLASSSERNO = B.BF_CLASSSERNO
                            WHERE 1=1
                            AND B.BF_CMP = @CMP";

            if (FIRST_OPTION_YN == "Y")
            {
                sql = @" SELECT '' AS [KEY] , '--請選擇--' AS [DESC]  UNION " + sql;

            }

            l_ht.Clear();
            l_ht.Add("@CMP", new StructureSQLParameter(cmp, SqlDbType.NVarChar));
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = name;
            return l_dt;
        }
        #endregion

        #region 作物下拉
        public static DataTable GET_CROP_DL(string name, string cmp, string FIRST_OPTION_YN)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @" SELECT DISTINCT 
                             A.TCR_CROPID AS [KEY], A.TCR_CROPNAME AS [DESC]
                    FROM AGTTAFTCROP A
                    JOIN AGBFARM B ON A.TCR_CLASSSERNO = B.BF_CLASSSERNO
                    WHERE 1=1 AND B.BF_CMP = @CMP";

            if (FIRST_OPTION_YN == "Y")
            {
                sql = @" SELECT '' AS [KEY] , '--請選擇--' AS [DESC]  UNION " + sql;

            }

            l_ht.Clear();
            l_ht.Add("@CMP", new StructureSQLParameter(cmp, SqlDbType.NVarChar));
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = name;
            return l_dt;
        }
        #endregion

        #region 栽培批次編號下拉
        public static DataTable GET_RESUME_DL(string name, string cmp, string famerno, string FIRST_OPTION_YN)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @" 
                SELECT DISTINCT A.TRM_RESUMENO AS [KEY], A.TRM_RESUMENAME AS [DESC]
                    FROM AGTTAFTRESUMEM A
                    JOIN AGTTAFTFARMER B ON B.TF_FARMERNO = A.TRM_FARMERNO
                    JOIN AGBFARM C ON B.TF_CLASSSERNO = C.BF_CLASSSERNO
                    WHERE 1=1 AND C.BF_CMP = @CMP ";

            if (int.TryParse(famerno, out int _famerno))
            {
                sql = sql + @" AND A.TRM_FARMERNO = " + _famerno;
            }

            if (FIRST_OPTION_YN == "Y")
            {
                sql = @" SELECT '' AS [KEY] , '--請選擇--' AS [DESC]  UNION " + sql;
            }

            l_ht.Clear();
            l_ht.Add("@CMP", new StructureSQLParameter(cmp, SqlDbType.NVarChar));
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = name;
            return l_dt;
        }
        #endregion
    }
}