using KSIKernel_Core;
using KSIKernel_Core.CryptoHelper;
using KSIKernel_Core.Database;
using System;
using System.Collections.Generic;
using System.Data.Common;
using System.Linq;
using System.Web;

namespace HarLink.Services
{
    public class SeqNumService
    {
        DBController dbc = new DBController();

        #region SP取得流水號
        public Dictionary<string, object> getSeqNum(string ProcName, string ORG_ID, string SYS_NO, string SYS_SEQ_TABLE, string SYS_SEQ_COLUMN, string VAR_1, string VAR_2)
        {
            DbCommand l_cmd = dbc.DbNewCmd_Proc(ProcName);
            Dictionary<string, object> result = new Dictionary<string, object>();

            l_cmd.Parameters["@pORG_ID"].Value = ORG_ID;
            l_cmd.Parameters["@pSYS_NO"].Value = SYS_NO;
            l_cmd.Parameters["@pSYS_SEQ_TABLE"].Value = SYS_SEQ_TABLE;
            l_cmd.Parameters["@pSYS_SEQ_COLUMN"].Value = SYS_SEQ_COLUMN;
            l_cmd.Parameters["@pDATE"].Value = DateTime.Now.ToString("yyyyMMdd");
            l_cmd.Parameters["@pVAR_1"].Value = VAR_1;
            l_cmd.Parameters["@pVAR_2"].Value = VAR_2;
            l_cmd.Parameters["@Scommit"].Value = "1";



            DbParameter l_pSEQ_NO = l_cmd.Parameters["@pSEQ_NO"];
            l_pSEQ_NO.Value = DBNull.Value;
            DbParameter l_pRet = l_cmd.Parameters["@pRet"];
            l_pRet.Value = DBNull.Value;
            DbParameter l_pSec = l_cmd.Parameters["@pSec"];
            l_pSec.Value = DBNull.Value;

            l_cmd.ExecuteNonQuery();

            if (l_pRet.Value.ToString() == "0")
            {
                result.Add("value", l_pSEQ_NO.Value.ToString());
                result.Add("msg", "success");

            }
            else
            {
                result.Add("msg", l_pSec.Value.ToString());
            }
            return result;
        }
        #endregion
    }
}
