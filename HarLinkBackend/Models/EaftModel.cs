using FastReport.Utils;
using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Web;
using System.Xml.Serialization;
using static HarLink.Models.EaftModel;

namespace HarLink.Models
{
    public class EaftModel
    {
        #region 1.組織資料
        public class Class
        {
            [XmlElement("RESULT")]
            public string Result { get; set; }
            [XmlElement("ROWS")]
            public ClassRows Rows { get; set; }
            [XmlElement("ERROR_MSG")]
            public string ErrorMsg { get; set; }
            public string TableName { get; set; }
            public string UpdataSql { get; set; }
            public List<string> KeyList { get; set; }
        }
        public class ClassRows
        {
            [XmlElement("ROW")]
            public List<ClassRow> ListRows { get; set; }
        }
        public class ClassRow
        {
            //組織流水號(PK)
            [Key]
            [XmlElement("Class_SerNo")]
            public int Class_SerNo { get; set; }
            //組織代碼
            [XmlElement("Class_ID")]
            public string Class_ID { get; set; }
            //組織名稱
            [XmlElement("Class_Name")]
            public string Class_Name { get; set; }
            //所在縣市
            [XmlElement("Land_County_Name")]
            public string Land_County_Name { get; set; }
            //所在鄉鎮
            [XmlElement("Land_Town_Name")]
            public string Land_Town_Name { get; set; }
            //組織聯絡電話
            [XmlElement("Class_Phone")]
            public string Class_Phone { get; set; }
            //組織傳真號碼
            [XmlElement("Class_FAX")]
            public string Class_FAX { get; set; }
            //驗證範圍(0:一般)
            [XmlElement("IsOrganic")]
            public int IsOrganic { get; set; }
            public int TAFT_STATE { get; set; }
            public DateTime TAFT_DATE { get; set; }
        }
        #endregion

        #region 2.組織成員資料
        public class Farmer
        {
            [XmlElement("RESULT")]
            public string Result { get; set; }
            [XmlElement("ROWS")]
            public FarmerRows Rows { get; set; }
            [XmlElement("ERROR_MSG")]
            public string ErrorMsg { get; set; }
            public string TableName { get; set; }
            public string UpdataSql { get; set; }
            public List<string> KeyList { get; set; }
        }
        public class FarmerRows
        {
            [XmlElement("ROW")]
            public List<FarmerRow> ListRows { get; set; }
        }
        public class FarmerRow
        {
            //農民代碼流水號(PK)
            [Key]
            [XmlElement("Farmer_No")]
            public int Farmer_No { get; set; }
            //農民姓名
            [XmlElement("Farmer_Name")]
            public string Farmer_Name { get; set; }
            //身分證號
            [XmlElement("Farmer_ID")]
            public string Farmer_ID { get; set; }
            //聯絡電話
            [XmlElement("Farmer_Tel")]
            public string Farmer_Tel { get; set; }
            //電子信箱
            [XmlElement("Farmer_EMail")]
            public string Farmer_EMail { get; set; }
            //組織流水號
            [XmlElement("Class_SerNo")]
            public int Class_SerNo { get; set; }
            public int TAFT_STATE { get; set; }
            public DateTime TAFT_DATE { get; set; }
        }
        #endregion

        #region 3.農場資料
        public class Farmerland
        {
            [XmlElement("RESULT")]
            public string Result { get; set; }
            [XmlElement("ROWS")]
            public FarmerlandRows Rows { get; set; }
            [XmlElement("ERROR_MSG")]
            public string ErrorMsg { get; set; }
            public string TableName { get; set; }
            public string UpdataSql { get; set; }
            public List<string> KeyList { get; set; }
        }
        public class FarmerlandRows
        {
            [XmlElement("ROW")]
            public List<LandRow> ListRows { get; set; }
        }
        public class FarmerlandRow
        {
            //蜂場流水號(PK)
            [Key]
            [XmlElement("FLand_No")]
            public int FLand_No { get; set; }
            //農民代碼
            [Key]
            [XmlElement("Farmer_No")]
            public int Farmer_No { get; set; }
            //縣市
            [XmlElement("County_Name")]
            public string County_Name { get; set; }
            //鄉鎮
            [XmlElement("Town_Name")]
            public string Town_Name { get; set; }
            //地段
            [XmlElement("Land_Section_Name")]
            public string Land_Section_Name { get; set; }
            //地號
            [XmlElement("Land_Name")]
            public string Land_Name { get; set; }
            //占地面積
            [XmlElement("Culture_Area")]
            public string Culture_Area { get; set; }
            //初始蜂群數
            //[XmlElement("Culture_Area")]
            //public string Culture_Area { get; set; }
            //蜂場流水號(養蜂曆)
            //[XmlElement("PLACE_ID")]
            //public string PLACE_ID { get; set; }
            public int TAFT_STATE { get; set; }
            public DateTime TAFT_DATE { get; set; }
        }
        #endregion 

        #region 4.作物代碼下載 
        public class Crop
        {
            [XmlElement("RESULT")]
            public string Result { get; set; }
            [XmlElement("ROWS")]
            public CropRows Rows { get; set; }
            [XmlElement("ERROR_MSG")]
            public string ErrorMsg { get; set; }
            public string TableName { get; set; }
            public string UpdataSql { get; set; }
            public List<string> KeyList { get; set; }
        }
        public class CropRows
        {
            [XmlElement("ROW")]
            public List<CropRow> ListRows { get; set; }
        }
        public class CropRow
        {
            //L1 名稱
            [XmlElement("Domain_L1_Name")]
            public string Domain_L1_Name { get; set; }
            //L2 名稱
            [XmlElement("Domain_L2_Name")]
            public string Domain_L2_Name { get; set; }
            //L3 名稱
            [XmlElement("Domain_L3_Name")]
            public string Domain_L3_Name { get; set; }
            //作物名稱
            [XmlElement("Crop_Name")]
            public string Crop_Name { get; set; }
            //作物代碼(PK)
            [XmlElement("Crop_ID")]
            public string Crop_ID { get; set; }
            public int TAFT_STATE { get; set; }
            public int Class_SerNo { get; set; }
            public DateTime TAFT_DATE { get; set; }
        }
        #endregion

        #region 5.品種資料下載
        public class ClassBreed
        {
            [XmlElement("RESULT")]
            public string Result { get; set; }
            [XmlElement("ROWS")]
            public ClassBreedRows Rows { get; set; }
            [XmlElement("ERROR_MSG")]
            public string ErrorMsg { get; set; }
            public string TableName { get; set; }
            public string UpdataSql { get; set; }
            public List<string> KeyList { get; set; }
        }
        public class ClassBreedRows
        {
            [XmlElement("ROW")]
            public List<ClassBreedRow> ListRows { get; set; }
            public List<ClassBreedRow> OldListRows { get; set; }
        }
        public class ClassBreedRow
        {
            //組織流水號
            [XmlElement("Class_SerNo")]
            public string Class_SerNo { get; set; }
            //作物
            [XmlElement("Crop_ID")]
            public string Crop_ID { get; set; }
            //品種流水號
            [Key]
            [XmlElement("Breed_No")]
            public string Breed_No { get; set; }
            //品種名稱（蜂蜜固定有一筆不分品種）
            [XmlElement("Breed_Name")]
            public string Breed_Name { get; set; }
            public int TAFT_STATE { get; set; }
            public DateTime TAFT_DATE { get; set; }
        }
        #endregion

        #region 6.肥料資料下載 
        public class FertBreed
        {
            [XmlElement("RESULT")]
            public string Result { get; set; }
            [XmlElement("ROWS")]
            public FertBreedRows Rows { get; set; }
            [XmlElement("ERROR_MSG")]
            public string ErrorMsg { get; set; }
            public string TableName { get; set; }
            public string UpdataSql { get; set; }
            public List<string> KeyList { get; set; }
        }
        public class FertBreedRows
        {
            [XmlElement("ROW")]
            public List<FertBreedRow> ListRows { get; set; }
        }
        public class FertBreedRow
        {
            //肥料流水號(PK)
            [Key]
            [XmlElement("Brand_No")]
            public int Brand_No { get; set; }
            //若為標準資料，表⽰登記證字號，若為⾃建資料，表⽰使⽤者⾃定的編號
            [XmlElement("Brand_ID")]
            public string Brand_ID { get; set; }
            //公司名稱
            [XmlElement("Company_Name")]
            public string Company_Name { get; set; }
            //廠商名稱
            [XmlElement("Factory_Name")]
            public string Factory_Name { get; set; }
            //商品名稱
            [XmlElement("Brand_Name")]
            public string Brand_Name { get; set; }
            //有效期限
            [XmlElement("Expire_Date")]
            public string Expire_Date { get; set; }
            //1：來源是「H2-1 我買的市售飼料」 0：來源是「H2-2 我自製的飼料」
            [XmlElement("IsTAFT")]
            public int IsTAFT { get; set; }
            //組織流水號
            [XmlElement("Class_SerNo")]
            public int Class_SerNo { get; set; }
            //飼料資材流水號
            //[XmlElement("MATERIAL_ID")]
            //public int MATERIAL_ID { get; set; }
            //蜂糧配方流水號
            //[XmlElement("PRESCRIPTION_ID")]
            //public int PRESCRIPTION_ID { get; set; }
            public int TAFT_STATE { get; set; }
            public DateTime TAFT_DATE { get; set; }
        }
        #endregion

        #region 7.病蟲害防治資材下載
        public class PestProduct
        {
            [XmlElement("RESULT")]
            public string Result { get; set; }
            [XmlElement("ROWS")]
            public PestProductRows Rows { get; set; }
            [XmlElement("ERROR_MSG")]
            public string ErrorMsg { get; set; }
            public string TableName { get; set; }
            public string UpdataSql { get; set; }
            public List<string> KeyList { get; set; }
        }
        public class PestProductRows
        {
            [XmlElement("ROW")]
            public List<PestProductRow> ListRows { get; set; }
        }
        public class PestProductRow
        {
            //防治資材流水號(PK)
            [XmlElement("Pest_No")]
            public int Pest_No { get; set; }
            /*若為標準資料，則代表許可證號，第 1碼 為登記種類 {1:農藥製造；2:農藥進口；3: 農藥原製；4:農藥原進 }，
                2~6 碼為許可證 號。若為自建資料，則代表組織自定編號*/
            [XmlElement("Pest_ID")]
            public string Pest_ID { get; set; }
            //防治資材名稱
            [XmlElement("Pest_Name")]
            public string Pest_Name { get; set; }
            //公司名稱
            [XmlElement("Company_Name")]
            public string Company_Name { get; set; }
            //廠牌名稱
            [XmlElement("Brand_Name")]
            public string Brand_Name { get; set; }
            //有效期限
            [XmlElement("Expire_Date")]
            public string Expire_Date { get; set; }
            //劑型代號
            [XmlElement("PType_ID")]
            public string PType_ID { get; set; }
            //含量內容
            [XmlElement("Pest_Amt")]
            public string Pest_AMT
            {
                get
                {
                    return _pestAmt;
                }
                set
                {
                    // 如果 value 不是 null，清理掉多餘的字符
                    if (value != null)
                    {
                        // 去掉
                        _pestAmt = value.Trim('(', ')')   // 去除兩端空格和百分號
                          .Replace("(", "") // 去除左括號
                          .Replace(")", ""); // 去除右括號
                    }
                }
            }

            private string _pestAmt;
            //混合註記
            [XmlElement("Pest_Mixed")]
            public string Pest_Mixed { get; set; }
            //化學成分
            [XmlElement("Component_Name")]
            public string Component_Name { get; set; }
            //總含量
            [XmlElement("Component_Quality")]
            public string Component_Quality { get; set; }
            //1：標準資料 0：自建資料
            [XmlElement("IsTAFT")]
            public int IsTAFT { get; set; }
            //組織流水號
            [XmlElement("Class_SerNo")]
            public int Class_SerNo { get; set; }
            public int TAFT_STATE { get; set; }
            public DateTime TAFT_DATE { get; set; }
        }
        #endregion

        #region 8.病蟲害防治對象資料下載
        public class PestPathogen
        {
            [XmlElement("RESULT")]
            public string Result { get; set; }
            [XmlElement("ROWS")]
            public PestPathogenRows Rows { get; set; }
            [XmlElement("ERROR_MSG")]
            public string ErrorMsg { get; set; }
            public string TableName { get; set; }
            public string UpdataSql { get; set; }
            public List<string> KeyList { get; set; }
        }
        public class PestPathogenRows
        {
            [XmlElement("ROW")]
            public List<PestPathogenRow> ListRows { get; set; }
        }
        public class PestPathogenRow
        {
            //防治對象流水號(PK)
            [XmlElement("Pathogen_No")]
            public int Pathogen_No { get; set; }
            //防治對象名稱
            [XmlElement("Pathogen_Name")]
            public string Pathogen_Name { get; set; }
            //作物代碼
            [XmlElement("Crop_ID")]
            public string Crop_ID { get; set; }
            //0：是組織自建防治資材對應的防治對象
            [XmlElement("IsTAFT")]
            public int IsTAFT { get; set; }
            //組織流水號
            [XmlElement("Class_SerNo")]
            public string Class_SerNo { get; set; }
            public int TAFT_STATE { get; set; }
            public DateTime TAFT_DATE { get; set; }
        }
        #endregion

        #region 9.其他資材資料下載
        public class OtherProduct
        {
            [XmlElement("RESULT")]
            public string Result { get; set; }
            [XmlElement("ROWS")]
            public OtherProductRows Rows { get; set; }
            [XmlElement("ERROR_MSG")]
            public string ErrorMsg { get; set; }
            public string TableName { get; set; }
            public string UpdataSql { get; set; }
            public List<string> KeyList { get; set; }
        }
        public class OtherProductRows
        {
            [XmlElement("ROW")]
            public List<OtherProductRow> ListRows { get; set; }
        }
        public class OtherProductRow
        {
            //其他資材流水號(PK)
            [XmlElement("Other_No")]
            public int Other_No { get; set; }
            //其他資材名稱
            [XmlElement("Other_Name")]
            public string Other_Name { get; set; }
            //公司名稱
            [XmlElement("Company_Name")]
            public string Company_Name { get; set; }
            //工廠名稱
            [XmlElement("Factory_Name")]
            public string Factory_Name { get; set; }
            //成分名稱
            [XmlElement("Component_Name")]
            public string Component_Name { get; set; }
            //數量
            [XmlElement("Component_Quality")]
            public string Component_Quality { get; set; }
            //適用對象名稱
            [XmlElement("Object_Name")]
            public string Object_Name { get; set; }
            //用途
            [XmlElement("Other_Purpose")]
            public string Other_Purpose { get; set; }
            //組織流水號
            [XmlElement("Class_SerNo")]
            public int Class_SerNo { get; set; }
            public int TAFT_STATE { get; set; }
            public DateTime TAFT_DATE { get; set; }
        }
        #endregion

        #region 10.作業內容下載
        public class CropOperation
        {
            [XmlElement("RESULT")]
            public string Result { get; set; }
            [XmlElement("ROWS")]
            public CropOperationRows Rows { get; set; }
            [XmlElement("ERROR_MSG")]
            public string ErrorMsg { get; set; }
            public string TableName { get; set; }
            public string UpdataSql { get; set; }
            public List<string> KeyList { get; set; }
        }
        public class CropOperationRows
        {
            [XmlElement("ROW")]
            public List<CropOperationRow> ListRows { get; set; }
        }
        public class CropOperationRow
        {
            //作物代碼(PK)
            [Key]
            [XmlElement("Crop_ID")]
            public int Crop_ID { get; set; }
            //0:一般
            [XmlElement("Organic")]
            public int Organic { get; set; }
            //作業類別代碼
            [XmlElement("OperationType_ID")]
            public string OperationType_ID { get; set; }
            //作業類別名稱
            [XmlElement("OperationType_Name")]
            public string OperationType_Name { get; set; }
            //作業代碼(PK)
            [XmlElement("Operation_ID")]
            public string Operation_ID { get; set; }
            //作業名稱
            [XmlElement("Operation_Name")]
            public string Operation_Name { get; set; }
            //是否為施肥項目(1:是,0:否)
            [XmlElement("Fert")]
            public int Fert { get; set; }
            //是否為病蟲害防治項目(1:是,0:否)
            [XmlElement("Pest")]
            public int Pest { get; set; }
            //是否為其他資材項目(1:是,0:否)
            [XmlElement("Other")]
            public int Other { get; set; }

            public int TAFT_STATE { get; set; }
            public DateTime TAFT_DATE { get; set; }
        }
        #endregion 

        #region 11.農場紀錄(生產批次)下載
        public class Resume
        {
            [XmlElement("RESULT")]
            public string Result { get; set; }
            [XmlElement("ROWS")]
            public ResumeRows Rows { get; set; }
            [XmlElement("ERROR_MSG")]
            public string ErrorMsg { get; set; }
            public string TableName { get; set; }
            public string UpdataSql { get; set; }
            public List<string> KeyList { get; set; }
        }
        public class ResumeRows
        {
            [XmlElement("ROW")]
            public List<ResumeRow> ListRows { get; set; }
        }
        public class ResumeRow
        {
            [Key]
            //履歷代碼流水號(PK)
            [XmlElement("Resume_No")]
            public int Resume_No { get; set; }
            //履歷名稱(對應H1-3 蜂場管理給該蜂場的自訂名稱）
            [XmlElement("Resume_Name")]
            public string Resume_Name { get; set; }
            //履歷狀態 0:尚未建置生產記錄；1:建置中
            [XmlElement("Record_State")]
            public int Record_State { get; set; }
            //生產批次追朔碼
            [XmlElement("Trace_Code")]
            public string Trace_Code { get; set; }
            //組織流水號
            [XmlElement("Class_SerNo")]
            public int Class_SerNo { get; set; }
            //農民代碼
            [XmlElement("Farmer_No")]
            public int Farmer_No { get; set; }
            //年份
            [XmlElement("Batch_Year")]
            public int Batch_Year { get; set; }
            //作物代碼
            [XmlElement("Crop_ID")]
            public string Crop_ID { get; set; }
            //品種代碼
            [XmlElement("Breed_No")]
            public int Breed_No { get; set; }
            //期作別
            [XmlElement("SubProductCode")]
            public string Sub_Product_Code { get; set; }
            //更新時間
            [XmlElement("VersionNo")]
            public string VersionNo { get; set; }
            //農地
            [XmlElement("Resume_Lands")]
            public Resume_Lands Resume_Lands { get; set; }

            //更新時間
            [XmlElement("HarvestSumQty")]
            public string HarvestSumQty { get; set; }
            //// 農⺠農地流⽔號
            [XmlElement("FLand_No")]
            public int FLand_No { get; set; }
            ////農地⾯積
            [XmlElement("Use_Area")]
            public int Use_Area { get; set; }

            public int TAFT_STATE { get; set; }
            public DateTime TAFT_DATE { get; set; }
        }

        public class Resume_Lands
        {
            [XmlElement("Resume_Land")]
            public List<Resume_Land> Resume_LandList { get; set; }
        }

        public class Resume_Land
        {
            [XmlElement("FLand_No")]
            public int FLand_No { get; set; }

            [XmlElement("Use_Area")]
            public string Use_Area { get; set; }


            [XmlElement("Land_Regions")]
            public Land_Regions Land_Regions { get; set; }


        }

        public class Land_Regions
        {
            [XmlElement("Land_Region")]
            public List<Land_Region> Land_RegionList { get; set; }
        }
        public class Land_Region
        {
            [XmlElement("LandRegionNo")]
            public string LandRegionNo { get; set; }

            [XmlElement("RegionName")]
            public string RegionName { get; set; }          

        }

        #endregion

        #region 載入農地(新)
        public class LandRow
        {
            [XmlElement("FLand_No")]
            public string FLand_No { get; set; }

            [XmlElement("Farmer_No")]
            public string Farmer_No { get; set; }

            [XmlElement("County_Name")]
            public string County_Name { get; set; }

            [XmlElement("Town_Name")]
            public string Town_Name { get; set; }

            [XmlElement("Land_Section_ID")]
            public string Land_Section_ID { get; set; }

            [XmlElement("Land_Section_Name")]
            public string Land_Section_Name { get; set; }

            [XmlElement("Land_Name")]
            public string Land_Name { get; set; }

            [XmlElement("Culture_Area")]
            public decimal Culture_Area { get; set; }

            [XmlElement("FarmerLandRegions")]
            public FarmerLandRegions FarmerLandRegions { get; set; }
        }

        public class FarmerLandRegions
        {
            [XmlElement("FarmerLandRegion")]
            public List<FarmerLandRegion> FarmerLandRegionList { get; set; }
        }

        public class FarmerLandRegion
        {
            [XmlElement("LandRegionNo")]
            public string LandRegionNo { get; set; }

            [XmlElement("RegionName")]
            public string RegionName { get; set; }

            [XmlElement("RegionArea")]
            public decimal RegionArea { get; set; }
        }
        #endregion
        #region UploadTGAPSave
        public class UploadTGAPSave
        {
            [XmlElement("RESULT")]
            public string Result { get; set; }
            [XmlElement("ResumeRecord_No")]
            public string ResumeRecord_No { get; set; }
            [XmlElement("ERROR_MSG")]
            public string ErrorMsg { get; set; }

            [XmlElement("UPDROWS")]
            public UPDResumeRows Rows { get; set; }
        }
        public class UPDResumeRows
        {
            [XmlElement("UPDROWS")]
            public List<UPDResumeRow> ListRows { get; set; }
        }
        public class UPDResumeRow
        {
            //token
            [XmlElement("Token")]
            public string Token { get; set; }
            [Key]
            //履歷代碼流水號(PK)
            [XmlElement("Resume_No")]
            public int Resume_No { get; set; }
            //履歷名稱(對應H1-3 蜂場管理給該蜂場的自訂名稱）
            [XmlElement("Resume_Name")]
            public string Resume_Name { get; set; }
            //履歷狀態 0:尚未建置生產記錄；1:建置中
            [XmlElement("Record_State")]
            public int Record_State { get; set; }
            //生產批次追朔碼
            [XmlElement("Trace_Code")]
            public string Trace_Code { get; set; }
            //組織流水號
            [XmlElement("Class_SerNo")]
            public int Class_SerNo { get; set; }
            //農民代碼
            [XmlElement("Farmer_No")]
            public int Farmer_No { get; set; }
            //年份
            [XmlElement("Batch_Year")]
            public int Batch_Year { get; set; }
            //作物代碼
            [XmlElement("Crop_ID")]
            public string Crop_ID { get; set; }
            //品種代碼
            [XmlElement("Breed_No")]
            public int Breed_No { get; set; }
            //期作別
            [XmlElement("SubProductCode")]
            public string Sub_Product_Code { get; set; }
            //更新時間
            [XmlElement("VersionNo")]
            public string VersionNo { get; set; }
            //農地
            [XmlElement("Resume_Lands")]
            public Resume_Lands Resume_Lands { get; set; }

            //更新時間
            [XmlElement("HarvestSumQty")]
            public string HarvestSumQty { get; set; }
            ////蜂場流水號
            //[XmlElement("FLand_No")]
            //public int FLand_No { get; set; }
            ////現有蜂群數
            //[XmlElement("Use_Area")]
            //public int Use_Area { get; set; }

            public int TAFT_STATE { get; set; }
            public DateTime TAFT_DATE { get; set; }
        }


        #endregion

        #region 12.履歷紀錄下載
        public class ResumeRecord
        {
            [XmlElement("RESULT")]
            public string Result { get; set; }

            [XmlElement("ResumeRecords")]
            public ResumeRecords Rows { get; set; }

            [XmlElement("ERROR_MSG")]
            public string ErrorMsg { get; set; }

            public string TableName { get; set; }
            public string UpdataSql { get; set; }
            public List<string> KeyList { get; set; }
        }

        public class ResumeRecords
        {
            [XmlElement("ResumeRecord")]
            public List<ResumeRecordRow> ListRows { get; set; }
        }

        public class ResumeRecordRow
        {
            [XmlElement("Resume_No")]
            public string Resume_No { get; set; }
            [Key]
            [XmlElement("ResumeRecord_No")]
            public string ResumeRecord_No { get; set; }

            [XmlElement("OperationDate")]
            public string OperationDate { get; set; }

            [XmlElement("OperationID")]
            public string OperationID { get; set; }

            [XmlElement("HarvestAmount")]
            public string HarvestAmount { get; set; }

            [XmlElement("Description")]
            public string Description { get; set; }

            [XmlElement("Memo")]
            public string Memo { get; set; }

            [XmlElement("Ferts")]
            public Ferts Ferts { get; set; }

            [XmlElement("PestPathogens")]
            public PestPathogens PestPathogens { get; set; }

            [XmlElement("PestProducts")]
            public PestProducts PestProducts { get; set; }

            [XmlElement("OtherProducts")]
            public string OtherProducts { get; set; }

            [XmlElement("ImageUrl")]
            public string ImageUrl { get; set; }

            [XmlElement("IsTaftUpload")]
            public string IsTAFT { get; set; }

            [XmlElement("VersionNo")]
            public string VersionNo { get; set; }
            public int TAFT_STATE { get; set; }
            public DateTime TAFT_DATE { get; set; }
            public string CLASS_SERNO { get; set; }
        }

        public class Ferts
        {
            [XmlElement("Fert")]
            public List<Fert> FertList { get; set; }
        }

        public class Fert
        {
            [XmlElement("Brand_No")]
            public string Brand_No { get; set; }

            [XmlElement("Brand_Name")]
            public string Brand_Name { get; set; }

            [XmlElement("Dosage")]
            public string Dosage { get; set; }

            [XmlElement("Unit")]
            public string Unit { get; set; }

            [XmlElement("WaterAmount")]
            public string WaterAmount { get; set; }
        }

        public class PestPathogens
        {
            [XmlElement("PestPathogen")]
            public List<PestPathogen2> PestPathogenList { get; set; }
        }

        public class PestPathogen2
        {
            [XmlElement("Pathogen_No")]
            public string Pathogen_No { get; set; }
        }

        public class PestProducts
        {
            [XmlElement("PestProduct")]
            public List<PestProduct2> PestProductList { get; set; }
        }

        public class PestProduct2
        {
            [XmlElement("Pest_No")]
            public string Pest_No { get; set; }

            [XmlElement("Pest_Name")]
            public string Pest_Name { get; set; }

            [XmlElement("Dosage")]
            public string Dosage { get; set; }

            [XmlElement("Unit")]
            public string Unit { get; set; }

            [XmlElement("Dilution")]
            public string Dilution { get; set; }
        }
        #endregion

        #region 12.履歷紀錄下載
        [XmlRoot("PARAMS")]
        public class Params
        {
            public string Token { get; set; }
            public string Resume_No { get; set; }
            public string OperationDate { get; set; }
            public string OperationID { get; set; }

            public FertDs Ferts { get; set; }
            public PestPathogenDs PestPathogens { get; set; }
            public PestProductDs PestProducts { get; set; }

            public string Memo { get; set; }
            public string ImageUrl { get; set; }
            public string UpdateUser { get; set; }
            public int ResumeRecord_No { get; set; }
        }

        public class FertDs
        {
            [XmlElement("Fert")]
            public List<FertD> Items { get; set; }
        }

        public class FertD
        {
            public string Brand_No { get; set; }
            public int Dosage { get; set; }
            public string Unit { get; set; }
            public int WaterAmount { get; set; }
        }

        public class PestPathogenDs
        {
            [XmlElement("PestPathogen")]
            public List<PestPathogenD> Items { get; set; }
        }

        public class PestPathogenD
        {
            public string Pathogen_No { get; set; }
        }

        public class PestProductDs
        {
            [XmlElement("PestProduct")]
            public List<PestProductD> Items { get; set; }
        }

        public class PestProductD
        {
            public string Pest_No { get; set; }
            public int Dosage { get; set; }
            public string Unit { get; set; }
            public int Dilution { get; set; }
        }
        #endregion

    }
}