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
    public class agfModel
    {
        #region 農場下拉
        public static DataTable GET_FARM_DL(string name, string cmp, string famerno, string FIRST_OPTION_YN)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @" SELECT 
                                CAST(BF_FARMID AS NVARCHAR) AS [KEY], 
                                BF_FARMNAME AS [DESC]
                            FROM AGBFARM
                            INNER JOIN AGBFARMLANDM ON BF_FARMID = FLM_FARMID
                            WHERE BF_CMP  = @BF_CMP ";

            if (FIRST_OPTION_YN == "Y")
            {
                sql = @" SELECT '' AS [KEY] , '--請選擇--' AS [DESC]  UNION " + sql;

            }

            sql = sql.Replace(" ORDER BY FARM_ID ", " ORDER BY [KEY] ");
            l_ht.Clear();
            l_ht.Add("@BF_CMP", new StructureSQLParameter(cmp, SqlDbType.NVarChar));
            if (!string.IsNullOrEmpty(famerno))
            {
                sql = sql + " AND FLM_FAMERNO  = @FLM_FAMERNO";
                l_ht.Add("@FLM_FAMERNO", new StructureSQLParameter(famerno, SqlDbType.NVarChar));
            }
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = name;
            return l_dt;
        }
        #endregion

        #region 負責人下拉
        public static DataTable GET_FAMERNO_DL(string name, string cmp, string farmid, string famerno, string FIRST_OPTION_YN)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @" SELECT 
                                FER_FARMERNO AS [KEY], FER_FARMERNAME AS [DESC]
                            FROM AGBFARMER 
                            WHERE 1=1
                            AND FER_FARMID  = @FER_FARMID
                            AND FER_CMP  = @FER_CMP ";

            if (FIRST_OPTION_YN == "Y")
            {
                sql = @" SELECT '' AS [KEY] , '--請選擇--' AS [DESC]  UNION " + sql;

            }

            l_ht.Clear();
            l_ht.Add("@FER_CMP", new StructureSQLParameter(cmp, SqlDbType.NVarChar));
            int.TryParse(farmid, out int _farmid);
            l_ht.Add("@FER_FARMID", new StructureSQLParameter(_farmid, SqlDbType.Int));
            if (!string.IsNullOrEmpty(famerno))
            {
                sql = sql + " AND FER_FARMERNO  = @FER_FARMERNO";
                l_ht.Add("@FER_FARMERNO", new StructureSQLParameter(famerno, SqlDbType.NVarChar));
            }
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = name;
            return l_dt;
        }
        #endregion

        #region 農地下拉
        public static DataTable GET_FARMLAND_DL(string name, string cmp, string farmid, string famerno, string FIRST_OPTION_YN)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @" SELECT 
                                CONVERT(nvarchar(1000), FLM_LANDID) AS [KEY], FLM_LANDNAME AS [DESC]
                            FROM AGBFARMLANDM
                            WHERE 1=1
                            AND FLM_CMP  = @FLM_CMP ";

            if (FIRST_OPTION_YN == "Y")
            {
                sql = @" SELECT '' AS [KEY] , '--請選擇--' AS [DESC]  UNION " + sql;

            }

            l_ht.Clear();
            l_ht.Add("@FLM_CMP", new StructureSQLParameter(cmp, SqlDbType.NVarChar));
            if (!string.IsNullOrEmpty(farmid))
            {
                sql = sql + " AND FLM_FARMID  = @FLM_FARMID";
                int.TryParse(farmid, out int _farmid);
                l_ht.Add("@FLM_FARMID", new StructureSQLParameter(_farmid, SqlDbType.Int));
            }
            if (!string.IsNullOrEmpty(famerno))
            {
                sql = sql + " AND FLM_FAMERNO  = @FLM_FAMERNO";
                l_ht.Add("@FLM_FAMERNO", new StructureSQLParameter(famerno, SqlDbType.NVarChar));
            }
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = name;
            return l_dt;
        }
        #endregion

        #region 取得農地資訊
        public static DataTable GET_FARMLAND_DATA(string name, string famerno)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @" 
            SELECT 
                flm_landid,
                COALESCE(
                    MAX(
                        CASE 
                            WHEN cbm.cbm_batchstatus IN ('00','01') THEN 'Y' 
                        END
                    ), 
                    'N'
                ) AS plant_YN,
                COUNT(cbp.cbo_cropbatchno) AS operation_count,
                COALESCE(MAX(bp.bpam_unread), 0) + COALESCE(MAX(rb.rbgm_unread), 0) AS notread_count
            FROM agbfarmlandm afl
            LEFT JOIN agccropbatchlandd cbatl 
                ON afl.flm_landid = cbatl.cbl_landid
            LEFT JOIN agccropbatchm cbm 
                ON cbm.cbm_cropbatchno = cbatl.cbl_cropbatchno 
                AND cbm.cbm_batchstatus IN ('00','01')
            LEFT JOIN agfcropbatchoperationm cbp 
                ON cbp.cbo_cropbatchno = cbatl.cbl_cropbatchno 
                AND cbp.cbo_operationstatus != '90' 
                AND cbp.cbo_cancelyn != 'Y'
            LEFT JOIN (
                -- 計算褐飛蝨的未讀通知數
                SELECT 
                    bpam_landid, 
                    COUNT(*) AS bpam_unread
                FROM agibrownplanthopperalertm 
                WHERE bpam_readyn = 'N'  -- 只統計未讀通知
                GROUP BY bpam_landid
            ) bp 
                ON afl.flm_landid = bp.bpam_landid
            LEFT JOIN (
                -- 計算稻熱病的未讀通知數
                SELECT 
                    rbgd.rbgd_landid, 
                    COUNT(*) AS rbgm_unread
                FROM agiriceblastgroupd rbgd
                JOIN agiriceblastgroupm rbgm 
                    ON rbgd.rbgd_blastid = rbgm.rbgm_blastid
                JOIN agiriceblastalert rba 
                    ON rba.rba_blastid = rbgm.rbgm_blastid
                WHERE rba.rba_readyn = 'N'  -- 只統計未讀通知
                GROUP BY rbgd.rbgd_landid
            ) rb 
                ON afl.flm_landid = rb.rbgd_landid
            --WHERE afl.flm_famerno=@flm_famerno 
            GROUP BY afl.flm_landid";

            l_ht.Clear();
            l_ht.Add("@flm_famerno", new StructureSQLParameter(famerno, SqlDbType.NVarChar));
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = name;
            return l_dt;
        }
        #endregion


        #region 取得農地多邊形座標
        public static DataTable GET_FARMLANDD_DATA(string name, string cmp, string farmid, string landid)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @" 
                select fld.*, bf.BF_FARMNAME as FLM_FARMNAME 
                    from AGBFARMLANDD fld 
                    left outer join AGBFARMLANDM flm on fld.FLD_LANDID=flm.FLM_LANDID AND fld.FLD_CMP=flm.FLM_CMP 
                    left outer join AGBFARM bf on flm.FLM_FARMID=bf.BF_FARMID AND fld.FLD_CMP=bf.BF_CMP 
                    where 1=1 ";

            //公司代碼
            if (!string.IsNullOrEmpty(cmp))
            {
                sql = sql + " AND (IsNull(fld.FLD_CMP,'') = @CMP)";
                l_ht.Add("@CMP", new StructureSQLParameter(cmp, SqlDbType.NVarChar));
            }
            //農場名稱
            if (!string.IsNullOrEmpty(farmid))
            {
                int.TryParse(farmid, out int FARMID);
                sql = sql + " AND flm.FLM_FARMID = @FARMID ";
                l_ht.Add("@FARMID", new StructureSQLParameter(FARMID, SqlDbType.Int));
            }
            //農地名稱
            if (!string.IsNullOrEmpty(landid))
            {
                int.TryParse(landid, out int LANDID);
                sql = sql + " AND flm.FLM_LANDID = @LANDID ";
                l_ht.Add("@LANDID", new StructureSQLParameter(LANDID, SqlDbType.Int));
            }
            sql = sql + " order by FLD_LANDID, FLD_SORT ";

            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = name;
            return l_dt;
        }
        public static DataTable GET_FARMLANDD_DATA(string name, string cmp, string farmid, string landid, string farmerno)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @" 
                select fld.*, bf.BF_FARMNAME as FLM_FARMNAME 
                    from AGBFARMLANDD fld 
                    left outer join AGBFARMLANDM flm on fld.FLD_LANDID=flm.FLM_LANDID AND fld.FLD_CMP=flm.FLM_CMP 
                    left outer join AGBFARM bf on flm.FLM_FARMID=bf.BF_FARMID AND fld.FLD_CMP=bf.BF_CMP 
	                left outer join AGBFARMER fer ON fer.fer_farmid=bf.BF_FARMID 
                    where 1=1 AND fer.fer_farmerno = @farmerno AND fer_isfarmermanager = 1";

            l_ht.Add("@farmerno", new StructureSQLParameter(farmerno, SqlDbType.NVarChar));
            //公司代碼
            if (!string.IsNullOrEmpty(cmp))
            {
                sql = sql + " AND (IsNull(fld.FLD_CMP,'') = @CMP)";
                l_ht.Add("@CMP", new StructureSQLParameter(cmp, SqlDbType.NVarChar));
            }
            //農場名稱
            if (!string.IsNullOrEmpty(farmid))
            {
                int.TryParse(farmid, out int FARMID);
                sql = sql + " AND flm.FLM_FARMID = @FARMID ";
                l_ht.Add("@FARMID", new StructureSQLParameter(FARMID, SqlDbType.Int));
            }
            //農地名稱
            if (!string.IsNullOrEmpty(landid))
            {
                int.TryParse(landid, out int LANDID);
                sql = sql + " AND flm.FLM_LANDID = @LANDID ";
                l_ht.Add("@LANDID", new StructureSQLParameter(LANDID, SqlDbType.Int));
            }
            sql = sql + " order by FLD_LANDID, FLD_SORT ";

            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = name;
            return l_dt;
        }
        public static DataTable GET_FARMLANDD_DATA1(string name, string cmp, string farmid, string landid, string farmerno)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @" 
                select fld.*, bf.BF_FARMNAME as FLM_FARMNAME 
                    from AGBFARMLANDD fld 
                    left outer join AGBFARMLANDM flm on fld.FLD_LANDID=flm.FLM_LANDID AND fld.FLD_CMP=flm.FLM_CMP 
                    left outer join AGBFARM bf on flm.FLM_FARMID=bf.BF_FARMID AND fld.FLD_CMP=bf.BF_CMP 
                    where 1=1 AND flm.FLM_FAMERNO = @farmerno ";

            l_ht.Add("@farmerno", new StructureSQLParameter(farmerno, SqlDbType.NVarChar));
            //公司代碼
            if (!string.IsNullOrEmpty(cmp))
            {
                sql = sql + " AND (IsNull(fld.FLD_CMP,'') = @CMP)";
                l_ht.Add("@CMP", new StructureSQLParameter(cmp, SqlDbType.NVarChar));
            }
            //農場名稱
            if (!string.IsNullOrEmpty(farmid))
            {
                int.TryParse(farmid, out int FARMID);
                sql = sql + " AND flm.FLM_FARMID = @FARMID ";
                l_ht.Add("@FARMID", new StructureSQLParameter(FARMID, SqlDbType.Int));
            }
            //農地名稱
            if (!string.IsNullOrEmpty(landid))
            {
                int.TryParse(landid, out int LANDID);
                sql = sql + " AND flm.FLM_LANDID = @LANDID ";
                l_ht.Add("@LANDID", new StructureSQLParameter(LANDID, SqlDbType.Int));
            }
            sql = sql + " order by FLD_LANDID, FLD_SORT ";

            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = name;
            return l_dt;
        }
        #endregion


        #region 取得農地現況
        public static DataTable GET_FARMLAND_INFO(string name,string landid)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @" 
                SELECT distinct flm_farmid,flm_landname,flm_culturearea,cbl_placecroparea,cbm_cropid,bc_cropname
                ,bcb_breedname,cbm_begindate
                FROM agbfarmlandm
                left JOIN agccropbatchlandd 
                    ON flm_landid = cbl_landid
                left JOIN agccropbatchm 
                    ON cbm_cropbatchno = cbl_cropbatchno 
                    AND cbm_batchstatus IN ('00','01')
                left join agbcrop on bc_farmid=cbl_farmid and bc_cropid=cbl_cropid
                left join agbcropbreed on bc_farmid=bcb_farmid and bcb_breedid=cbm_breedid
                where 1=1
                and flm_landid=@landid ";

            int.TryParse(landid, out int LANDID);
            l_ht.Add("@landid", new StructureSQLParameter(LANDID, SqlDbType.Int));

            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = name;
            return l_dt;
        }
        #endregion


        #region 取得工作資訊
        public static DataTable GET_OPERATION_INFO(string name, string landid)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @" 
                SELECT distinct FLM_FARMID
	                ,FLM_LANDID
	                ,FLM_LANDNAME
	                ,CBO_CROPBATCHNO
	                ,CBO_BATCHOPERATIONNO
	                ,CBO_OPERATIONTYPEID
	                ,CBO_OPERATIONID
	                ,CO_OPERATIONNAME
	                ,BC_CROPNAME+'_'+BCB_BREEDNAME AS CROP_BREED
	                ,CBO_ESTIMATEDDATE
	                ,CBO_OPOPERATIONDATE
	                ,CBO_OPERATIONSTATUS
	                ,CASE WHEN CO_FERTYN='Y' THEN 'FER'WHEN CO_PESTYN='Y' THEN 'PEST' ELSE 'OTHER'END AS OPERATION_KIND
	                ,CASE WHEN CBO_OPERATIONSTATUS = '01' THEN 'GREEN' ELSE 'RED' END AS OPERATION_BG
	                ,CASE WHEN CBO_OPERATIONSTATUS = '01' THEN 1 ELSE 0 END AS SORT_ORDER
	                ,CASE WHEN CBO_ESTIMATEDDATE IS NULL THEN 1 ELSE 0 END AS SORT_ORDER1
                FROM AGBFARMLANDM FLM
                JOIN AGCCROPBATCHLANDD CBL 
                    ON FLM_LANDID = CBL_LANDID
                JOIN AGCCROPBATCHM CBM 
                    ON CBM_CROPBATCHNO = CBL_CROPBATCHNO 
                    AND CBM.CBM_BATCHSTATUS IN ('00','01')
                JOIN AGFCROPBATCHOPERATIONM CBO 
                    ON CBO_CROPBATCHNO = CBL_CROPBATCHNO 
                    AND CBO_CANCELYN != 'Y'
                JOIN AGBCROPOPERATION CO ON CO_FARMID=CBL_FARMID AND CO_OPERATIONID=CBO_OPERATIONID
                JOIN AGBCROP BC ON BC_FARMID=CBM_FARMID AND BC_CROPID=CBM_CROPID
                JOIN AGBCROPBREED  BCB ON BC_FARMID=BCB_FARMID AND BCB_BREEDID=CBM_BREEDID
                WHERE 1=1
                    AND FLM_LANDID=@landid 
                ORDER BY 
                    SORT_ORDER,          -- 先以 RED 優先
                    SORT_ORDER1,  
                    CBO_ESTIMATEDDATE    -- 再以日期排序
                ";

            int.TryParse(landid, out int LANDID);
            l_ht.Add("@landid", new StructureSQLParameter(LANDID, SqlDbType.Int));

            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = name;
            return l_dt;
        }
        #endregion


        #region 取得褐飛蝨通知資訊
        public static DataTable GET_THOPPERALERT(string name, string landid)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @" 
                SELECT 
                    flm_landid
	                ,bpam_noticeid,bpam_recorddate,bpam_noticemsg,bpam_readyn,bpam_alertgreen,bpam_alertyellow,bpam_alertred
   
                FROM agbfarmlandm flm
                JOIN agccropbatchlandd cbl 
                    ON flm.flm_landid = cbl.cbl_landid
                JOIN agccropbatchm cbm 
                    ON cbm.cbm_cropbatchno = cbl.cbl_cropbatchno 
                    AND cbm.cbm_batchstatus IN ('00','01')
                LEFT JOIN agibrownplanthopperalertm on  flm_landid=bpam_landid and bpam_isdone='1'
                WHERE 1=1
                and flm_landid=@landid ";

            int.TryParse(landid, out int LANDID);
            l_ht.Add("@landid", new StructureSQLParameter(LANDID, SqlDbType.Int));

            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = name;
            return l_dt;
        }
        #endregion


        #region 取得稻熱病通知資訊
        public static DataTable GET_BLASTALERT(string name, string landid)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @" 
                SELECT 
                    flm_landid,rbgm_blastid,rba_recorddate,rba_msg,rba_readyn
   
                FROM agbfarmlandm flm
                JOIN agccropbatchlandd cbl 
                    ON flm.flm_landid = cbl.cbl_landid
                JOIN agccropbatchm cbm 
                    ON cbm.cbm_cropbatchno = cbl.cbl_cropbatchno 
                    AND cbm.cbm_batchstatus IN ('00','01')
                LEFT JOIN agiriceblastgroupd rbgd on flm_landid = rbgd_landid 
                JOIN agiriceblastgroupm rbgm ON rbgd_blastid = rbgm_blastid
                JOIN agiriceblastalert rba  ON rba.rba_blastid = rbgm.rbgm_blastid
                WHERE 1=1
                and flm_landid=@landid ";

            int.TryParse(landid, out int LANDID);
            l_ht.Add("@landid", new StructureSQLParameter(LANDID, SqlDbType.Int));

            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = name;
            return l_dt;
        }
        #endregion


        #region 取得天氣站資訊
        public static DataTable GET_WEATHER_STATION(string name, string cmp, string farmid, string landid)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @" 
                SELECT ss_dtsno
                  FROM agssensorset
                  where ss_cmp=@cmp
                  and ss_farmid=@farmid
                  and ss_landid=@landid";

            l_ht.Add("@cmp", new StructureSQLParameter(cmp, SqlDbType.NVarChar));

            int.TryParse(farmid, out int FARMID);
            l_ht.Add("@farmid", new StructureSQLParameter(FARMID, SqlDbType.Int));

            int.TryParse(landid, out int LANDID);
            l_ht.Add("@landid", new StructureSQLParameter(LANDID, SqlDbType.Int));

            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = name;
            return l_dt;
        }
        #endregion


        #region 取得天氣資訊
        public static DataTable GET_WEATHER(string name, string dtsno)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @" 
                select top 1 sf_dtsno
                ,sf_forcast_day  --預測日期(含星期)
                ,sf_spray_rain_1518 --噴藥15-18有雨時數
                ,sf_spray_rain_12h --噴藥12小時內有雨時數
                ,sf_spray_wind_avg --下午平均風速
                ,sf_spray_eva  --下午蒸乾效率
                ,sf_spray_tp_max --下午最高氣溫
                ,sf_fert_rain_710 --肥料7-10有雨時數
                ,sf_fert_rain_1518 --肥料15-18有時雨時數
                ,sf_fert_rain_72_s --72小時小毛雨時數
                ,sf_fert_rain_72_l --72小時強陣風時數
                from agssprayfcst
                where sf_dtsno=@dtsno
                ORDER BY sf_forcast_day DESC";

            l_ht.Add("@dtsno", new StructureSQLParameter(dtsno, SqlDbType.NVarChar));

            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = name;
            return l_dt;
        }
        #endregion


        #region 取得天氣
        public static DataTable GET_WEATHER2(string name, string cmp, string farmid, string landid)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @" 
                WITH ForecastData AS (
                    SELECT d.wfd_elementname,wfd_starttime,wfd_endtime,wfd_value
                    FROM agbfarmlandm a
                    JOIN agatown c ON a.flm_countryid = c.townid1 
                    JOIN agkweatherforecastdata d ON c.townid2 = d.wfd_countryid
                    WHERE a.flm_cmp = @cmp
                      AND a.flm_farmid = @farmid
                      AND a.flm_landid = @landid
                      AND d.wfd_starttime > GETDATE()
                      AND d.wfd_elementname IN ('露點溫度','相對濕度','3小時降雨機率','風向','風速')
                ),
                GroupedForecast AS (
                    SELECT wfd_starttime, COUNT(DISTINCT wfd_elementname) AS element_count
                    FROM ForecastData
                    GROUP BY wfd_starttime
                    HAVING COUNT(DISTINCT wfd_elementname) = 5  -- 只取完整5元素的時間點
                ),
                TopTwoTimes AS (
                    SELECT TOP 2 wfd_starttime
                    FROM GroupedForecast
                    ORDER BY wfd_starttime ASC  -- 最接近現在的2組
                )
                SELECT 
                  FORMAT(d.wfd_starttime, 'MM/dd HH""時""') AS wfd_time,
  
                   CASE d.wfd_elementname
                        WHEN '相對濕度' THEN '濕度'
                        WHEN '露點溫度' THEN '溫度'
                        ELSE d.wfd_elementname
                    END AS wfd_elementname,
                  CASE d.wfd_elementname
                        WHEN '風速' THEN d.wfd_value+'m/s'
                        WHEN '風向' THEN d.wfd_value
                        WHEN '相對濕度' THEN d.wfd_value+'%'
                        WHEN '露點溫度' THEN d.wfd_value+'°C'
                        WHEN '3小時降雨機率' THEN d.wfd_value+'%'
                        ELSE ''
                    END AS UNIT
                FROM ForecastData d
                JOIN TopTwoTimes t ON d.wfd_starttime = t.wfd_starttime
                ORDER BY d.wfd_starttime, d.wfd_elementname;";

            l_ht.Add("@cmp", new StructureSQLParameter(cmp, SqlDbType.NVarChar));

            int.TryParse(farmid, out int FARMID);
            l_ht.Add("@farmid", new StructureSQLParameter(FARMID, SqlDbType.Int));

            int.TryParse(landid, out int LANDID);
            l_ht.Add("@landid", new StructureSQLParameter(LANDID, SqlDbType.Int));

            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = name;
            return l_dt;
        }
        #endregion

        
        #region 批次栽培工作下拉
        public static DataTable GET_CROPBATCH_DL(string name, string cmp, string farmid, string landid, string FIRST_OPTION_YN)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @" 
                SELECT distinct cbl_cropbatchno as [KEY],cbm_cropbatchname as [DESC]
                    FROM agccropbatchlandd cbl
                    join agccropbatchm cb on cbl_cmp=cbm_cmp 
                    and cbl_farmid=cbm_farmid 
                    and cbl_cropbatchno=cbm_cropbatchno 
                    and (cbm_enddate>getdate() or cbm_enddate is null) 
                    and (cbm_batchstatus='00' or cbm_batchstatus='01')
                  where cbl_cmp=@cmp
                  and cbl_farmid=@farmid
                  and cbl_landid=@landid
                ORDER BY [KEY]";

            if (FIRST_OPTION_YN == "Y")
            {
                sql = @" SELECT '' AS [KEY] , '--請選擇--' AS [DESC]  UNION " + sql;
            }
            l_ht.Clear();
            l_ht.Add("@cmp", new StructureSQLParameter(cmp, SqlDbType.NVarChar));
            int.TryParse(farmid, out int _farmid);
            l_ht.Add("@farmid", new StructureSQLParameter(_farmid, SqlDbType.Int));
            int.TryParse(landid, out int _landid);
            l_ht.Add("@landid", new StructureSQLParameter(_landid, SqlDbType.Int));
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = name;
            return l_dt;
        }
        #endregion


        #region 批次栽培工作資訊
        public static DataTable GET_CROPBATCH_DATA(string name, string cmp, string cropbatchno)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @" 
                --地籍圖資整合農地新增工作時，選擇栽培計畫後應帶出栽培計畫內容
                SELECT DISTINCT CBM_FARMID,CBM_CROPBATCHNO,CBM_CROPID,CBM_BREEDID,CBM_BATCHYEAR,CBM_BATCHPERIODID
                FROM AGCCROPBATCHM
                    WHERE CBM_CMP=@CMP
                    AND CBM_CROPBATCHNO=@CROPBATCHNO";

            l_ht.Clear();
            l_ht.Add("@CMP", new StructureSQLParameter(cmp, SqlDbType.NVarChar));
            l_ht.Add("@CROPBATCHNO", new StructureSQLParameter(cropbatchno, SqlDbType.NVarChar));
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = name;
            return l_dt;
        }
        #endregion
    }
}