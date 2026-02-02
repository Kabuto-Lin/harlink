using System;
using System.Collections;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Data;
using System.Data.Common;
using System.Data.SqlClient;
using System.IO;
using System.Linq;
using System.Net;
using System.Reflection;
using System.Text.Unicode;
using System.Web;
using System.Xml.Linq;
using System.Xml.Serialization;
using HarLink.App_Libs;
using HarLink.Models;
using EaftWebService;
using ExCSS;
using FastReport;
using KSIKernel_Core.Database;
using static HarLink.Models.EaftModel;
using Microsoft.ReportingServices.ReportProcessing.ReportObjectModel;
using KSIKernel_Core;
using HarLink.Areas.aga.Models;

namespace HarLink.Services
{
    public class EaftProgram
    {

        #region 組織資料(TARI_TAFT_CLASS)
        public static Dictionary<string, string> GetClass(string token, string no, string ip)
        {
            Dictionary<string, string> resultMsg = new Dictionary<string, string>();
            //string resultMsg = "";
            ResumeRecordServicePortTypeClient service = new ResumeRecordServicePortTypeClient(EaftWebService.ResumeRecordServicePortTypeClient.EndpointConfiguration.ResumeRecordServiceHttpsSoap11Endpoint);
            //EaftWebService.ResumeRecordService service = new EaftWebService.ResumeRecordService();
            //ServicePointManager.ServerCertificateValidationCallback = delegate { return true; };
            //ServicePointManager.SecurityProtocol = SecurityProtocolType.Tls12;
            string xmlString = @"<?xml version=""1.0"" encoding=""UTF-8""?><ROOT><RESULT>1</RESULT><ROWS><ROW><Class_SerNo><![CDATA[980]]></Class_SerNo><Class_ID><![CDATA[100978]]></Class_ID><Class_Name><![CDATA[彰化縣大村鄉葡萄產銷班第22班]]></Class_Name><Land_County_Name><![CDATA[彰化縣]]></Land_County_Name><Land_Town_Name><![CDATA[大村鄉]]></Land_Town_Name><Class_Phone><![CDATA[04-8534626]]></Class_Phone><Class_FAX><![CDATA[04-7684432]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[922]]></Class_SerNo><Class_ID><![CDATA[130069]]></Class_ID><Class_Name><![CDATA[彰化縣大村鄉葡萄產銷班第6班]]></Class_Name><Land_County_Name><![CDATA[彰化縣]]></Land_County_Name><Land_Town_Name><![CDATA[大村鄉]]></Land_Town_Name><Class_Phone><![CDATA[04-8522078]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[6800]]></Class_SerNo><Class_ID><![CDATA[130096]]></Class_ID><Class_Name><![CDATA[臺東縣鹿野鄉茶葉產銷班第9班]]></Class_Name><Land_County_Name><![CDATA[臺東縣]]></Land_County_Name><Land_Town_Name><![CDATA[鹿野鄉]]></Land_Town_Name><Class_Phone><![CDATA[089-550151]]></Class_Phone><Class_FAX><![CDATA[089-550477]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[2452]]></Class_SerNo><Class_ID><![CDATA[130347]]></Class_ID><Class_Name><![CDATA[台中市和平區梨產銷班第24班]]></Class_Name><Land_County_Name><![CDATA[臺中市]]></Land_County_Name><Land_Town_Name><![CDATA[和平區]]></Land_Town_Name><Class_Phone><![CDATA[04-25981781]]></Class_Phone><Class_FAX><![CDATA[04-25980608]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[2098]]></Class_SerNo><Class_ID><![CDATA[130510]]></Class_ID><Class_Name><![CDATA[保證責任嘉義縣嘉利果菜生產合作社]]></Class_Name><Land_County_Name><![CDATA[嘉義縣]]></Land_County_Name><Land_Town_Name><![CDATA[民雄鄉]]></Land_Town_Name><Class_Phone><![CDATA[05-2722259]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[2215]]></Class_SerNo><Class_ID><![CDATA[130531]]></Class_ID><Class_Name><![CDATA[高雄市阿蓮區蔬菜產銷班第7班]]></Class_Name><Land_County_Name><![CDATA[高雄市]]></Land_County_Name><Land_Town_Name><![CDATA[阿蓮區]]></Land_Town_Name><Class_Phone><![CDATA[0921-339614]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[2757]]></Class_SerNo><Class_ID><![CDATA[131584]]></Class_ID><Class_Name><![CDATA[田中建新碾米工廠]]></Class_Name><Land_County_Name><![CDATA[彰化縣]]></Land_County_Name><Land_Town_Name><![CDATA[田尾鄉]]></Land_Town_Name><Class_Phone><![CDATA[04-8835318]]></Class_Phone><Class_FAX><![CDATA[04-8834802]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[7420]]></Class_SerNo><Class_ID><![CDATA[134579]]></Class_ID><Class_Name><![CDATA[玉美生技股份有限公司]]></Class_Name><Land_County_Name><![CDATA[臺中市]]></Land_County_Name><Land_Town_Name><![CDATA[南屯區]]></Land_Town_Name><Class_Phone><![CDATA[04-26937388]]></Class_Phone><Class_FAX><![CDATA[04-26937300]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[9984]]></Class_SerNo><Class_ID><![CDATA[134754]]></Class_ID><Class_Name><![CDATA[彰化縣埤頭鄉蔬菜產銷班第8班]]></Class_Name><Land_County_Name><![CDATA[彰化縣]]></Land_County_Name><Land_Town_Name><![CDATA[埤頭鄉]]></Land_Town_Name><Class_Phone><![CDATA[04-8926971]]></Class_Phone><Class_FAX><![CDATA[04-8925746]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[7537]]></Class_SerNo><Class_ID><![CDATA[135131]]></Class_ID><Class_Name><![CDATA[保證責任彰化縣北斗合作農場]]></Class_Name><Land_County_Name><![CDATA[彰化縣]]></Land_County_Name><Land_Town_Name><![CDATA[北斗鎮]]></Land_Town_Name><Class_Phone><![CDATA[04-8780116]]></Class_Phone><Class_FAX><![CDATA[04-8872345]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[7559]]></Class_SerNo><Class_ID><![CDATA[135321]]></Class_ID><Class_Name><![CDATA[余合能]]></Class_Name><Land_County_Name><![CDATA[新竹縣]]></Land_County_Name><Land_Town_Name><![CDATA[寶山鄉]]></Land_Town_Name><Class_Phone><![CDATA[03-5761553]]></Class_Phone><Class_FAX><![CDATA[03-5760228]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[7681]]></Class_SerNo><Class_ID><![CDATA[135720]]></Class_ID><Class_Name><![CDATA[蔡勝雄]]></Class_Name><Land_County_Name><![CDATA[彰化縣]]></Land_County_Name><Land_Town_Name><![CDATA[竹塘鄉]]></Land_Town_Name><Class_Phone><![CDATA[04-8970735]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[7821]]></Class_SerNo><Class_ID><![CDATA[136352]]></Class_ID><Class_Name><![CDATA[東大製茶廠]]></Class_Name><Land_County_Name><![CDATA[南投縣]]></Land_County_Name><Land_Town_Name><![CDATA[名間鄉]]></Land_Town_Name><Class_Phone><![CDATA[0910-592455]]></Class_Phone><Class_FAX><![CDATA[049-2582461]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[7846]]></Class_SerNo><Class_ID><![CDATA[136463]]></Class_ID><Class_Name><![CDATA[農友種苗股份有限公司]]></Class_Name><Land_County_Name><![CDATA[高雄市]]></Land_County_Name><Land_Town_Name><![CDATA[大樹區]]></Land_Town_Name><Class_Phone><![CDATA[07-6519668]]></Class_Phone><Class_FAX><![CDATA[07-6523836]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[7871]]></Class_SerNo><Class_ID><![CDATA[136755]]></Class_ID><Class_Name><![CDATA[廖偉順]]></Class_Name><Land_County_Name><![CDATA[雲林縣]]></Land_County_Name><Land_Town_Name><![CDATA[二崙鄉]]></Land_Town_Name><Class_Phone><![CDATA[0972-368028]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[7933]]></Class_SerNo><Class_ID><![CDATA[136856]]></Class_ID><Class_Name><![CDATA[簡育澄]]></Class_Name><Land_County_Name><![CDATA[南投縣]]></Land_County_Name><Land_Town_Name><![CDATA[草屯鎮]]></Land_Town_Name><Class_Phone><![CDATA[049-2350585]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[10568]]></Class_SerNo><Class_ID><![CDATA[137083]]></Class_ID><Class_Name><![CDATA[晁陽農產科技股份有限公司]]></Class_Name><Land_County_Name><![CDATA[雲林縣]]></Land_County_Name><Land_Town_Name><![CDATA[麥寮鄉]]></Land_Town_Name><Class_Phone><![CDATA[05-6938238]]></Class_Phone><Class_FAX><![CDATA[05-6938249]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[10727]]></Class_SerNo><Class_ID><![CDATA[137742]]></Class_ID><Class_Name><![CDATA[呂錦山]]></Class_Name><Land_County_Name><![CDATA[南投縣]]></Land_County_Name><Land_Town_Name><![CDATA[信義鄉]]></Land_Town_Name><Class_Phone><![CDATA[09-39108810]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[8078]]></Class_SerNo><Class_ID><![CDATA[137871]]></Class_ID><Class_Name><![CDATA[蕭秉畯]]></Class_Name><Land_County_Name><![CDATA[南投縣]]></Land_County_Name><Land_Town_Name><![CDATA[草屯鎮]]></Land_Town_Name><Class_Phone><![CDATA[049-2321914]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[8090]]></Class_SerNo><Class_ID><![CDATA[137984]]></Class_ID><Class_Name><![CDATA[鄭雅玲]]></Class_Name><Land_County_Name><![CDATA[花蓮縣]]></Land_County_Name><Land_Town_Name><![CDATA[鳳林鎮]]></Land_Town_Name><Class_Phone><![CDATA[05-6973065]]></Class_Phone><Class_FAX><![CDATA[05-6975451]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[10965]]></Class_SerNo><Class_ID><![CDATA[138267]]></Class_ID><Class_Name><![CDATA[楊文宏]]></Class_Name><Land_County_Name><![CDATA[臺中市]]></Land_County_Name><Land_Town_Name><![CDATA[大肚區]]></Land_Town_Name><Class_Phone><![CDATA[04-26937366]]></Class_Phone><Class_FAX><![CDATA[04-26937300]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[10999]]></Class_SerNo><Class_ID><![CDATA[138301]]></Class_ID><Class_Name><![CDATA[謝勝麒]]></Class_Name><Land_County_Name><![CDATA[嘉義縣]]></Land_County_Name><Land_Town_Name><![CDATA[義竹鄉]]></Land_Town_Name><Class_Phone><![CDATA[05-3413999]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[11389]]></Class_SerNo><Class_ID><![CDATA[138374]]></Class_ID><Class_Name><![CDATA[張有瑞]]></Class_Name><Land_County_Name><![CDATA[雲林縣]]></Land_County_Name><Land_Town_Name><![CDATA[二崙鄉]]></Land_Town_Name><Class_Phone><![CDATA[05-5991377]]></Class_Phone><Class_FAX><![CDATA[05-5980557]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[11441]]></Class_SerNo><Class_ID><![CDATA[138426]]></Class_ID><Class_Name><![CDATA[張庭瑋]]></Class_Name><Land_County_Name><![CDATA[雲林縣]]></Land_County_Name><Land_Town_Name><![CDATA[二崙鄉]]></Land_Town_Name><Class_Phone><![CDATA[05-5991377]]></Class_Phone><Class_FAX><![CDATA[05-5980557]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[11454]]></Class_SerNo><Class_ID><![CDATA[138439]]></Class_ID><Class_Name><![CDATA[楊富隆]]></Class_Name><Land_County_Name><![CDATA[臺南市]]></Land_County_Name><Land_Town_Name><![CDATA[大內區]]></Land_Town_Name><Class_Phone><![CDATA[0937-306017]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[11984]]></Class_SerNo><Class_ID><![CDATA[138969]]></Class_ID><Class_Name><![CDATA[雲林縣虎尾鎮雜糧產銷班第5班]]></Class_Name><Land_County_Name><![CDATA[雲林縣]]></Land_County_Name><Land_Town_Name><![CDATA[虎尾鎮]]></Land_Town_Name><Class_Phone><![CDATA[05-6336129]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[11991]]></Class_SerNo><Class_ID><![CDATA[138976]]></Class_ID><Class_Name><![CDATA[王藝蓉]]></Class_Name><Land_County_Name><![CDATA[桃園市]]></Land_County_Name><Land_Town_Name><![CDATA[大園區]]></Land_Town_Name><Class_Phone><![CDATA[03-3850404]]></Class_Phone><Class_FAX><![CDATA[03-3842929]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[12154]]></Class_SerNo><Class_ID><![CDATA[139140]]></Class_ID><Class_Name><![CDATA[張進南]]></Class_Name><Land_County_Name><![CDATA[南投縣]]></Land_County_Name><Land_Town_Name><![CDATA[信義鄉]]></Land_Town_Name><Class_Phone><![CDATA[0492-701063]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[12182]]></Class_SerNo><Class_ID><![CDATA[139168]]></Class_ID><Class_Name><![CDATA[李建智]]></Class_Name><Land_County_Name><![CDATA[嘉義縣]]></Land_County_Name><Land_Town_Name><![CDATA[義竹鄉]]></Land_Town_Name><Class_Phone><![CDATA[05-3420970]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[12365]]></Class_SerNo><Class_ID><![CDATA[139351]]></Class_ID><Class_Name><![CDATA[張政立]]></Class_Name><Land_County_Name><![CDATA[臺中市]]></Land_County_Name><Land_Town_Name><![CDATA[西屯區]]></Land_Town_Name><Class_Phone><![CDATA[0922-690127]]></Class_Phone><Class_FAX><![CDATA[0127-22690127]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[12378]]></Class_SerNo><Class_ID><![CDATA[139364]]></Class_ID><Class_Name><![CDATA[藍永田]]></Class_Name><Land_County_Name><![CDATA[屏東縣]]></Land_County_Name><Land_Town_Name><![CDATA[里港鄉]]></Land_Town_Name><Class_Phone><![CDATA[08-7758691]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[12402]]></Class_SerNo><Class_ID><![CDATA[139388]]></Class_ID><Class_Name><![CDATA[陳秋美]]></Class_Name><Land_County_Name><![CDATA[屏東縣]]></Land_County_Name><Land_Town_Name><![CDATA[屏東市]]></Land_Town_Name><Class_Phone><![CDATA[08-7324532]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[12480]]></Class_SerNo><Class_ID><![CDATA[139466]]></Class_ID><Class_Name><![CDATA[柯冠名]]></Class_Name><Land_County_Name><![CDATA[臺中市]]></Land_County_Name><Land_Town_Name><![CDATA[北區]]></Land_Town_Name><Class_Phone><![CDATA[04-26937388]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[12532]]></Class_SerNo><Class_ID><![CDATA[139518]]></Class_ID><Class_Name><![CDATA[屏東縣長治鄉果樹產銷班第18班]]></Class_Name><Land_County_Name><![CDATA[屏東縣]]></Land_County_Name><Land_Town_Name><![CDATA[內埔鄉]]></Land_Town_Name><Class_Phone><![CDATA[08-7790136]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[12598]]></Class_SerNo><Class_ID><![CDATA[139584]]></Class_ID><Class_Name><![CDATA[盧君爵]]></Class_Name><Land_County_Name><![CDATA[雲林縣]]></Land_County_Name><Land_Town_Name><![CDATA[斗南鎮]]></Land_Town_Name><Class_Phone><![CDATA[05-5970286]]></Class_Phone><Class_FAX><![CDATA[05-5970286]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[12764]]></Class_SerNo><Class_ID><![CDATA[139750]]></Class_ID><Class_Name><![CDATA[火車伯農產行]]></Class_Name><Land_County_Name><![CDATA[嘉義縣]]></Land_County_Name><Land_Town_Name><![CDATA[水上鄉]]></Land_Town_Name><Class_Phone><![CDATA[05-3714688]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[12856]]></Class_SerNo><Class_ID><![CDATA[139842]]></Class_ID><Class_Name><![CDATA[許銘仁]]></Class_Name><Land_County_Name><![CDATA[臺東縣]]></Land_County_Name><Land_Town_Name><![CDATA[臺東市]]></Land_Town_Name><Class_Phone><![CDATA[02-23085729]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[12879]]></Class_SerNo><Class_ID><![CDATA[139865]]></Class_ID><Class_Name><![CDATA[保證責任雲林縣重光合作農場]]></Class_Name><Land_County_Name><![CDATA[雲林縣]]></Land_County_Name><Land_Town_Name><![CDATA[斗六市]]></Land_Town_Name><Class_Phone><![CDATA[05-5261475]]></Class_Phone><Class_FAX><![CDATA[05-5265497]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[12923]]></Class_SerNo><Class_ID><![CDATA[139909]]></Class_ID><Class_Name><![CDATA[游信夫]]></Class_Name><Land_County_Name><![CDATA[南投縣]]></Land_County_Name><Land_Town_Name><![CDATA[魚池鄉]]></Land_Town_Name><Class_Phone><![CDATA[04-26937366]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[12939]]></Class_SerNo><Class_ID><![CDATA[139925]]></Class_ID><Class_Name><![CDATA[保證責任臺東縣銓益農業運銷合作社]]></Class_Name><Land_County_Name><![CDATA[臺東縣]]></Land_County_Name><Land_Town_Name><![CDATA[卑南鄉]]></Land_Town_Name><Class_Phone><![CDATA[089-570767]]></Class_Phone><Class_FAX><![CDATA[089-571767]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[12941]]></Class_SerNo><Class_ID><![CDATA[139927]]></Class_ID><Class_Name><![CDATA[石佳鑫]]></Class_Name><Land_County_Name><![CDATA[南投縣]]></Land_County_Name><Land_Town_Name><![CDATA[集集鎮]]></Land_Town_Name><Class_Phone><![CDATA[049-2762924]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[13077]]></Class_SerNo><Class_ID><![CDATA[140063]]></Class_ID><Class_Name><![CDATA[張銀虎]]></Class_Name><Land_County_Name><![CDATA[臺中市]]></Land_County_Name><Land_Town_Name><![CDATA[后里區]]></Land_Town_Name><Class_Phone><![CDATA[0919-678352]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[13337]]></Class_SerNo><Class_ID><![CDATA[140324]]></Class_ID><Class_Name><![CDATA[嘉義縣義竹鄉雜糧產銷班第22班]]></Class_Name><Land_County_Name><![CDATA[嘉義縣]]></Land_County_Name><Land_Town_Name><![CDATA[義竹鄉]]></Land_Town_Name><Class_Phone><![CDATA[05-3411422]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[13452]]></Class_SerNo><Class_ID><![CDATA[140439]]></Class_ID><Class_Name><![CDATA[歐穆濃]]></Class_Name><Land_County_Name><![CDATA[花蓮縣]]></Land_County_Name><Land_Town_Name><![CDATA[瑞穗鄉]]></Land_Town_Name><Class_Phone><![CDATA[0963-663799]]></Class_Phone><Class_FAX><![CDATA[03-8875679]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[13493]]></Class_SerNo><Class_ID><![CDATA[140480]]></Class_ID><Class_Name><![CDATA[周富健]]></Class_Name><Land_County_Name><![CDATA[嘉義縣]]></Land_County_Name><Land_Town_Name><![CDATA[大林鎮]]></Land_Town_Name><Class_Phone><![CDATA[05-2953706]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[13512]]></Class_SerNo><Class_ID><![CDATA[140499]]></Class_ID><Class_Name><![CDATA[臺東縣卑南鄉綠色隧道番荔枝產銷班]]></Class_Name><Land_County_Name><![CDATA[臺東縣]]></Land_County_Name><Land_Town_Name><![CDATA[卑南鄉]]></Land_Town_Name><Class_Phone><![CDATA[0913-772995]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[13643]]></Class_SerNo><Class_ID><![CDATA[140630]]></Class_ID><Class_Name><![CDATA[蔡文豪]]></Class_Name><Land_County_Name><![CDATA[嘉義縣]]></Land_County_Name><Land_Town_Name><![CDATA[東石鄉]]></Land_Town_Name><Class_Phone><![CDATA[05-3452913]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[13667]]></Class_SerNo><Class_ID><![CDATA[140654]]></Class_ID><Class_Name><![CDATA[廖振義]]></Class_Name><Land_County_Name><![CDATA[雲林縣]]></Land_County_Name><Land_Town_Name><![CDATA[二崙鄉]]></Land_Town_Name><Class_Phone><![CDATA[05-5875151]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[13738]]></Class_SerNo><Class_ID><![CDATA[140725]]></Class_ID><Class_Name><![CDATA[保證責任彰化縣員林上禾蔬果雜糧生產合作社]]></Class_Name><Land_County_Name><![CDATA[彰化縣]]></Land_County_Name><Land_Town_Name><![CDATA[員林市]]></Land_Town_Name><Class_Phone><![CDATA[04-8361127]]></Class_Phone><Class_FAX><![CDATA[04-8316867]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[13784]]></Class_SerNo><Class_ID><![CDATA[140771]]></Class_ID><Class_Name><![CDATA[張瀠之]]></Class_Name><Land_County_Name><![CDATA[南投縣]]></Land_County_Name><Land_Town_Name><![CDATA[信義鄉]]></Land_Town_Name><Class_Phone><![CDATA[0919-724063]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[13847]]></Class_SerNo><Class_ID><![CDATA[140834]]></Class_ID><Class_Name><![CDATA[屏東縣竹田鄉果樹產銷班第16班]]></Class_Name><Land_County_Name><![CDATA[屏東縣]]></Land_County_Name><Land_Town_Name><![CDATA[竹田鄉]]></Land_Town_Name><Class_Phone><![CDATA[08-7887218]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[13927]]></Class_SerNo><Class_ID><![CDATA[140914]]></Class_ID><Class_Name><![CDATA[李東川]]></Class_Name><Land_County_Name><![CDATA[雲林縣]]></Land_County_Name><Land_Town_Name><![CDATA[崙背鄉]]></Land_Town_Name><Class_Phone><![CDATA[05-5875656]]></Class_Phone><Class_FAX><![CDATA[05-5877676]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[14052]]></Class_SerNo><Class_ID><![CDATA[141041]]></Class_ID><Class_Name><![CDATA[胖果農產股份有限公司]]></Class_Name><Land_County_Name><![CDATA[嘉義縣]]></Land_County_Name><Land_Town_Name><![CDATA[太保市]]></Land_Town_Name><Class_Phone><![CDATA[05-3611618]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[14139]]></Class_SerNo><Class_ID><![CDATA[141128]]></Class_ID><Class_Name><![CDATA[臺南市玉井區果樹產銷班第60班]]></Class_Name><Land_County_Name><![CDATA[臺南市]]></Land_County_Name><Land_Town_Name><![CDATA[玉井區]]></Land_Town_Name><Class_Phone><![CDATA[0963-613777]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[14207]]></Class_SerNo><Class_ID><![CDATA[141196]]></Class_ID><Class_Name><![CDATA[李元正]]></Class_Name><Land_County_Name><![CDATA[苗栗縣]]></Land_County_Name><Land_Town_Name><![CDATA[西湖鄉]]></Land_Town_Name><Class_Phone><![CDATA[037-986816]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[14410]]></Class_SerNo><Class_ID><![CDATA[141399]]></Class_ID><Class_Name><![CDATA[張祐毓]]></Class_Name><Land_County_Name><![CDATA[臺南市]]></Land_County_Name><Land_Town_Name><![CDATA[歸仁區]]></Land_Town_Name><Class_Phone><![CDATA[06-2305675]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[14663]]></Class_SerNo><Class_ID><![CDATA[141652]]></Class_ID><Class_Name><![CDATA[黃德富]]></Class_Name><Land_County_Name><![CDATA[臺中市]]></Land_County_Name><Land_Town_Name><![CDATA[和平區]]></Land_Town_Name><Class_Phone><![CDATA[04-25911536]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[14740]]></Class_SerNo><Class_ID><![CDATA[141729]]></Class_ID><Class_Name><![CDATA[黃永吉]]></Class_Name><Land_County_Name><![CDATA[嘉義縣]]></Land_County_Name><Land_Town_Name><![CDATA[中埔鄉]]></Land_Town_Name><Class_Phone><![CDATA[05-2392292]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[14871]]></Class_SerNo><Class_ID><![CDATA[141860]]></Class_ID><Class_Name><![CDATA[賴雙全]]></Class_Name><Land_County_Name><![CDATA[花蓮縣]]></Land_County_Name><Land_Town_Name><![CDATA[瑞穗鄉]]></Land_Town_Name><Class_Phone><![CDATA[038-875577]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[15001]]></Class_SerNo><Class_ID><![CDATA[141990]]></Class_ID><Class_Name><![CDATA[李育銘]]></Class_Name><Land_County_Name><![CDATA[南投縣]]></Land_County_Name><Land_Town_Name><![CDATA[草屯鎮]]></Land_Town_Name><Class_Phone><![CDATA[049-2563428]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[15089]]></Class_SerNo><Class_ID><![CDATA[142077]]></Class_ID><Class_Name><![CDATA[賴俊宏]]></Class_Name><Land_County_Name><![CDATA[南投縣]]></Land_County_Name><Land_Town_Name><![CDATA[埔里鎮]]></Land_Town_Name><Class_Phone><![CDATA[049-2903827]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[15101]]></Class_SerNo><Class_ID><![CDATA[142089]]></Class_ID><Class_Name><![CDATA[嘉義縣太保市蔬菜產銷班第5班]]></Class_Name><Land_County_Name><![CDATA[嘉義縣]]></Land_County_Name><Land_Town_Name><![CDATA[太保市]]></Land_Town_Name><Class_Phone><![CDATA[05-3715785]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[15137]]></Class_SerNo><Class_ID><![CDATA[142125]]></Class_ID><Class_Name><![CDATA[吳清敦]]></Class_Name><Land_County_Name><![CDATA[高雄市]]></Land_County_Name><Land_Town_Name><![CDATA[大寮區]]></Land_Town_Name><Class_Phone><![CDATA[07-7013370]]></Class_Phone><Class_FAX><![CDATA[07-7013370]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[15138]]></Class_SerNo><Class_ID><![CDATA[142126]]></Class_ID><Class_Name><![CDATA[陳坤盛]]></Class_Name><Land_County_Name><![CDATA[南投縣]]></Land_County_Name><Land_Town_Name><![CDATA[名間鄉]]></Land_Town_Name><Class_Phone><![CDATA[049-2739600]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[15419]]></Class_SerNo><Class_ID><![CDATA[142407]]></Class_ID><Class_Name><![CDATA[謝朝義]]></Class_Name><Land_County_Name><![CDATA[臺中市]]></Land_County_Name><Land_Town_Name><![CDATA[北屯區]]></Land_Town_Name><Class_Phone><![CDATA[04-22394434]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[15538]]></Class_SerNo><Class_ID><![CDATA[142526]]></Class_ID><Class_Name><![CDATA[邱顯豪]]></Class_Name><Land_County_Name><![CDATA[桃園市]]></Land_County_Name><Land_Town_Name><![CDATA[八德區]]></Land_Town_Name><Class_Phone><![CDATA[0921-050414]]></Class_Phone><Class_FAX><![CDATA[03-3680591]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[15541]]></Class_SerNo><Class_ID><![CDATA[142529]]></Class_ID><Class_Name><![CDATA[邱益馨]]></Class_Name><Land_County_Name><![CDATA[桃園市]]></Land_County_Name><Land_Town_Name><![CDATA[八德區]]></Land_Town_Name><Class_Phone><![CDATA[03-3680591]]></Class_Phone><Class_FAX><![CDATA[03-3680591]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[15578]]></Class_SerNo><Class_ID><![CDATA[142566]]></Class_ID><Class_Name><![CDATA[綠竹園山薯農場]]></Class_Name><Land_County_Name><![CDATA[基隆市]]></Land_County_Name><Land_Town_Name><![CDATA[七堵區]]></Land_Town_Name><Class_Phone><![CDATA[02-24558518]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[15580]]></Class_SerNo><Class_ID><![CDATA[142568]]></Class_ID><Class_Name><![CDATA[温宏鎧]]></Class_Name><Land_County_Name><![CDATA[新竹縣]]></Land_County_Name><Land_Town_Name><![CDATA[峨眉鄉]]></Land_Town_Name><Class_Phone><![CDATA[035-809326]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[15620]]></Class_SerNo><Class_ID><![CDATA[142608]]></Class_ID><Class_Name><![CDATA[賴光政]]></Class_Name><Land_County_Name><![CDATA[苗栗縣]]></Land_County_Name><Land_Town_Name><![CDATA[西湖鄉]]></Land_Town_Name><Class_Phone><![CDATA[02-26012517]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[15647]]></Class_SerNo><Class_ID><![CDATA[142635]]></Class_ID><Class_Name><![CDATA[劉原宏]]></Class_Name><Land_County_Name><![CDATA[南投縣]]></Land_County_Name><Land_Town_Name><![CDATA[竹山鎮]]></Land_Town_Name><Class_Phone><![CDATA[0983-299560]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[15687]]></Class_SerNo><Class_ID><![CDATA[142675]]></Class_ID><Class_Name><![CDATA[聯冠興農場]]></Class_Name><Land_County_Name><![CDATA[屏東縣]]></Land_County_Name><Land_Town_Name><![CDATA[潮州鎮]]></Land_Town_Name><Class_Phone><![CDATA[09-32503405]]></Class_Phone><Class_FAX><![CDATA[04-22930657]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[15858]]></Class_SerNo><Class_ID><![CDATA[142846]]></Class_ID><Class_Name><![CDATA[邱振平]]></Class_Name><Land_County_Name><![CDATA[桃園市]]></Land_County_Name><Land_Town_Name><![CDATA[蘆竹區]]></Land_Town_Name><Class_Phone><![CDATA[03-3241888]]></Class_Phone><Class_FAX><![CDATA[03-3241888]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[16358]]></Class_SerNo><Class_ID><![CDATA[143346]]></Class_ID><Class_Name><![CDATA[陳天送]]></Class_Name><Land_County_Name><![CDATA[南投縣]]></Land_County_Name><Land_Town_Name><![CDATA[水里鄉]]></Land_Town_Name><Class_Phone><![CDATA[049-2774218]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[16367]]></Class_SerNo><Class_ID><![CDATA[143355]]></Class_ID><Class_Name><![CDATA[彰化縣埔心鄉果樹(芒果)產銷班第17班]]></Class_Name><Land_County_Name><![CDATA[彰化縣]]></Land_County_Name><Land_Town_Name><![CDATA[田尾鄉]]></Land_Town_Name><Class_Phone><![CDATA[048-242805]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[16513]]></Class_SerNo><Class_ID><![CDATA[143501]]></Class_ID><Class_Name><![CDATA[徐勳達]]></Class_Name><Land_County_Name><![CDATA[桃園市]]></Land_County_Name><Land_Town_Name><![CDATA[楊梅區]]></Land_Town_Name><Class_Phone><![CDATA[03-4723090]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[16630]]></Class_SerNo><Class_ID><![CDATA[143618]]></Class_ID><Class_Name><![CDATA[吳文卿]]></Class_Name><Land_County_Name><![CDATA[高雄市]]></Land_County_Name><Land_Town_Name><![CDATA[鳳山區]]></Land_Town_Name><Class_Phone><![CDATA[07-7450408]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[16736]]></Class_SerNo><Class_ID><![CDATA[143724]]></Class_ID><Class_Name><![CDATA[魏鵬讚]]></Class_Name><Land_County_Name><![CDATA[彰化縣]]></Land_County_Name><Land_Town_Name><![CDATA[永靖鄉]]></Land_Town_Name><Class_Phone><![CDATA[04-8222765]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[17023]]></Class_SerNo><Class_ID><![CDATA[144011]]></Class_ID><Class_Name><![CDATA[賴紀芬]]></Class_Name><Land_County_Name><![CDATA[臺東縣]]></Land_County_Name><Land_Town_Name><![CDATA[卑南鄉]]></Land_Town_Name><Class_Phone><![CDATA[089-571118]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[17350]]></Class_SerNo><Class_ID><![CDATA[144338]]></Class_ID><Class_Name><![CDATA[錢宥均]]></Class_Name><Land_County_Name><![CDATA[南投縣]]></Land_County_Name><Land_Town_Name><![CDATA[仁愛鄉]]></Land_Town_Name><Class_Phone><![CDATA[0919-279125]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[17575]]></Class_SerNo><Class_ID><![CDATA[144563]]></Class_ID><Class_Name><![CDATA[郭建宏]]></Class_Name><Land_County_Name><![CDATA[彰化縣]]></Land_County_Name><Land_Town_Name><![CDATA[彰化市]]></Land_Town_Name><Class_Phone><![CDATA[04-7709000]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[17634]]></Class_SerNo><Class_ID><![CDATA[144622]]></Class_ID><Class_Name><![CDATA[張博凱]]></Class_Name><Land_County_Name><![CDATA[臺南市]]></Land_County_Name><Land_Town_Name><![CDATA[東山區]]></Land_Town_Name><Class_Phone><![CDATA[06-6800158]]></Class_Phone><Class_FAX><![CDATA[06-6800154]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[17718]]></Class_SerNo><Class_ID><![CDATA[144706]]></Class_ID><Class_Name><![CDATA[信益企業有限公司]]></Class_Name><Land_County_Name><![CDATA[臺北市]]></Land_County_Name><Land_Town_Name><![CDATA[文山區]]></Land_Town_Name><Class_Phone><![CDATA[02-86613128]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[17732]]></Class_SerNo><Class_ID><![CDATA[144720]]></Class_ID><Class_Name><![CDATA[黃成毅]]></Class_Name><Land_County_Name><![CDATA[彰化縣]]></Land_County_Name><Land_Town_Name><![CDATA[大村鄉]]></Land_Town_Name><Class_Phone><![CDATA[04-8526542]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[17777]]></Class_SerNo><Class_ID><![CDATA[144765]]></Class_ID><Class_Name><![CDATA[林川吉]]></Class_Name><Land_County_Name><![CDATA[南投縣]]></Land_County_Name><Land_Town_Name><![CDATA[竹山鎮]]></Land_Town_Name><Class_Phone><![CDATA[0988-3535109]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[17853]]></Class_SerNo><Class_ID><![CDATA[144841]]></Class_ID><Class_Name><![CDATA[張耿銘]]></Class_Name><Land_County_Name><![CDATA[雲林縣]]></Land_County_Name><Land_Town_Name><![CDATA[斗六市]]></Land_Town_Name><Class_Phone><![CDATA[0921-535060]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[17875]]></Class_SerNo><Class_ID><![CDATA[144863]]></Class_ID><Class_Name><![CDATA[黃水道]]></Class_Name><Land_County_Name><![CDATA[雲林縣]]></Land_County_Name><Land_Town_Name><![CDATA[大埤鄉]]></Land_Town_Name><Class_Phone><![CDATA[05-5911058]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[17963]]></Class_SerNo><Class_ID><![CDATA[144951]]></Class_ID><Class_Name><![CDATA[張永祥]]></Class_Name><Land_County_Name><![CDATA[新竹市]]></Land_County_Name><Land_Town_Name><![CDATA[新竹市]]></Land_Town_Name><Class_Phone><![CDATA[03-5375222]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[17976]]></Class_SerNo><Class_ID><![CDATA[144964]]></Class_ID><Class_Name><![CDATA[嘉義縣民雄鄉蔬菜產銷班第18班]]></Class_Name><Land_County_Name><![CDATA[嘉義縣]]></Land_County_Name><Land_Town_Name><![CDATA[民雄鄉]]></Land_Town_Name><Class_Phone><![CDATA[05-2206272]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[18014]]></Class_SerNo><Class_ID><![CDATA[145002]]></Class_ID><Class_Name><![CDATA[茶半解農場]]></Class_Name><Land_County_Name><![CDATA[彰化縣]]></Land_County_Name><Land_Town_Name><![CDATA[福興鄉]]></Land_Town_Name><Class_Phone><![CDATA[04-7794110]]></Class_Phone><Class_FAX><![CDATA[04-7793472]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[18070]]></Class_SerNo><Class_ID><![CDATA[145058]]></Class_ID><Class_Name><![CDATA[新竹市蔬菜產銷班第6班]]></Class_Name><Land_County_Name><![CDATA[新竹市]]></Land_County_Name><Land_Town_Name><![CDATA[新竹市]]></Land_Town_Name><Class_Phone><![CDATA[03-5346610]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[18075]]></Class_SerNo><Class_ID><![CDATA[145063]]></Class_ID><Class_Name><![CDATA[桃園市八德區稻米產銷班第1班]]></Class_Name><Land_County_Name><![CDATA[桃園市]]></Land_County_Name><Land_Town_Name><![CDATA[八德區]]></Land_Town_Name><Class_Phone><![CDATA[03-3651030]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[18167]]></Class_SerNo><Class_ID><![CDATA[145155]]></Class_ID><Class_Name><![CDATA[莊崇興]]></Class_Name><Land_County_Name><![CDATA[雲林縣]]></Land_County_Name><Land_Town_Name><![CDATA[大埤鄉]]></Land_Town_Name><Class_Phone><![CDATA[05-5911226]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[18285]]></Class_SerNo><Class_ID><![CDATA[145273]]></Class_ID><Class_Name><![CDATA[林健祐]]></Class_Name><Land_County_Name><![CDATA[臺南市]]></Land_County_Name><Land_Town_Name><![CDATA[新化區]]></Land_Town_Name><Class_Phone><![CDATA[0922-820080]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[18292]]></Class_SerNo><Class_ID><![CDATA[145280]]></Class_ID><Class_Name><![CDATA[林昌男]]></Class_Name><Land_County_Name><![CDATA[臺南市]]></Land_County_Name><Land_Town_Name><![CDATA[南化區]]></Land_Town_Name><Class_Phone><![CDATA[07-6691026]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[18671]]></Class_SerNo><Class_ID><![CDATA[145659]]></Class_ID><Class_Name><![CDATA[松榮碾米廠]]></Class_Name><Land_County_Name><![CDATA[桃園市]]></Land_County_Name><Land_Town_Name><![CDATA[觀音區]]></Land_Town_Name><Class_Phone><![CDATA[03-4081136]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[19195]]></Class_SerNo><Class_ID><![CDATA[146183]]></Class_ID><Class_Name><![CDATA[李佳龍]]></Class_Name><Land_County_Name><![CDATA[臺中市]]></Land_County_Name><Land_Town_Name><![CDATA[東勢區]]></Land_Town_Name><Class_Phone><![CDATA[04-25880541]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[19272]]></Class_SerNo><Class_ID><![CDATA[146260]]></Class_ID><Class_Name><![CDATA[宜蘭縣冬山鄉果樹產銷班第3班]]></Class_Name><Land_County_Name><![CDATA[宜蘭縣]]></Land_County_Name><Land_Town_Name><![CDATA[冬山鄉]]></Land_Town_Name><Class_Phone><![CDATA[039-514605]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[19358]]></Class_SerNo><Class_ID><![CDATA[146346]]></Class_ID><Class_Name><![CDATA[張宗銘]]></Class_Name><Land_County_Name><![CDATA[屏東縣]]></Land_County_Name><Land_Town_Name><![CDATA[內埔鄉]]></Land_Town_Name><Class_Phone><![CDATA[08-7796240]]></Class_Phone><Class_FAX><![CDATA[08-7783240]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[19366]]></Class_SerNo><Class_ID><![CDATA[146354]]></Class_ID><Class_Name><![CDATA[康耀中]]></Class_Name><Land_County_Name><![CDATA[臺南市]]></Land_County_Name><Land_Town_Name><![CDATA[新市區]]></Land_Town_Name><Class_Phone><![CDATA[06-5012641]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[19748]]></Class_SerNo><Class_ID><![CDATA[146736]]></Class_ID><Class_Name><![CDATA[詹金花  曾火龍]]></Class_Name><Land_County_Name><![CDATA[雲林縣]]></Land_County_Name><Land_Town_Name><![CDATA[斗六市]]></Land_Town_Name><Class_Phone><![CDATA[05-5334153]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[19795]]></Class_SerNo><Class_ID><![CDATA[146783]]></Class_ID><Class_Name><![CDATA[蔡佩雯]]></Class_Name><Land_County_Name><![CDATA[高雄市]]></Land_County_Name><Land_Town_Name><![CDATA[鼓山區]]></Land_Town_Name><Class_Phone><![CDATA[07-5226226]]></Class_Phone><Class_FAX><![CDATA[07-5226226]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[20278]]></Class_SerNo><Class_ID><![CDATA[147266]]></Class_ID><Class_Name><![CDATA[廖才智]]></Class_Name><Land_County_Name><![CDATA[雲林縣]]></Land_County_Name><Land_Town_Name><![CDATA[斗六市]]></Land_Town_Name><Class_Phone><![CDATA[0937-350650]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[20426]]></Class_SerNo><Class_ID><![CDATA[147414]]></Class_ID><Class_Name><![CDATA[鄭嘉祥]]></Class_Name><Land_County_Name><![CDATA[臺南市]]></Land_County_Name><Land_Town_Name><![CDATA[新市區]]></Land_Town_Name><Class_Phone><![CDATA[06-5891032]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[20445]]></Class_SerNo><Class_ID><![CDATA[147433]]></Class_ID><Class_Name><![CDATA[黃韻文]]></Class_Name><Land_County_Name><![CDATA[高雄市]]></Land_County_Name><Land_Town_Name><![CDATA[阿蓮區]]></Land_Town_Name><Class_Phone><![CDATA[07-8066027]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[20526]]></Class_SerNo><Class_ID><![CDATA[147514]]></Class_ID><Class_Name><![CDATA[陳天民]]></Class_Name><Land_County_Name><![CDATA[嘉義縣]]></Land_County_Name><Land_Town_Name><![CDATA[六腳鄉]]></Land_Town_Name><Class_Phone><![CDATA[05-3780351]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[20821]]></Class_SerNo><Class_ID><![CDATA[147809]]></Class_ID><Class_Name><![CDATA[駱坤良]]></Class_Name><Land_County_Name><![CDATA[高雄市]]></Land_County_Name><Land_Town_Name><![CDATA[左營區]]></Land_Town_Name><Class_Phone><![CDATA[0955-567189]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[20941]]></Class_SerNo><Class_ID><![CDATA[147929]]></Class_ID><Class_Name><![CDATA[南投縣草屯鎮農會(供銷部)]]></Class_Name><Land_County_Name><![CDATA[南投縣]]></Land_County_Name><Land_Town_Name><![CDATA[草屯鎮]]></Land_Town_Name><Class_Phone><![CDATA[049-2333151]]></Class_Phone><Class_FAX><![CDATA[049-2320734]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[150073]]></Class_SerNo><Class_ID><![CDATA[150073]]></Class_ID><Class_Name><![CDATA[呂學整]]></Class_Name><Land_County_Name><![CDATA[新竹市]]></Land_County_Name><Land_Town_Name><![CDATA[新竹市]]></Land_Town_Name><Class_Phone><![CDATA[03-5313530]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[150154]]></Class_SerNo><Class_ID><![CDATA[150154]]></Class_ID><Class_Name><![CDATA[詹玉琴]]></Class_Name><Land_County_Name><![CDATA[苗栗縣]]></Land_County_Name><Land_Town_Name><![CDATA[泰安鄉]]></Land_Town_Name><Class_Phone><![CDATA[037-962021]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[150203]]></Class_SerNo><Class_ID><![CDATA[150203]]></Class_ID><Class_Name><![CDATA[黃土水]]></Class_Name><Land_County_Name><![CDATA[新北市]]></Land_County_Name><Land_Town_Name><![CDATA[深坑區]]></Land_Town_Name><Class_Phone><![CDATA[02-26626279]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[150386]]></Class_SerNo><Class_ID><![CDATA[150386]]></Class_ID><Class_Name><![CDATA[小麥場]]></Class_Name><Land_County_Name><![CDATA[臺中市]]></Land_County_Name><Land_Town_Name><![CDATA[大里區]]></Land_Town_Name><Class_Phone><![CDATA[04-24814368]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[150427]]></Class_SerNo><Class_ID><![CDATA[150427]]></Class_ID><Class_Name><![CDATA[林宇文]]></Class_Name><Land_County_Name><![CDATA[雲林縣]]></Land_County_Name><Land_Town_Name><![CDATA[斗六市]]></Land_Town_Name><Class_Phone><![CDATA[05-5376224]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[150490]]></Class_SerNo><Class_ID><![CDATA[150490]]></Class_ID><Class_Name><![CDATA[莊雅雯]]></Class_Name><Land_County_Name><![CDATA[臺南市]]></Land_County_Name><Land_Town_Name><![CDATA[後壁區]]></Land_Town_Name><Class_Phone><![CDATA[09-76990769]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[151307]]></Class_SerNo><Class_ID><![CDATA[151307]]></Class_ID><Class_Name><![CDATA[黃煥郎]]></Class_Name><Land_County_Name><![CDATA[臺中市]]></Land_County_Name><Land_Town_Name><![CDATA[東勢區]]></Land_Town_Name><Class_Phone><![CDATA[04-25853160]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[151558]]></Class_SerNo><Class_ID><![CDATA[151558]]></Class_ID><Class_Name><![CDATA[李寶彩]]></Class_Name><Land_County_Name><![CDATA[雲林縣]]></Land_County_Name><Land_Town_Name><![CDATA[莿桐鄉]]></Land_Town_Name><Class_Phone><![CDATA[05-5843249]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[151601]]></Class_SerNo><Class_ID><![CDATA[151601]]></Class_ID><Class_Name><![CDATA[莊柏豐]]></Class_Name><Land_County_Name><![CDATA[彰化縣]]></Land_County_Name><Land_Town_Name><![CDATA[二林鎮]]></Land_Town_Name><Class_Phone><![CDATA[0921-010589]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[151786]]></Class_SerNo><Class_ID><![CDATA[151786]]></Class_ID><Class_Name><![CDATA[謝秀芬]]></Class_Name><Land_County_Name><![CDATA[臺南市]]></Land_County_Name><Land_Town_Name><![CDATA[學甲區]]></Land_Town_Name><Class_Phone><![CDATA[04-7276051]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[151941]]></Class_SerNo><Class_ID><![CDATA[151941]]></Class_ID><Class_Name><![CDATA[蔬安鮮農場]]></Class_Name><Land_County_Name><![CDATA[臺中市]]></Land_County_Name><Land_Town_Name><![CDATA[南區]]></Land_Town_Name><Class_Phone><![CDATA[04-24631230]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW><ROW><Class_SerNo><![CDATA[153237]]></Class_SerNo><Class_ID><![CDATA[153237]]></Class_ID><Class_Name><![CDATA[彭菁瑋]]></Class_Name><Land_County_Name><![CDATA[新竹縣]]></Land_County_Name><Land_Town_Name><![CDATA[竹北市]]></Land_Town_Name><Class_Phone><![CDATA[03-5545805]]></Class_Phone><Class_FAX><![CDATA[]]></Class_FAX><IsOrganic><![CDATA[0]]></IsOrganic></ROW></ROWS></ROOT>";
            xmlString = service.GetClassAsync(token).Result.@return; 
            EaftModel.Class xmlResult = EaftFunction.Deserialize<EaftModel.Class>(xmlString);
            xmlResult.TableName = "TARI_TAFT_CLASS";
            //無條件全修改
            xmlResult.UpdataSql = "";
            //Key
            EaftModel.ClassRow getKeyClass = new EaftModel.ClassRow();
            PropertyInfo[] properties = getKeyClass.GetType().GetProperties();
            foreach (PropertyInfo property in properties)
            {
                var attribute = Attribute.GetCustomAttribute(property, typeof(KeyAttribute)) as KeyAttribute;
                if (attribute != null)
                    xmlResult.KeyList.Add(property.Name);
            }
            if (xmlResult.Result == "1")
            {
                if (xmlResult.Rows == null)
                {
                    resultMsg.Add("status", "error");
                    resultMsg.Add("message", "介接查無資料");
                    //resultMsg = "介接查無資料";
                    return resultMsg;
                }
                /*轉型使用(Class to DataTable)*/
                DataTable dataTable = EaftFunction.ToDataTable(xmlResult.Rows.ListRows);

                #region 檢查並寫入
                /*檢查只新增對應到的Class_ID*/
                DBController dBController = new DBController();
                Hashtable hashtable = new Hashtable();
                DataTable resultData = dataTable.Clone();
                foreach (DataRow dataRow in dataTable.Rows)
                {
                    string connectionString = dBController.ConnStr;
                    using (SqlConnection sqlConnection = new SqlConnection(connectionString))
                    {
                        sqlConnection.Open();
                        using (var sqlTransaction = sqlConnection.BeginTransaction(IsolationLevel.ReadCommitted))
                        {
                            try
                            {
                                string sql = @" SELECT COUNT(1) AS COUNT
                                    FROM agttaftclass
                                    WHERE 1=1
                                    AND tc_classserno  = @tc_classserno
                                    AND tc_classid  = @tc_classid; ";

                                hashtable.Clear();
                                int.TryParse(dataRow["Class_SerNo"].ToString(), out int tc_classserno);
                                hashtable.Add("@tc_classserno", new StructureSQLParameter(tc_classserno, SqlDbType.Int));
                                hashtable.Add("@tc_classid", new StructureSQLParameter(dataRow["Class_ID"].ToString(), SqlDbType.NVarChar));
                                DataTable dt = dBController.FillDataTable(sql, hashtable);

                                if (dt.Rows.Count > 0 && dt.Rows[0]["COUNT"].ToString() != "0")
                                {
                                    string upSql = @" 
                                        UPDATE [agttaftclass]
                                           SET [tc_classname] = @tc_classname
                                              ,[tc_classfax] = @tc_classfax
                                              ,[tc_classphone] = @tc_classphone
                                              ,[tc_landtownname] = @tc_landtownname
                                              ,[tc_landcountyname] = @tc_landcountyname
                                              ,[tc_isorganic] = @tc_isorganic
                                              ,[tc_taftstate] = @tc_taftstate
                                              ,[tc_taftdate] = @tc_taftdate
                                              ,[upd_no] = @upd_no
                                              ,[upd_date] = @upd_date
                                              ,[upd_ip] = @upd_ip
                                            ,[crt_no] = @crt_no
                                            ,[crt_date] = @crt_date
                                            ,[crt_ip] = @crt_ip
                                        WHERE 1=1
                                        AND tc_classserno  = @tc_classserno
                                        AND tc_classid  = @tc_classid;
                                            ";
                                    hashtable.Clear();
                                    hashtable.Add("@tc_classserno", new StructureSQLParameter(tc_classserno, SqlDbType.Int));
                                    hashtable.Add("@tc_classid", new StructureSQLParameter(dataRow["Class_ID"].ToString(), SqlDbType.NVarChar));

                                    hashtable.Add("@tc_classname", new StructureSQLParameter(dataRow["Class_Name"].ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@tc_classfax", new StructureSQLParameter(dataRow["Class_FAX"].ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@tc_classphone", new StructureSQLParameter(dataRow["Class_Phone"].ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@tc_landtownname", new StructureSQLParameter(dataRow["Land_Town_Name"].ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@tc_landcountyname", new StructureSQLParameter(dataRow["Land_County_Name"].ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@tc_isorganic", new StructureSQLParameter(dataRow["IsOrganic"].ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@tc_taftstate", new StructureSQLParameter("0", SqlDbType.NVarChar));
                                    hashtable.Add("@tc_taftdate", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                    hashtable.Add("@upd_no", new StructureSQLParameter(no, SqlDbType.NVarChar));
                                    hashtable.Add("@upd_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                    hashtable.Add("@upd_ip", new StructureSQLParameter(string.IsNullOrEmpty(ip) ? "" : ip.ToString()!, SqlDbType.NVarChar));
                                    hashtable.Add("@crt_no", new StructureSQLParameter(no, SqlDbType.NVarChar));
                                    hashtable.Add("@crt_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                    hashtable.Add("@crt_ip", new StructureSQLParameter(string.IsNullOrEmpty(ip) ? "" : ip.ToString()!, SqlDbType.NVarChar));
                                    int upResult = dBController.DbExecuteNonQuery(upSql, hashtable, sqlConnection, sqlTransaction);

                                    if (upResult > 0)
                                        sqlTransaction.Commit();
                                }
                                else
                                {
                                    string upSql = @" 
                                        INSERT INTO [agttaftclass]
                                                   ([tc_classserno]
                                                   ,[tc_classid]
                                                   ,[tc_classname]
                                                   ,[tc_classfax]
                                                   ,[tc_classphone]
                                                   ,[tc_landtownname]
                                                   ,[tc_landcountyname]
                                                   ,[tc_isorganic]
                                                   ,[tc_taftstate]
                                                   ,[tc_taftdate]
                                                    ,[crt_no]
                                                    ,[crt_date]
                                                    ,[crt_ip])
                                             VALUES
                                                   (@tc_classserno
                                                   ,@tc_classid
                                                   ,@tc_classname
                                                   ,@tc_classfax
                                                   ,@tc_classphone
                                                   ,@tc_landtownname
                                                   ,@tc_landcountyname
                                                   ,@tc_isorganic
                                                   ,@tc_taftstate
                                                   ,@tc_taftdate
                                               ,@crt_no
                                               ,@crt_date
                                               ,@crt_ip)
                                        ";
                                    hashtable.Clear();
                                    hashtable.Add("@tc_classserno", new StructureSQLParameter(tc_classserno, SqlDbType.Int));
                                    hashtable.Add("@tc_classid", new StructureSQLParameter(dataRow["Class_ID"].ToString(), SqlDbType.NVarChar));

                                    hashtable.Add("@tc_classname", new StructureSQLParameter(dataRow["Class_Name"].ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@tc_classfax", new StructureSQLParameter(dataRow["Class_FAX"].ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@tc_classphone", new StructureSQLParameter(dataRow["Class_Phone"].ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@tc_landtownname", new StructureSQLParameter(dataRow["Land_Town_Name"].ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@tc_landcountyname", new StructureSQLParameter(dataRow["Land_County_Name"].ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@tc_isorganic", new StructureSQLParameter(dataRow["IsOrganic"].ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@tc_taftstate", new StructureSQLParameter("0", SqlDbType.NVarChar));
                                    hashtable.Add("@tc_taftdate", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                    hashtable.Add("@crt_no", new StructureSQLParameter(no, SqlDbType.NVarChar));
                                    hashtable.Add("@crt_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                    hashtable.Add("@crt_ip", new StructureSQLParameter(string.IsNullOrEmpty(ip) ? "" : ip.ToString()!, SqlDbType.NVarChar));
                                    int upResult = dBController.DbExecuteNonQuery(upSql, hashtable, sqlConnection, sqlTransaction);

                                    if (upResult > 0)
                                        sqlTransaction.Commit();
                                }
                            }
                            catch (Exception ex)
                            {
                                sqlTransaction.Rollback();
                                resultMsg.Add("status", "error");
                                resultMsg.Add("message", ex.ToString());
                                return resultMsg;
                            }
                        }
                    }
                    resultData.ImportRow(dataRow);
                }
                #endregion

            }
            else /*xmlResult.Result == "0"*/
            {
                resultMsg.Add("status", "error");
                resultMsg.Add("message", "呼叫介接資料失敗，錯誤訊息：" + xmlResult.ErrorMsg);
                //resultMsg = "呼叫介接資料失敗，錯誤訊息：" + xmlResult.ErrorMsg;
            }

            return resultMsg;
        }
        #endregion

        #region 組織成員資料(TARI_TAFT_FARMER)
        public static Dictionary<string, string> GetFarmer(string token, int Class_SerNo, string no, string ip)
        {
            Dictionary<string, string> resultMsg = new Dictionary<string, string>();
            //string resultMsg = "";
            ResumeRecordServicePortTypeClient service = new ResumeRecordServicePortTypeClient(EaftWebService.ResumeRecordServicePortTypeClient.EndpointConfiguration.ResumeRecordServiceHttpsSoap11Endpoint);
            //EaftWebService.ResumeRecordService service = new EaftWebService.ResumeRecordService();
            //ServicePointManager.ServerCertificateValidationCallback = delegate { return true; };
            //ServicePointManager.SecurityProtocol = SecurityProtocolType.Tls12;
            string xmlString = "";
            xmlString += service.GetFarmerAsync(token, Class_SerNo).Result.@return;
            EaftModel.Farmer xmlResult = EaftFunction.Deserialize<EaftModel.Farmer>(xmlString);
            xmlResult.TableName = "TARI_TAFT_FARMER";
            //Key
            EaftModel.FarmerRow getKeyClass = new EaftModel.FarmerRow();
            PropertyInfo[] properties = getKeyClass.GetType().GetProperties();
            foreach (PropertyInfo property in properties)
            {
                var attribute = Attribute.GetCustomAttribute(property, typeof(KeyAttribute)) as KeyAttribute;
                if (attribute != null)
                    xmlResult.KeyList.Add(property.Name);
            }
            #region 介接固定(轉類型、新增資料庫)
            //判斷介接資料是否成功，成功則新增至資料庫
            if (xmlResult.Result == "1")
            {
                if (xmlResult.Rows == null)
                {
                    resultMsg.Add("status", "error");
                    //resultMsg = "介接查無資料";
                    return resultMsg;
                }

                DBController dBController = new DBController();
                Hashtable hashtable = new Hashtable();
                DataTable dataTable = EaftFunction.ToDataTable(xmlResult.Rows.ListRows);
                DataTable resultData = dataTable.Clone();

                string _sql = @" 
                    UPDATE [agttaftfarmer]
                    SET [tf_taftstate] = @tf_taftstate
                        ,[tf_taftdate] = @tf_taftdate
                        ,[upd_no] = @upd_no
                        ,[upd_date] = @upd_date
                        ,[upd_ip] = @upd_ip
                                            ,[crt_no] = @crt_no
                                            ,[crt_date] = @crt_date
                                            ,[crt_ip] = @crt_ip
                    WHERE 1=1
                    AND tf_classserno  = @tf_classserno;
                ";
                hashtable.Clear();
                hashtable.Add("@tf_classserno", new StructureSQLParameter(Class_SerNo, SqlDbType.Int));

                hashtable.Add("@tf_taftstate", new StructureSQLParameter("1", SqlDbType.NVarChar));
                hashtable.Add("@tf_taftdate", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                hashtable.Add("@upd_no", new StructureSQLParameter(no, SqlDbType.NVarChar));
                hashtable.Add("@upd_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                hashtable.Add("@upd_ip", new StructureSQLParameter(string.IsNullOrEmpty(ip) ? "" : ip.ToString()!, SqlDbType.NVarChar));
                hashtable.Add("@crt_no", new StructureSQLParameter(no, SqlDbType.NVarChar));
                hashtable.Add("@crt_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                hashtable.Add("@crt_ip", new StructureSQLParameter(string.IsNullOrEmpty(ip) ? "" : ip.ToString()!, SqlDbType.NVarChar));
                int _result = dBController.DbExecuteNonQuery(_sql, hashtable);

                foreach (DataRow dataRow in dataTable.Rows)
                {
                    string connectionString = dBController.ConnStr;
                    using (SqlConnection sqlConnection = new SqlConnection(connectionString))
                    {
                        sqlConnection.Open();
                        using (var sqlTransaction = sqlConnection.BeginTransaction(IsolationLevel.ReadCommitted))
                        {
                            try
                            {
                                string sql = @" SELECT COUNT(1) AS COUNT
                                    FROM agttaftfarmer
                                    WHERE 1=1
                                    AND tf_farmerno  = @tf_farmerno
                                    AND tf_classserno  = @tf_classserno; ";

                                hashtable.Clear();
                                int.TryParse(dataRow["Farmer_No"].ToString(), out int tf_farmerno);
                                hashtable.Add("@tf_farmerno", new StructureSQLParameter(tf_farmerno, SqlDbType.Int));
                                int.TryParse(dataRow["Class_SerNo"].ToString(), out int tf_classserno);
                                hashtable.Add("@tf_classserno", new StructureSQLParameter(tf_classserno, SqlDbType.Int));
                                DataTable dt = dBController.FillDataTable(sql, hashtable);

                                if (dt.Rows.Count > 0 && dt.Rows[0]["COUNT"].ToString() != "0")
                                {
                                    string upSql = @" 
                                        UPDATE [agttaftfarmer]
                                        SET [tf_farmername] = @tf_farmername
                                            ,[tf_farmerid] = @tf_farmerid
                                            ,[tf_farmertel] = @tf_farmertel
                                            ,[tf_farmeremail] = @tf_farmeremail
                                            ,[tf_taftstate] = @tf_taftstate
                                            ,[tf_taftdate] = @tf_taftdate
                                            ,[upd_no] = @upd_no
                                            ,[upd_date] = @upd_date
                                            ,[upd_ip] = @upd_ip
                                            ,[crt_no] = @crt_no
                                            ,[crt_date] = @crt_date
                                            ,[crt_ip] = @crt_ip
                                        WHERE 1=1
                                        AND tf_farmerno  = @tf_farmerno
                                        AND tf_classserno  = @tf_classserno;
                                            ";
                                    hashtable.Clear();
                                    hashtable.Add("@tf_farmerno", new StructureSQLParameter(tf_farmerno, SqlDbType.Int));
                                    hashtable.Add("@tf_classserno", new StructureSQLParameter(tf_classserno, SqlDbType.Int));

                                    hashtable.Add("@tf_farmername", new StructureSQLParameter(dataRow["Farmer_Name"].ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@tf_farmerid", new StructureSQLParameter(dataRow["Farmer_ID"].ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@tf_farmertel", new StructureSQLParameter(dataRow["Farmer_Tel"].ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@tf_farmeremail", new StructureSQLParameter(dataRow["Farmer_EMail"].ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@tf_taftstate", new StructureSQLParameter("0", SqlDbType.NVarChar));
                                    hashtable.Add("@tf_taftdate", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                    hashtable.Add("@upd_no", new StructureSQLParameter(no, SqlDbType.NVarChar));
                                    hashtable.Add("@upd_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                    hashtable.Add("@upd_ip", new StructureSQLParameter(string.IsNullOrEmpty(ip) ? "" : ip.ToString()!, SqlDbType.NVarChar));
                                    hashtable.Add("@crt_no", new StructureSQLParameter(no, SqlDbType.NVarChar));
                                    hashtable.Add("@crt_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                    hashtable.Add("@crt_ip", new StructureSQLParameter(string.IsNullOrEmpty(ip) ? "" : ip.ToString()!, SqlDbType.NVarChar));
                                    int upResult = dBController.DbExecuteNonQuery(upSql, hashtable, sqlConnection, sqlTransaction);

                                    if (upResult > 0)
                                        sqlTransaction.Commit();
                                }
                                else
                                {
                                    string upSql = @" 
                                        INSERT INTO [agttaftfarmer]
                                               ([tf_farmerno]
                                               ,[tf_farmername]
                                               ,[tf_farmerid]
                                               ,[tf_farmertel]
                                               ,[tf_farmeremail]
                                               ,[tf_classserno]
                                               ,[tf_taftstate]
                                               ,[tf_taftdate]
                                                    ,[crt_no]
                                                    ,[crt_date]
                                                    ,[crt_ip])
                                         VALUES
                                               (@tf_farmerno
                                               ,@tf_farmername
                                               ,@tf_farmerid
                                               ,@tf_farmertel
                                               ,@tf_farmeremail
                                               ,@tf_classserno
                                               ,@tf_taftstate
                                               ,@tf_taftdate
                                               ,@crt_no
                                               ,@crt_date
                                               ,@crt_ip)
                                        ";
                                    hashtable.Clear();
                                    hashtable.Add("@tf_farmerno", new StructureSQLParameter(tf_farmerno, SqlDbType.Int));
                                    hashtable.Add("@tf_classserno", new StructureSQLParameter(tf_classserno, SqlDbType.Int));

                                    hashtable.Add("@tf_farmername", new StructureSQLParameter(dataRow["Farmer_Name"].ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@tf_farmerid", new StructureSQLParameter(dataRow["Farmer_ID"].ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@tf_farmertel", new StructureSQLParameter(dataRow["Farmer_Tel"].ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@tf_farmeremail", new StructureSQLParameter(dataRow["Farmer_EMail"].ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@tf_taftstate", new StructureSQLParameter("0", SqlDbType.NVarChar));
                                    hashtable.Add("@tf_taftdate", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                    hashtable.Add("@crt_no", new StructureSQLParameter(no, SqlDbType.NVarChar));
                                    hashtable.Add("@crt_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                    hashtable.Add("@crt_ip", new StructureSQLParameter(string.IsNullOrEmpty(ip) ? "" : ip.ToString()!, SqlDbType.NVarChar));
                                    int upResult = dBController.DbExecuteNonQuery(upSql, hashtable, sqlConnection, sqlTransaction);

                                    if (upResult > 0)
                                        sqlTransaction.Commit();
                                }
                            }
                            catch (Exception ex)
                            {
                                sqlTransaction.Rollback();
                                resultMsg.Add("status", "error");
                                resultMsg.Add("message", ex.ToString());
                                return resultMsg;
                            }
                        }
                    }
                    resultData.ImportRow(dataRow);
                }
            }
            else /*xmlResult.Result == "0"*/
            {
                resultMsg.Add("status", "error");
                //resultMsg = "呼叫介接資料失敗，錯誤訊息：" + xmlResult.ErrorMsg;
            }
            #endregion
            return resultMsg;
        }
        #endregion

        #region 農地資料(TARI_TAFT_FARMPLACE)
        public static Dictionary<string, string> GetFarmPlace(int Farmer_No, int Class_No, string no, string ip)
        {
            Dictionary<string, string> resultMsg = new Dictionary<string, string>();
            //string resultMsg = "";
            ResumeRecordServicePortTypeClient service = new ResumeRecordServicePortTypeClient(EaftWebService.ResumeRecordServicePortTypeClient.EndpointConfiguration.ResumeRecordServiceHttpsSoap11Endpoint);
            //EaftWebService.ResumeRecordService service = new EaftWebService.ResumeRecordService();
            //ServicePointManager.ServerCertificateValidationCallback = delegate { return true; };
            //ServicePointManager.SecurityProtocol = SecurityProtocolType.Tls12;
            string xmlString = "";
            xmlString = service.GetFarmerLandAsync(Farmer_No).Result.@return;
            EaftModel.Farmerland xmlResult = EaftFunction.Deserialize<EaftModel.Farmerland>(xmlString);
            xmlResult.TableName = "TARI_TAFT_FARMPLACE";
            //刪除此次更新同Farmer_No的資料
            xmlResult.UpdataSql = " and Farmer_No = '" + Farmer_No + "'";
            //Key
            EaftModel.FarmerlandRow getKeyClass = new EaftModel.FarmerlandRow();
            PropertyInfo[] properties = getKeyClass.GetType().GetProperties();
            foreach (PropertyInfo property in properties)
            {
                var attribute = Attribute.GetCustomAttribute(property, typeof(KeyAttribute)) as KeyAttribute;
                if (attribute != null)
                    xmlResult.KeyList.Add(property.Name);
            }
            #region 介接固定(轉類型、新增資料庫)
            //判斷介接資料是否成功，成功則新增至資料庫
            if (xmlResult.Result == "1")
            {
                if (xmlResult.Rows == null)
                {
                    resultMsg.Add("status", "error");
                    //resultMsg = "介接查無資料";
                    return resultMsg;
                }

                DBController dBController = new DBController();
                Hashtable hashtable = new Hashtable();

                string _sql = @" 
                    UPDATE [agttaftfarmlandm]
                    SET [tflm_taftstate] = @tflm_taftstate
                        ,[tflm_taftdate] = @tflm_taftdate
                        ,[upd_no] = @upd_no
                        ,[upd_date] = @upd_date
                        ,[upd_ip] = @upd_ip
                                            ,[crt_no] = @crt_no
                                            ,[crt_date] = @crt_date
                                            ,[crt_ip] = @crt_ip
                    WHERE 1=1
                    AND tflm_farmerno  = @tflm_farmerno;
                ";
                hashtable.Clear();
                hashtable.Add("@tflm_farmerno", new StructureSQLParameter(Farmer_No, SqlDbType.Int));

                hashtable.Add("@tflm_taftstate", new StructureSQLParameter("1", SqlDbType.NVarChar));
                hashtable.Add("@tflm_taftdate", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                hashtable.Add("@upd_no", new StructureSQLParameter(no, SqlDbType.NVarChar));
                hashtable.Add("@upd_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                hashtable.Add("@upd_ip", new StructureSQLParameter(string.IsNullOrEmpty(ip) ? "" : ip.ToString()!, SqlDbType.NVarChar));
                hashtable.Add("@crt_no", new StructureSQLParameter(no, SqlDbType.NVarChar));
                hashtable.Add("@crt_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                hashtable.Add("@crt_ip", new StructureSQLParameter(string.IsNullOrEmpty(ip) ? "" : ip.ToString()!, SqlDbType.NVarChar));
                int _result = dBController.DbExecuteNonQuery(_sql, hashtable);

                foreach (var ListRow in xmlResult.Rows.ListRows)
                {
                    string connectionString = dBController.ConnStr;
                    using (SqlConnection sqlConnection = new SqlConnection(connectionString))
                    {
                        sqlConnection.Open();
                        using (var sqlTransaction = sqlConnection.BeginTransaction(IsolationLevel.ReadCommitted))
                        {
                            try
                            {
                                string sql = @" SELECT COUNT(1) AS COUNT
                                    FROM agttaftfarmlandm
                                    WHERE 1=1
                                    AND tflm_landno  = @tflm_landno
                                    AND tflm_farmerno  = @tflm_farmerno; ";

                                hashtable.Clear();
                                int.TryParse(ListRow.FLand_No.ToString(), out int tflm_landno);
                                hashtable.Add("@tflm_landno", new StructureSQLParameter(tflm_landno, SqlDbType.Int));
                                int.TryParse(ListRow.Farmer_No.ToString(), out int tflm_farmerno);
                                hashtable.Add("@tflm_farmerno", new StructureSQLParameter(tflm_farmerno, SqlDbType.Int));
                                DataTable dt = dBController.FillDataTable(sql, hashtable);

                                if (dt.Rows.Count > 0 && dt.Rows[0]["COUNT"].ToString() != "0")
                                {
                                    string upSql = @" 
                                        UPDATE [agttaftfarmlandm]
                                        SET [tflm_countyname] = @tflm_countyname
                                            ,[tflm_townname] = @tflm_townname
                                            ,[tflm_landsectionid] = @tflm_landsectionid
                                            ,[tflm_landsectionname] = @tflm_landsectionname
                                            ,[tflm_landname] = @tflm_landname
                                            ,[tflm_culturearea] = @tflm_culturearea
                                            ,[tflm_classserno] = @tflm_classserno
                                            ,[tflm_taftstate] = @tflm_taftstate
                                            ,[tflm_taftdate] = @tflm_taftdate
                                            ,[upd_no] = @upd_no
                                            ,[upd_date] = @upd_date
                                            ,[upd_ip] = @upd_ip
                                            ,[crt_no] = @crt_no
                                            ,[crt_date] = @crt_date
                                            ,[crt_ip] = @crt_ip
                                        WHERE 1=1
                                        AND tflm_landno  = @tflm_landno
                                        AND tflm_farmerno  = @tflm_farmerno;
                                    ";
                                    hashtable.Clear();
                                    hashtable.Add("@tflm_landno", new StructureSQLParameter(tflm_landno, SqlDbType.Int));
                                    hashtable.Add("@tflm_farmerno", new StructureSQLParameter(tflm_farmerno, SqlDbType.Int));

                                    hashtable.Add("@tflm_countyname", new StructureSQLParameter(ListRow.County_Name.ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@tflm_townname", new StructureSQLParameter(ListRow.Town_Name.ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@tflm_landsectionid", new StructureSQLParameter(ListRow.Land_Section_ID.ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@tflm_landsectionname", new StructureSQLParameter(ListRow.Land_Section_Name.ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@tflm_landname", new StructureSQLParameter(ListRow.Land_Name.ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@tflm_culturearea", new StructureSQLParameter(ListRow.Culture_Area.ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@tflm_classserno", new StructureSQLParameter(Class_No, SqlDbType.Int));
                                    hashtable.Add("@tflm_taftstate", new StructureSQLParameter("0", SqlDbType.NVarChar));
                                    hashtable.Add("@tflm_taftdate", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                    hashtable.Add("@upd_no", new StructureSQLParameter(no, SqlDbType.NVarChar));
                                    hashtable.Add("@upd_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                    hashtable.Add("@upd_ip", new StructureSQLParameter(string.IsNullOrEmpty(ip) ? "" : ip.ToString()!, SqlDbType.NVarChar));
                                    hashtable.Add("@crt_no", new StructureSQLParameter(no, SqlDbType.NVarChar));
                                    hashtable.Add("@crt_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                    hashtable.Add("@crt_ip", new StructureSQLParameter(string.IsNullOrEmpty(ip) ? "" : ip.ToString()!, SqlDbType.NVarChar));

                                    if (ListRow.FarmerLandRegions != null)
                                    {
                                        upSql += @"DELETE FROM [agttaftfarmlandd] WHERE 1=1  AND tfld_flandno  = @tfld_flandno;";
                                        hashtable.Add($"@tfld_flandno", new StructureSQLParameter(tflm_landno, SqlDbType.Int));
                                        int index = 0;
                                        foreach (var FarmerLandRegion in ListRow.FarmerLandRegions.FarmerLandRegionList)
                                        {
                                            upSql += @" 
                                        INSERT INTO [agttaftfarmlandd]
                                                   ([tfld_landregionno]
                                                   ,[tfld_regionname]
                                                   ,[tfld_regionarea]
                                                   ,[tfld_taftstate]
                                                   ,[tfld_taftdate]
                                                   ,[tfld_flandno]
                                                    ,[crt_no]
                                                    ,[crt_date]
                                                    ,[crt_ip])
                                             VALUES
                                        ";
                                            upSql += $"(@tfld_landregionno{index} ";
                                            upSql += $",@tfld_regionname{index} ";
                                            upSql += $",@tfld_regionarea{index} ";
                                            upSql += $",@tfld_taftstate{index} ";
                                            upSql += $",@tfld_taftdate{index} ";
                                            upSql += $",@tfld_flandno{index} ";
                                            upSql += $",@crt_no{index} ";
                                            upSql += $",@crt_date{index} ";
                                            upSql += $",@crt_ip{index}); ";
                                            int.TryParse(FarmerLandRegion.LandRegionNo.ToString(), out int tfld_landregionno);
                                            hashtable.Add($"@tfld_landregionno{index}", new StructureSQLParameter(tfld_landregionno, SqlDbType.Int));
                                            hashtable.Add($"@tfld_regionname{index}", new StructureSQLParameter(FarmerLandRegion.RegionName.ToString(), SqlDbType.NVarChar));
                                            hashtable.Add($"@tfld_regionarea{index}", new StructureSQLParameter(FarmerLandRegion.RegionArea.ToString(), SqlDbType.NVarChar));
                                            hashtable.Add($"@tfld_taftstate{index}", new StructureSQLParameter("0", SqlDbType.NVarChar));
                                            hashtable.Add($"@tfld_taftdate{index}", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                            hashtable.Add($"@tfld_flandno{index}", new StructureSQLParameter(tflm_landno, SqlDbType.Int));
                                            hashtable.Add($"@crt_no{index}", new StructureSQLParameter(no, SqlDbType.NVarChar));
                                            hashtable.Add($"@crt_date{index}", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                            hashtable.Add($"@crt_ip{index}", new StructureSQLParameter(string.IsNullOrEmpty(ip) ? "" : ip.ToString()!, SqlDbType.NVarChar));
                                            index++;
                                        }
                                    }

                                    int upResult = dBController.DbExecuteNonQuery(upSql, hashtable, sqlConnection, sqlTransaction);

                                    if (upResult > 0)
                                        sqlTransaction.Commit();
                                }
                                else
                                {
                                    string upSql = @" 
                                        INSERT INTO [agttaftfarmlandm]
                                               ([tflm_landno]
                                               ,[tflm_farmerno]
                                               ,[tflm_countyname]
                                               ,[tflm_townname]
                                               ,[tflm_landsectionid]
                                               ,[tflm_landsectionname]
                                               ,[tflm_landname]
                                               ,[tflm_culturearea]
                                               ,[tflm_classserno]
                                               ,[tflm_taftstate]
                                               ,[tflm_taftdate]
                                                    ,[crt_no]
                                                    ,[crt_date]
                                                    ,[crt_ip])
                                         VALUES
                                               (@tflm_landno
                                               ,@tflm_farmerno
                                               ,@tflm_countyname
                                               ,@tflm_townname
                                               ,@tflm_landsectionid
                                               ,@tflm_landsectionname
                                               ,@tflm_landname
                                               ,@tflm_culturearea
                                               ,@tflm_classserno
                                               ,@tflm_taftstate
                                               ,@tflm_taftdate
                                               ,@crt_no
                                               ,@crt_date
                                               ,@crt_ip)
                                        ";
                                    hashtable.Clear();
                                    hashtable.Add("@tflm_landno", new StructureSQLParameter(tflm_landno, SqlDbType.Int));
                                    hashtable.Add("@tflm_farmerno", new StructureSQLParameter(tflm_farmerno, SqlDbType.Int));

                                    hashtable.Add("@tflm_countyname", new StructureSQLParameter(ListRow.County_Name.ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@tflm_townname", new StructureSQLParameter(ListRow.Town_Name.ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@tflm_landsectionid", new StructureSQLParameter(ListRow.Land_Section_ID.ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@tflm_landsectionname", new StructureSQLParameter(ListRow.Land_Section_Name.ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@tflm_landname", new StructureSQLParameter(ListRow.Land_Name.ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@tflm_culturearea", new StructureSQLParameter(ListRow.Culture_Area.ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@tflm_classserno", new StructureSQLParameter(Class_No, SqlDbType.Int));
                                    hashtable.Add("@tflm_taftstate", new StructureSQLParameter("0", SqlDbType.NVarChar));
                                    hashtable.Add("@tflm_taftdate", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                    hashtable.Add("@crt_no", new StructureSQLParameter(no, SqlDbType.NVarChar));
                                    hashtable.Add("@crt_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                    hashtable.Add("@crt_ip", new StructureSQLParameter(string.IsNullOrEmpty(ip) ? "" : ip.ToString()!, SqlDbType.NVarChar));

                                    if (ListRow.FarmerLandRegions != null)
                                    {
                                        upSql += @"DELETE FROM [agttaftfarmlandd] WHERE 1=1  AND tfld_flandno  = @tfld_flandno;";
                                        hashtable.Add($"@tfld_flandno", new StructureSQLParameter(tflm_landno, SqlDbType.Int));
                                        int index = 0;
                                        foreach (var FarmerLandRegion in ListRow.FarmerLandRegions.FarmerLandRegionList)
                                        {
                                            upSql += @" 
                                        INSERT INTO [agttaftfarmlandd]
                                                   ([tfld_landregionno]
                                                   ,[tfld_regionname]
                                                   ,[tfld_regionarea]
                                                   ,[tfld_taftstate]
                                                   ,[tfld_taftdate]
                                                   ,[tfld_flandno]
                                                    ,[crt_no]
                                                    ,[crt_date]
                                                    ,[crt_ip])
                                             VALUES
                                        ";
                                            upSql += $"(@tfld_landregionno{index} ";
                                            upSql += $",@tfld_regionname{index} ";
                                            upSql += $",@tfld_regionarea{index} ";
                                            upSql += $",@tfld_taftstate{index} ";
                                            upSql += $",@tfld_taftdate{index} ";
                                            upSql += $",@tfld_flandno{index} ";
                                            upSql += $",@crt_no{index} ";
                                            upSql += $",@crt_date{index} ";
                                            upSql += $",@crt_ip{index}); ";
                                            int.TryParse(FarmerLandRegion.LandRegionNo.ToString(), out int tfld_landregionno);
                                            hashtable.Add($"@tfld_landregionno{index}", new StructureSQLParameter(tfld_landregionno, SqlDbType.Int));
                                            hashtable.Add($"@tfld_regionname{index}", new StructureSQLParameter(FarmerLandRegion.RegionName.ToString(), SqlDbType.NVarChar));
                                            hashtable.Add($"@tfld_regionarea{index}", new StructureSQLParameter(FarmerLandRegion.RegionArea.ToString(), SqlDbType.NVarChar));
                                            hashtable.Add($"@tfld_taftstate{index}", new StructureSQLParameter("0", SqlDbType.NVarChar));
                                            hashtable.Add($"@tfld_taftdate{index}", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                            hashtable.Add($"@tfld_flandno{index}", new StructureSQLParameter(tflm_landno, SqlDbType.Int));
                                            hashtable.Add($"@crt_no{index}", new StructureSQLParameter(no, SqlDbType.NVarChar));
                                            hashtable.Add($"@crt_date{index}", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                            hashtable.Add($"@crt_ip{index}", new StructureSQLParameter(string.IsNullOrEmpty(ip) ? "" : ip.ToString()!, SqlDbType.NVarChar));
                                            index++;
                                        }
                                    }

                                    int upResult = dBController.DbExecuteNonQuery(upSql, hashtable, sqlConnection, sqlTransaction);

                                    if (upResult > 0)
                                        sqlTransaction.Commit();
                                }
                            }
                            catch (Exception ex)
                            {
                                sqlTransaction.Rollback();
                                resultMsg.Add("status", "error");
                                resultMsg.Add("message", ex.ToString());
                                return resultMsg;
                            }
                        }
                    }
                }
            }
            else /*xmlResult.Result == "0"*/
            {
                resultMsg.Add("status", "error");
                //resultMsg = "error呼叫介接資料失敗，錯誤訊息：" + xmlResult.ErrorMsg;
            }
            #endregion
            return resultMsg;
        }
        #endregion

        #region 作物資料(TARI_TAFT_CROP)
        public static Dictionary<string, string> GetCrop(int Class_SerNo, string no, string ip)
        {
            Dictionary<string, string> resultMsg = new Dictionary<string, string>();
            //string resultMsg = "";
            ResumeRecordServicePortTypeClient service = new ResumeRecordServicePortTypeClient(EaftWebService.ResumeRecordServicePortTypeClient.EndpointConfiguration.ResumeRecordServiceHttpsSoap11Endpoint);
            //EaftWebService.ResumeRecordService service = new EaftWebService.ResumeRecordService();
            //ServicePointManager.ServerCertificateValidationCallback = delegate { return true; };
            //ServicePointManager.SecurityProtocol = SecurityProtocolType.Tls12;
            string xmlString = ""; 
            xmlString = service.GetCropAsync(Class_SerNo).Result.@return;
            //string xmlString = service.GetSubProductAsync().Result.@return;
            EaftModel.Crop xmlResult = EaftFunction.Deserialize<EaftModel.Crop>(xmlString);
            xmlResult.TableName = "TARI_TAFT_CROP";
            //刪除此次更新同Class_SerNo的資料(目前只有蜂蜜的作物代碼,可將資料全刪除)
            xmlResult.UpdataSql = " and Class_SerNo = '" + Class_SerNo + "' ";
            //Key
            EaftModel.CropRow getKeyClass = new EaftModel.CropRow();
            PropertyInfo[] properties = getKeyClass.GetType().GetProperties();
            foreach (PropertyInfo property in properties)
            {
                var attribute = Attribute.GetCustomAttribute(property, typeof(KeyAttribute)) as KeyAttribute;
                if (attribute != null)
                {
                    xmlResult.KeyList.Add(property.Name);
                }

            }
            if (xmlResult.KeyList.Count == 0)
            {
                xmlResult.KeyList.Add("Class_SerNo");
            }
            #region 介接固定(轉類型、新增資料庫)
            //判斷介接資料是否成功，成功則新增至資料庫
            if (xmlResult.Result == "1")
            {
                if (xmlResult.Rows == null)
                {
                    resultMsg.Add("status", "error");
                    //resultMsg = "介接查無資料";
                    return resultMsg;
                }
                DBController dBController = new DBController();
                Hashtable hashtable = new Hashtable();
                DataTable dataTable = EaftFunction.ToDataTable(xmlResult.Rows.ListRows);
                DataTable resultData = dataTable.Clone();

                string _sql = @" 
                    UPDATE [agttaftcrop]
                    SET [tcr_taftstate] = @tcr_taftstate
                        ,[tcr_taftdate] = @tcr_taftdate
                        ,[upd_no] = @upd_no
                        ,[upd_date] = @upd_date
                        ,[upd_ip] = @upd_ip
                                            ,[crt_no] = @crt_no
                                            ,[crt_date] = @crt_date
                                            ,[crt_ip] = @crt_ip
                    WHERE 1=1
                    AND tcr_classserno  = @tcr_classserno;
                ";
                hashtable.Clear();
                hashtable.Add("@tcr_classserno", new StructureSQLParameter(Class_SerNo, SqlDbType.Int));

                hashtable.Add("@tcr_taftstate", new StructureSQLParameter("1", SqlDbType.NVarChar));
                hashtable.Add("@tcr_taftdate", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                hashtable.Add("@upd_no", new StructureSQLParameter(no, SqlDbType.NVarChar));
                hashtable.Add("@upd_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                hashtable.Add("@upd_ip", new StructureSQLParameter(string.IsNullOrEmpty(ip) ? "" : ip.ToString()!, SqlDbType.NVarChar));
                hashtable.Add("@crt_no", new StructureSQLParameter(no, SqlDbType.NVarChar));
                hashtable.Add("@crt_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                hashtable.Add("@crt_ip", new StructureSQLParameter(string.IsNullOrEmpty(ip) ? "" : ip.ToString()!, SqlDbType.NVarChar));
                int _result = dBController.DbExecuteNonQuery(_sql, hashtable);

                foreach (DataRow dataRow in dataTable.Rows)
                {
                    string connectionString = dBController.ConnStr;
                    using (SqlConnection sqlConnection = new SqlConnection(connectionString))
                    {
                        sqlConnection.Open();
                        using (var sqlTransaction = sqlConnection.BeginTransaction(IsolationLevel.ReadCommitted))
                        {
                            try
                            {
                                string sql = @" SELECT COUNT(1) AS COUNT
                                    FROM agttaftcrop
                                    WHERE 1=1
                                    AND tcr_cropid  = @tcr_cropid
                                    AND tcr_classserno  = @tcr_classserno;";

                                hashtable.Clear();
                                int.TryParse(dataRow["Crop_Id"].ToString(), out int tf_farmerno);
                                hashtable.Add("@tcr_cropid", new StructureSQLParameter(tf_farmerno, SqlDbType.Int));
                                int.TryParse(dataRow["Class_SerNo"].ToString(), out int tcr_classserno);
                                hashtable.Add("@tcr_classserno", new StructureSQLParameter(tcr_classserno, SqlDbType.Int));
                                DataTable dt = dBController.FillDataTable(sql, hashtable);

                                if (dt.Rows.Count > 0 && dt.Rows[0]["COUNT"].ToString() != "0")
                                {
                                    string upSql = @" 
                                        UPDATE [agttaftcrop]
                                           SET [tcr_cropname] = @tcr_cropname
                                              ,[tcr_domainl1name] = @tcr_domainl1name
                                              ,[tcr_domainl2name] = @tcr_domainl2name
                                              ,[tcr_domainl3name] = @tcr_domainl3name
                                              ,[tcr_taftstate] = @tcr_taftstate
                                              ,[tcr_taftdate] = @tcr_taftdate
                                              ,[upd_no] = @upd_no
                                              ,[upd_date] = @upd_date
                                              ,[upd_ip] = @upd_ip
                                            ,[crt_no] = @crt_no
                                            ,[crt_date] = @crt_date
                                            ,[crt_ip] = @crt_ip
                                         WHERE 1=1
                                        AND tcr_cropid  = @tcr_cropid
                                        AND tcr_classserno  = @tcr_classserno;
                                            ";
                                    hashtable.Clear();
                                    hashtable.Add("@tcr_classserno", new StructureSQLParameter(Class_SerNo, SqlDbType.Int));
                                    hashtable.Add("@tcr_cropid", new StructureSQLParameter(dataRow["Crop_ID"].ToString(), SqlDbType.NVarChar));

                                    hashtable.Add("@tcr_cropname", new StructureSQLParameter(dataRow["Crop_Name"].ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@tcr_domainl1name", new StructureSQLParameter(dataRow["Domain_L1_Name"].ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@tcr_domainl2name", new StructureSQLParameter(dataRow["Domain_L2_Name"].ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@tcr_domainl3name", new StructureSQLParameter(dataRow["Domain_L3_Name"].ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@tcr_taftstate", new StructureSQLParameter("0", SqlDbType.NVarChar));
                                    hashtable.Add("@tcr_taftdate", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                    hashtable.Add("@upd_no", new StructureSQLParameter(no, SqlDbType.NVarChar));
                                    hashtable.Add("@upd_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                    hashtable.Add("@upd_ip", new StructureSQLParameter(string.IsNullOrEmpty(ip) ? "" : ip.ToString()!, SqlDbType.NVarChar));
                                    hashtable.Add("@crt_no", new StructureSQLParameter(no, SqlDbType.NVarChar));
                                    hashtable.Add("@crt_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                    hashtable.Add("@crt_ip", new StructureSQLParameter(string.IsNullOrEmpty(ip) ? "" : ip.ToString()!, SqlDbType.NVarChar));
                                    int upResult = dBController.DbExecuteNonQuery(upSql, hashtable, sqlConnection, sqlTransaction);

                                    if (upResult > 0)
                                        sqlTransaction.Commit();
                                }
                                else
                                {
                                    string upSql = @" 
                                        INSERT INTO [agttaftcrop]
                                                   ([tcr_classserno]
                                                   ,[tcr_cropid]
                                                   ,[tcr_cropname]
                                                   ,[tcr_domainl1name]
                                                   ,[tcr_domainl2name]
                                                   ,[tcr_domainl3name]
                                                   ,[tcr_taftstate]
                                                   ,[tcr_taftdate]
                                                    ,[crt_no]
                                                    ,[crt_date]
                                                    ,[crt_ip])
                                             VALUES
                                                   (@tcr_classserno
                                                   ,@tcr_cropid
                                                   ,@tcr_cropname
                                                   ,@tcr_domainl1name
                                                   ,@tcr_domainl2name
                                                   ,@tcr_domainl3name
                                                   ,@tcr_taftstate
                                                   ,@tcr_taftdate
                                               ,@crt_no
                                               ,@crt_date
                                               ,@crt_ip)
                                        ";
                                    hashtable.Clear();
                                    hashtable.Add("@tcr_classserno", new StructureSQLParameter(Class_SerNo, SqlDbType.Int));
                                    hashtable.Add("@tcr_cropid", new StructureSQLParameter(dataRow["Crop_ID"].ToString(), SqlDbType.NVarChar));

                                    hashtable.Add("@tcr_cropname", new StructureSQLParameter(dataRow["Crop_Name"].ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@tcr_domainl1name", new StructureSQLParameter(dataRow["Domain_L1_Name"].ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@tcr_domainl2name", new StructureSQLParameter(dataRow["Domain_L2_Name"].ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@tcr_domainl3name", new StructureSQLParameter(dataRow["Domain_L3_Name"].ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@tcr_taftstate", new StructureSQLParameter("0", SqlDbType.NVarChar));
                                    hashtable.Add("@tcr_taftdate", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                    hashtable.Add("@crt_no", new StructureSQLParameter(no, SqlDbType.NVarChar));
                                    hashtable.Add("@crt_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                    hashtable.Add("@crt_ip", new StructureSQLParameter(string.IsNullOrEmpty(ip) ? "" : ip.ToString()!, SqlDbType.NVarChar));
                                    int upResult = dBController.DbExecuteNonQuery(upSql, hashtable, sqlConnection, sqlTransaction);

                                    if (upResult > 0)
                                        sqlTransaction.Commit();
                                }
                            }
                            catch (Exception ex)
                            {
                                sqlTransaction.Rollback();
                                resultMsg.Add("status", "error");
                                resultMsg.Add("message", ex.ToString());
                                return resultMsg;
                            }
                        }
                    }
                    resultData.ImportRow(dataRow);
                }
            }
            else /*xmlResult.Result == "0"*/
            {
                resultMsg.Add("status", "error");
                //resultMsg = "呼叫介接資料失敗，錯誤訊息：" + xmlResult.ErrorMsg;
            }
            #endregion
            return resultMsg;
        }
        #endregion

        #region 品種資料(TARI_TAFT_BREED)
        public static Dictionary<string, string> GetBreed(int Class_SerNo, string no, string ip)
        {
            Dictionary<string, string> resultMsg = new Dictionary<string, string>();
            //string resultMsg = "";
            ResumeRecordServicePortTypeClient service = new ResumeRecordServicePortTypeClient(EaftWebService.ResumeRecordServicePortTypeClient.EndpointConfiguration.ResumeRecordServiceHttpsSoap11Endpoint);
            //EaftWebService.ResumeRecordService service = new EaftWebService.ResumeRecordService();
            //ServicePointManager.ServerCertificateValidationCallback = delegate { return true; };
            //ServicePointManager.SecurityProtocol = SecurityProtocolType.Tls12;
            string xmlString = "";
            xmlString = service.GetClassBreedAsync(Class_SerNo).Result.@return;
            EaftModel.ClassBreed xmlResult = EaftFunction.Deserialize<EaftModel.ClassBreed>(xmlString);
            xmlResult.TableName = "TARI_TAFT_BREED";
            //刪除此次更新同Class_SerNo的資料
            xmlResult.UpdataSql = " and Class_SerNo = '" + Class_SerNo + "'";
            //Key
            EaftModel.ClassBreedRow classBreedRow = new EaftModel.ClassBreedRow();
            PropertyInfo[] properties = classBreedRow.GetType().GetProperties();
            foreach (PropertyInfo property in properties)
            {
                var attribute = Attribute.GetCustomAttribute(property, typeof(KeyAttribute)) as KeyAttribute;
                if (attribute != null)
                    xmlResult.KeyList.Add(property.Name);
            }
            #region 介接固定(轉類型、新增資料庫)
            //判斷介接資料是否成功，成功則新增至資料庫
            if (xmlResult.Result == "1")
            {
                if (xmlResult.Rows == null)
                {
                    resultMsg.Add("status", "error");
                    //resultMsg = "介接查無資料";
                    return resultMsg;
                }
                DBController dBController = new DBController();
                Hashtable hashtable = new Hashtable();
                DataTable dataTable = EaftFunction.ToDataTable(xmlResult.Rows.ListRows);
                DataTable resultData = dataTable.Clone();

                string _sql = @" 
                    UPDATE [agttaftbreed]
                    SET [tbe_taftstate] = @tbe_taftstate
                        ,[tbe_taftdate] = @tbe_taftdate
                        ,[upd_no] = @upd_no
                        ,[upd_date] = @upd_date
                        ,[upd_ip] = @upd_ip
                                            ,[crt_no] = @crt_no
                                            ,[crt_date] = @crt_date
                                            ,[crt_ip] = @crt_ip
                    WHERE 1=1
                    AND tbe_classserno  = @tbe_classserno;
                ";
                hashtable.Clear();
                hashtable.Add("@tbe_classserno", new StructureSQLParameter(Class_SerNo, SqlDbType.Int));

                hashtable.Add("@tbe_taftstate", new StructureSQLParameter("1", SqlDbType.NVarChar));
                hashtable.Add("@tbe_taftdate", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                hashtable.Add("@upd_no", new StructureSQLParameter(no, SqlDbType.NVarChar));
                hashtable.Add("@upd_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                hashtable.Add("@upd_ip", new StructureSQLParameter(string.IsNullOrEmpty(ip) ? "" : ip.ToString()!, SqlDbType.NVarChar));
                hashtable.Add("@crt_no", new StructureSQLParameter(no, SqlDbType.NVarChar));
                hashtable.Add("@crt_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                hashtable.Add("@crt_ip", new StructureSQLParameter(string.IsNullOrEmpty(ip) ? "" : ip.ToString()!, SqlDbType.NVarChar));
                int _result = dBController.DbExecuteNonQuery(_sql, hashtable);

                foreach (DataRow dataRow in dataTable.Rows)
                {
                    string connectionString = dBController.ConnStr;
                    using (SqlConnection sqlConnection = new SqlConnection(connectionString))
                    {
                        sqlConnection.Open();
                        using (var sqlTransaction = sqlConnection.BeginTransaction(IsolationLevel.ReadCommitted))
                        {
                            try
                            {
                                string sql = @" SELECT COUNT(1) AS COUNT
                                    FROM agttaftbreed
                                    WHERE 1=1
                                    AND tbe_breedno  = @tbe_breedno
                                    AND tbe_classserno  = @tbe_classserno;";

                                hashtable.Clear();
                                int.TryParse(dataRow["Breed_No"].ToString(), out int tbe_breedno);
                                hashtable.Add("@tbe_breedno", new StructureSQLParameter(tbe_breedno, SqlDbType.Int));
                                hashtable.Add("@tbe_classserno", new StructureSQLParameter(Class_SerNo, SqlDbType.Int));
                                DataTable dt = dBController.FillDataTable(sql, hashtable);

                                if (dt.Rows.Count > 0 && dt.Rows[0]["COUNT"].ToString() != "0")
                                {
                                    string upSql = @" 
                                        UPDATE [agttaftbreed]
                                           SET [tbe_cropid] = @tbe_cropid
                                              ,[tbe_breedname] = @tbe_breedname
                                              ,[tbe_taftstate] = @tbe_taftstate
                                              ,[tbe_taftdate] = @tbe_taftdate
                                              ,[upd_no] = @upd_no
                                              ,[upd_date] = @upd_date
                                              ,[upd_ip] = @upd_ip
                                            ,[crt_no] = @crt_no
                                            ,[crt_date] = @crt_date
                                            ,[crt_ip] = @crt_ip
                                         WHERE 1=1
                                        AND tbe_breedno  = @tbe_breedno
                                        AND tbe_classserno  = @tbe_classserno;
                                            ";
                                    hashtable.Clear();
                                    hashtable.Add("@tbe_breedno", new StructureSQLParameter(tbe_breedno, SqlDbType.Int));
                                    hashtable.Add("@tbe_classserno", new StructureSQLParameter(Class_SerNo, SqlDbType.Int));

                                    hashtable.Add("@tbe_cropid", new StructureSQLParameter(dataRow["Crop_ID"].ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@tbe_breedname", new StructureSQLParameter(dataRow["Breed_Name"].ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@tbe_taftstate", new StructureSQLParameter("0", SqlDbType.NVarChar));
                                    hashtable.Add("@tbe_taftdate", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                    hashtable.Add("@upd_no", new StructureSQLParameter(no, SqlDbType.NVarChar));
                                    hashtable.Add("@upd_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                    hashtable.Add("@upd_ip", new StructureSQLParameter(string.IsNullOrEmpty(ip) ? "" : ip.ToString()!, SqlDbType.NVarChar));
                                    hashtable.Add("@crt_no", new StructureSQLParameter(no, SqlDbType.NVarChar));
                                    hashtable.Add("@crt_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                    hashtable.Add("@crt_ip", new StructureSQLParameter(string.IsNullOrEmpty(ip) ? "" : ip.ToString()!, SqlDbType.NVarChar));
                                    int upResult = dBController.DbExecuteNonQuery(upSql, hashtable, sqlConnection, sqlTransaction);

                                    if (upResult > 0)
                                        sqlTransaction.Commit();
                                }
                                else
                                {
                                    string upSql = @" 
                                        INSERT INTO [agttaftbreed]
                                                   ([tbe_breedno]
                                                   ,[tbe_cropid]
                                                   ,[tbe_classserno]
                                                   ,[tbe_breedname]
                                                   ,[tbe_taftstate]
                                                   ,[tbe_taftdate]
                                                    ,[crt_no]
                                                    ,[crt_date]
                                                    ,[crt_ip])
                                             VALUES
                                                   (@tbe_breedno
                                                   ,@tbe_cropid
                                                   ,@tbe_classserno
                                                   ,@tbe_breedname
                                                   ,@tbe_taftstate
                                                   ,@tbe_taftdate
                                               ,@crt_no
                                               ,@crt_date
                                               ,@crt_ip)
                                        ";
                                    hashtable.Clear();
                                    hashtable.Add("@tbe_breedno", new StructureSQLParameter(tbe_breedno, SqlDbType.Int));
                                    hashtable.Add("@tbe_classserno", new StructureSQLParameter(Class_SerNo, SqlDbType.Int));

                                    hashtable.Add("@tbe_cropid", new StructureSQLParameter(dataRow["Crop_ID"].ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@tbe_breedname", new StructureSQLParameter(dataRow["Breed_Name"].ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@tbe_taftstate", new StructureSQLParameter("0", SqlDbType.NVarChar));
                                    hashtable.Add("@tbe_taftdate", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                    hashtable.Add("@crt_no", new StructureSQLParameter(no, SqlDbType.NVarChar));
                                    hashtable.Add("@crt_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                    hashtable.Add("@crt_ip", new StructureSQLParameter(string.IsNullOrEmpty(ip) ? "" : ip.ToString()!, SqlDbType.NVarChar));
                                    int upResult = dBController.DbExecuteNonQuery(upSql, hashtable, sqlConnection, sqlTransaction);

                                    if (upResult > 0)
                                        sqlTransaction.Commit();
                                }
                            }
                            catch (Exception ex)
                            {
                                sqlTransaction.Rollback();
                                resultMsg.Add("status", "error");
                                resultMsg.Add("message", ex.ToString());
                                return resultMsg;
                            }
                        }
                    }
                    resultData.ImportRow(dataRow);
                }
            }
            else /*xmlResult.Result == "0"*/
            {
                resultMsg.Add("status", "error");
                //resultMsg = "呼叫介接資料失敗，錯誤訊息：" + xmlResult.ErrorMsg;
            }
            #endregion
            return resultMsg;
        }
        #endregion

        #region 肥料資料(TARI_TAFT_BRAND)
        public static Dictionary<string, string> GetFert(int Class_SerNo, string no, string ip)
        {
            Dictionary<string, string> resultMsg = new Dictionary<string, string>();
            //string resultMsg = "";
            ResumeRecordServicePortTypeClient service = new ResumeRecordServicePortTypeClient(ResumeRecordServicePortTypeClient.EndpointConfiguration.ResumeRecordServiceHttpsSoap11Endpoint);
            //EaftWebService.ResumeRecordService service = new EaftWebService.ResumeRecordService();
            //ServicePointManager.ServerCertificateValidationCallback = delegate { return true; };
            //ServicePointManager.SecurityProtocol = SecurityProtocolType.Tls12;
            string xmlString = "";
            xmlString = service.GetFertAsync(Class_SerNo).Result.@return;
            EaftModel.FertBreed xmlResult = EaftFunction.Deserialize<EaftModel.FertBreed>(xmlString);
            xmlResult.TableName = "TARI_TAFT_BRAND";
            //刪除此次更新同Class_SerNo的資料
            xmlResult.UpdataSql = " and Class_SerNo = '" + Class_SerNo + "'";


            EaftModel.CropRow getKeyClass = new EaftModel.CropRow();
            //PropertyInfo[] properties = getKeyClass.GetType().GetProperties();

            //Key
            EaftModel.FertBreedRow classBreedRow = new EaftModel.FertBreedRow();

            PropertyInfo[] properties = classBreedRow.GetType().GetProperties();
            foreach (PropertyInfo property in properties)
            {
                var attribute = Attribute.GetCustomAttribute(property, typeof(KeyAttribute)) as KeyAttribute;
                if (attribute != null)
                    xmlResult.KeyList.Add(property.Name);
            }
            #region 介接固定(轉類型、新增資料庫)
            //判斷介接資料是否成功，成功則新增至資料庫
            if (xmlResult.Result == "1")
            {
                if (xmlResult.Rows == null)
                {
                    resultMsg.Add("status", "error");
                    //resultMsg = "介接查無資料";
                    return resultMsg;
                }
                DBController dBController = new DBController();
                Hashtable hashtable = new Hashtable();
                DataTable dataTable = EaftFunction.ToDataTable(xmlResult.Rows.ListRows);
                DataTable resultData = dataTable.Clone();

                string _sql = @" 
                    UPDATE [agttaftbrand]
                    SET [tba_taftstate] = @tba_taftstate
                        ,[tba_taftdate] = @tba_taftdate
                        ,[upd_no] = @upd_no
                        ,[upd_date] = @upd_date
                        ,[upd_ip] = @upd_ip
                                            ,[crt_no] = @crt_no
                                            ,[crt_date] = @crt_date
                                            ,[crt_ip] = @crt_ip
                    WHERE 1=1
                    AND tba_classserno  = @tba_classserno;
                ";
                hashtable.Clear();
                hashtable.Add("@tba_classserno", new StructureSQLParameter(Class_SerNo, SqlDbType.Int));

                hashtable.Add("@tba_taftstate", new StructureSQLParameter("1", SqlDbType.NVarChar));
                hashtable.Add("@tba_taftdate", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                hashtable.Add("@upd_no", new StructureSQLParameter(no, SqlDbType.NVarChar));
                hashtable.Add("@upd_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                hashtable.Add("@upd_ip", new StructureSQLParameter(string.IsNullOrEmpty(ip) ? "" : ip.ToString()!, SqlDbType.NVarChar));
                hashtable.Add("@crt_no", new StructureSQLParameter(no, SqlDbType.NVarChar));
                hashtable.Add("@crt_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                hashtable.Add("@crt_ip", new StructureSQLParameter(string.IsNullOrEmpty(ip) ? "" : ip.ToString()!, SqlDbType.NVarChar));
                int _result = dBController.DbExecuteNonQuery(_sql, hashtable);

                foreach (DataRow dataRow in dataTable.Rows)
                {
                    string connectionString = dBController.ConnStr;
                    using (SqlConnection sqlConnection = new SqlConnection(connectionString))
                    {
                        sqlConnection.Open();
                        using (var sqlTransaction = sqlConnection.BeginTransaction(IsolationLevel.ReadCommitted))
                        {
                            try
                            {
                                string sql = @" SELECT COUNT(1) AS COUNT
                                    FROM agttaftbrand
                                    WHERE 1=1
                                    AND tba_brandno  = @tba_brandno
                                    AND tba_classserno  = @tba_classserno;";

                                hashtable.Clear();
                                int.TryParse(dataRow["Brand_No"].ToString(), out int tbe_breedno);
                                hashtable.Add("@tba_brandno", new StructureSQLParameter(tbe_breedno, SqlDbType.Int));
                                hashtable.Add("@tba_classserno", new StructureSQLParameter(Class_SerNo, SqlDbType.Int));
                                DataTable dt = dBController.FillDataTable(sql, hashtable);

                                if (dt.Rows.Count > 0 && dt.Rows[0]["COUNT"].ToString() != "0")
                                {
                                    string upSql = @" 
                                        UPDATE [agttaftbrand]
                                           SET [tba_brandid] = @tba_brandid
                                              ,[tba_factoryname] = @tba_factoryname
                                              ,[tba_companyname] = @tba_companyname
                                              ,[tba_brandname] = @tba_brandname
                                              ,[tba_istaft] = @tba_istaft
                                              ,[tba_taftstate] = @tba_taftstate
                                              ,[tba_taftdate] = @tba_taftdate
                                              ,[tba_expiredate] = @tba_expiredate
                                              ,[upd_no] = @upd_no
                                              ,[upd_date] = @upd_date
                                              ,[upd_ip] = @upd_ip
                                            ,[crt_no] = @crt_no
                                            ,[crt_date] = @crt_date
                                            ,[crt_ip] = @crt_ip
                                         WHERE 1=1
                                        AND tba_brandno  = @tba_brandno
                                        AND tba_classserno  = @tba_classserno;
                                            ";
                                    hashtable.Clear();
                                    hashtable.Add("@tba_brandno", new StructureSQLParameter(tbe_breedno, SqlDbType.Int));
                                    hashtable.Add("@tba_classserno", new StructureSQLParameter(Class_SerNo, SqlDbType.Int));

                                    hashtable.Add("@tba_brandid", new StructureSQLParameter(dataRow["Brand_ID"].ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@tba_factoryname", new StructureSQLParameter(dataRow["Factory_Name"].ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@tba_companyname", new StructureSQLParameter(dataRow["Company_Name"].ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@tba_brandname", new StructureSQLParameter(dataRow["Brand_Name"].ToString(), SqlDbType.NVarChar));
                                    int.TryParse(dataRow["IsTAFT"].ToString(), out int tba_istaft);
                                    hashtable.Add("@tba_istaft", new StructureSQLParameter(tba_istaft, SqlDbType.Bit));
                                    hashtable.Add("@tba_expiredate", new StructureSQLParameter(dataRow["Expire_Date"].ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@tba_taftstate", new StructureSQLParameter("0", SqlDbType.NVarChar));
                                    hashtable.Add("@tba_taftdate", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                    hashtable.Add("@upd_no", new StructureSQLParameter(no, SqlDbType.NVarChar));
                                    hashtable.Add("@upd_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                    hashtable.Add("@upd_ip", new StructureSQLParameter(string.IsNullOrEmpty(ip) ? "" : ip.ToString()!, SqlDbType.NVarChar));
                                    hashtable.Add("@crt_no", new StructureSQLParameter(no, SqlDbType.NVarChar));
                                    hashtable.Add("@crt_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                    hashtable.Add("@crt_ip", new StructureSQLParameter(string.IsNullOrEmpty(ip) ? "" : ip.ToString()!, SqlDbType.NVarChar));
                                    int upResult = dBController.DbExecuteNonQuery(upSql, hashtable, sqlConnection, sqlTransaction);

                                    if (upResult > 0)
                                        sqlTransaction.Commit();
                                }
                                else
                                {
                                    string upSql = @" 
                                    INSERT INTO [agttaftbrand]
                                               ([tba_brandno]
                                               ,[tba_brandid]
                                               ,[tba_classserno]
                                               ,[tba_factoryname]
                                               ,[tba_companyname]
                                               ,[tba_brandname]
                                               ,[tba_istaft]
                                               ,[tba_taftstate]
                                               ,[tba_taftdate]
                                               ,[tba_expiredate]
                                                    ,[crt_no]
                                                    ,[crt_date]
                                                    ,[crt_ip])
                                         VALUES
                                               (@tba_brandno
                                               ,@tba_brandid
                                               ,@tba_classserno
                                               ,@tba_factoryname
                                               ,@tba_companyname
                                               ,@tba_brandname
                                               ,@tba_istaft
                                               ,@tba_taftstate
                                               ,@tba_taftdate
                                               ,@tba_expiredate
                                               ,@crt_no
                                               ,@crt_date
                                               ,@crt_ip)
                                        ";
                                    hashtable.Clear();
                                    hashtable.Add("@tba_brandno", new StructureSQLParameter(tbe_breedno, SqlDbType.Int));
                                    hashtable.Add("@tba_classserno", new StructureSQLParameter(Class_SerNo, SqlDbType.Int));

                                    hashtable.Add("@tba_brandid", new StructureSQLParameter(dataRow["Brand_ID"].ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@tba_factoryname", new StructureSQLParameter(dataRow["Factory_Name"].ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@tba_companyname", new StructureSQLParameter(dataRow["Company_Name"].ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@tba_brandname", new StructureSQLParameter(dataRow["Brand_Name"].ToString(), SqlDbType.NVarChar));
                                    int.TryParse(dataRow["IsTAFT"].ToString(), out int tba_istaft);
                                    hashtable.Add("@tba_istaft", new StructureSQLParameter(tba_istaft, SqlDbType.Bit));
                                    hashtable.Add("@tba_expiredate", new StructureSQLParameter(dataRow["Expire_Date"].ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@tba_taftstate", new StructureSQLParameter("0", SqlDbType.NVarChar));
                                    hashtable.Add("@tba_taftdate", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                    hashtable.Add("@crt_no", new StructureSQLParameter(no, SqlDbType.NVarChar));
                                    hashtable.Add("@crt_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                    hashtable.Add("@crt_ip", new StructureSQLParameter(string.IsNullOrEmpty(ip) ? "" : ip.ToString()!, SqlDbType.NVarChar));
                                    int upResult = dBController.DbExecuteNonQuery(upSql, hashtable, sqlConnection, sqlTransaction);

                                    if (upResult > 0)
                                        sqlTransaction.Commit();
                                }
                            }
                            catch (Exception ex)
                            {
                                sqlTransaction.Rollback();
                                resultMsg.Add("status", "error");
                                resultMsg.Add("message", ex.ToString());
                                return resultMsg;
                            }
                        }
                    }
                    resultData.ImportRow(dataRow);
                }
            }
            else /*xmlResult.Result == "0"*/
            {
                resultMsg.Add("status", "error");
                //resultMsg = "呼叫介接資料失敗，錯誤訊息：" + xmlResult.ErrorMsg;
            }
            #endregion
            return resultMsg;
        }
        #endregion

        #region 病蟲害防治資材(TARI_TAFT_PEST_PRODUCT)
        public static Dictionary<string, string> GetPest(int Class_SerNo, string no, string ip)
        {
            Dictionary<string, string> resultMsg = new Dictionary<string, string>();
            //string resultMsg = "";
            ResumeRecordServicePortTypeClient service = new ResumeRecordServicePortTypeClient(ResumeRecordServicePortTypeClient.EndpointConfiguration.ResumeRecordServiceHttpsSoap11Endpoint);
            //EaftWebService.ResumeRecordService service = new EaftWebService.ResumeRecordService();
            //ServicePointManager.ServerCertificateValidationCallback = delegate { return true; };
            //ServicePointManager.SecurityProtocol = SecurityProtocolType.Tls12;
            string xmlString = "";
            xmlString = service.GetPestProductAsync(Class_SerNo).Result.@return;
            EaftModel.PestProduct xmlResult = EaftFunction.Deserialize<EaftModel.PestProduct>(xmlString);
            xmlResult.TableName = "TARI_TAFT_PEST_PRODUCT";
            //刪除此次更新同Class_SerNo的資料
            xmlResult.UpdataSql = " and Class_SerNo = '" + Class_SerNo + "'";
            //Key
            EaftModel.PestProductRow classBreedRow = new EaftModel.PestProductRow();
            PropertyInfo[] properties = classBreedRow.GetType().GetProperties();
            foreach (PropertyInfo property in properties)
            {
                var attribute = Attribute.GetCustomAttribute(property, typeof(KeyAttribute)) as KeyAttribute;
                if (attribute != null)
                    xmlResult.KeyList.Add(property.Name);
            }
            #region 介接固定(轉類型、新增資料庫)
            //判斷介接資料是否成功，成功則新增至資料庫
            if (xmlResult.Result == "1")
            {
                if (xmlResult.Rows == null)
                {
                    resultMsg.Add("status", "error");
                    //resultMsg = "介接查無資料";
                    return resultMsg;
                }
                DBController dBController = new DBController();
                Hashtable hashtable = new Hashtable();
                DataTable dataTable = EaftFunction.ToDataTable(xmlResult.Rows.ListRows);
                DataTable resultData = dataTable.Clone();

                string _sql = @" 
                    UPDATE [agttaftpestproduct]
                    SET [tpp_taftstate] = @tpp_taftstate
                        ,[tpp_taftdate] = @tpp_taftdate
                        ,[upd_no] = @upd_no
                        ,[upd_date] = @upd_date
                        ,[upd_ip] = @upd_ip
                                            ,[crt_no] = @crt_no
                                            ,[crt_date] = @crt_date
                                            ,[crt_ip] = @crt_ip
                    WHERE 1=1
                    AND tpp_classserno  = @tpp_classserno;
                ";
                hashtable.Clear();
                hashtable.Add("@tpp_classserno", new StructureSQLParameter(Class_SerNo, SqlDbType.Int));

                hashtable.Add("@tpp_taftstate", new StructureSQLParameter("1", SqlDbType.NVarChar));
                hashtable.Add("@tpp_taftdate", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                hashtable.Add("@upd_no", new StructureSQLParameter(no, SqlDbType.NVarChar));
                hashtable.Add("@upd_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                hashtable.Add("@upd_ip", new StructureSQLParameter(string.IsNullOrEmpty(ip) ? "" : ip.ToString()!, SqlDbType.NVarChar));
                hashtable.Add("@crt_no", new StructureSQLParameter(no, SqlDbType.NVarChar));
                hashtable.Add("@crt_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                hashtable.Add("@crt_ip", new StructureSQLParameter(string.IsNullOrEmpty(ip) ? "" : ip.ToString()!, SqlDbType.NVarChar));
                int _result = dBController.DbExecuteNonQuery(_sql, hashtable);

                foreach (DataRow dataRow in dataTable.Rows)
                {
                    string connectionString = dBController.ConnStr;
                    using (SqlConnection sqlConnection = new SqlConnection(connectionString))
                    {
                        sqlConnection.Open();
                        using (var sqlTransaction = sqlConnection.BeginTransaction(IsolationLevel.ReadCommitted))
                        {
                            try
                            {
                                string sql = @" SELECT COUNT(1) AS COUNT
                                    FROM agttaftpestproduct
                                    WHERE 1=1
                                    AND tpp_pestno  = @tpp_pestno
                                    AND tpp_classserno  = @tpp_classserno;";

                                hashtable.Clear();
                                int.TryParse(dataRow["Pest_No"].ToString(), out int tpp_pestno);
                                hashtable.Add("@tpp_pestno", new StructureSQLParameter(tpp_pestno, SqlDbType.Int));
                                hashtable.Add("@tpp_classserno", new StructureSQLParameter(Class_SerNo, SqlDbType.Int));
                                DataTable dt = dBController.FillDataTable(sql, hashtable);

                                if (dt.Rows.Count > 0 && dt.Rows[0]["COUNT"].ToString() != "0")
                                {
                                    string upSql = @" 
                                        UPDATE [agttaftpestproduct]
                                           SET [tpp_pestid] = @tpp_pestid
                                              ,[tpp_pestname] = @tpp_pestname
                                              ,[tpp_ptypeid] = @tpp_ptypeid
                                              ,[tpp_pestamt] = @tpp_pestamt
                                              ,[tpp_pestmixed] = @tpp_pestmixed
                                              ,[tpp_brandname] = @tpp_brandname
                                              ,[tpp_componentname] = @tpp_componentname
                                              ,[tpp_componentquality] = @tpp_componentquality
                                              ,[tpp_companyname] = @tpp_companyname
                                              ,[tpp_istaft] = @tpp_istaft
                                              ,[tpp_expiredate] = @tpp_expiredate
                                              ,[tpp_taftstate] = @tpp_taftstate
                                              ,[tpp_taftdate] = @tpp_taftdate
                                              ,[upd_no] = @upd_no
                                              ,[upd_date] = @upd_date
                                              ,[upd_ip] = @upd_ip
                                            ,[crt_no] = @crt_no
                                            ,[crt_date] = @crt_date
                                            ,[crt_ip] = @crt_ip
                                         WHERE 1=1
                                        AND tpp_pestno  = @tpp_pestno
                                        AND tpp_classserno  = @tpp_classserno;
                                            ";
                                    hashtable.Clear();
                                    hashtable.Add("@tpp_pestno", new StructureSQLParameter(tpp_pestno, SqlDbType.Int));
                                    hashtable.Add("@tpp_classserno", new StructureSQLParameter(Class_SerNo, SqlDbType.Int));

                                    hashtable.Add("@tpp_pestid", new StructureSQLParameter(dataRow["Pest_ID"].ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@tpp_pestname", new StructureSQLParameter(dataRow["Pest_Name"].ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@tpp_ptypeid", new StructureSQLParameter(dataRow["PType_ID"].ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@tpp_pestamt", new StructureSQLParameter(dataRow["Pest_AMT"].ToString().Replace("(", "").Replace(")", ""), SqlDbType.NVarChar));
                                    hashtable.Add("@tpp_pestmixed", new StructureSQLParameter(dataRow["Pest_Mixed"].ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@tpp_brandname", new StructureSQLParameter(dataRow["Brand_Name"].ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@tpp_componentname", new StructureSQLParameter(dataRow["Component_Name"].ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@tpp_componentquality", new StructureSQLParameter(dataRow["Component_Quality"].ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@tpp_companyname", new StructureSQLParameter(dataRow["Company_Name"].ToString(), SqlDbType.NVarChar));
                                    int.TryParse(dataRow["IsTAFT"].ToString(), out int tpp_istaft);
                                    hashtable.Add("@tpp_istaft", new StructureSQLParameter(tpp_istaft, SqlDbType.Bit));
                                    hashtable.Add("@tpp_expiredate", new StructureSQLParameter(dataRow["Expire_Date"].ToString(), SqlDbType.NVarChar));

                                    hashtable.Add("@tpp_taftstate", new StructureSQLParameter("0", SqlDbType.NVarChar));
                                    hashtable.Add("@tpp_taftdate", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                    hashtable.Add("@upd_no", new StructureSQLParameter(no, SqlDbType.NVarChar));
                                    hashtable.Add("@upd_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                    hashtable.Add("@upd_ip", new StructureSQLParameter(string.IsNullOrEmpty(ip) ? "" : ip.ToString()!, SqlDbType.NVarChar));
                                    hashtable.Add("@crt_no", new StructureSQLParameter(no, SqlDbType.NVarChar));
                                    hashtable.Add("@crt_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                    hashtable.Add("@crt_ip", new StructureSQLParameter(string.IsNullOrEmpty(ip) ? "" : ip.ToString()!, SqlDbType.NVarChar));
                                    int upResult = dBController.DbExecuteNonQuery(upSql, hashtable, sqlConnection, sqlTransaction);

                                    if (upResult > 0)
                                        sqlTransaction.Commit();
                                }
                                else
                                {
                                    string upSql = @" 
                                      INSERT INTO [agttaftpestproduct]
                                           ([tpp_pestno]
                                           ,[tpp_pestid]
                                           ,[tpp_classserno]
                                           ,[tpp_pestname]
                                           ,[tpp_ptypeid]
                                           ,[tpp_pestamt]
                                           ,[tpp_pestmixed]
                                           ,[tpp_brandname]
                                           ,[tpp_componentname]
                                           ,[tpp_componentquality]
                                           ,[tpp_companyname]
                                           ,[tpp_istaft]
                                           ,[tpp_expiredate]
                                           ,[tpp_taftstate]
                                           ,[tpp_taftdate]
                                                    ,[crt_no]
                                                    ,[crt_date]
                                                    ,[crt_ip])
                                     VALUES
                                           (@tpp_pestno
                                           ,@tpp_pestid
                                           ,@tpp_classserno
                                           ,@tpp_pestname
                                           ,@tpp_ptypeid
                                           ,@tpp_pestamt
                                           ,@tpp_pestmixed
                                           ,@tpp_brandname
                                           ,@tpp_componentname
                                           ,@tpp_componentquality
                                           ,@tpp_companyname
                                           ,@tpp_istaft
                                           ,@tpp_expiredate
                                           ,@tpp_taftstate
                                           ,@tpp_taftdate
                                               ,@crt_no
                                               ,@crt_date
                                               ,@crt_ip)
                                        ";
                                    hashtable.Clear();
                                    hashtable.Add("@tpp_pestno", new StructureSQLParameter(tpp_pestno, SqlDbType.Int));
                                    hashtable.Add("@tpp_classserno", new StructureSQLParameter(Class_SerNo, SqlDbType.Int));

                                    hashtable.Add("@tpp_pestid", new StructureSQLParameter(dataRow["Pest_ID"].ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@tpp_pestname", new StructureSQLParameter(dataRow["Pest_Name"].ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@tpp_ptypeid", new StructureSQLParameter(dataRow["PType_ID"].ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@tpp_pestamt", new StructureSQLParameter(dataRow["Pest_AMT"].ToString().Replace("(", "").Replace(")", "") , SqlDbType.NVarChar));
                                    hashtable.Add("@tpp_pestmixed", new StructureSQLParameter(dataRow["Pest_Mixed"].ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@tpp_brandname", new StructureSQLParameter(dataRow["Brand_Name"].ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@tpp_componentname", new StructureSQLParameter(dataRow["Component_Name"].ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@tpp_componentquality", new StructureSQLParameter(dataRow["Component_Quality"].ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@tpp_companyname", new StructureSQLParameter(dataRow["Company_Name"].ToString(), SqlDbType.NVarChar));
                                    int.TryParse(dataRow["IsTAFT"].ToString(), out int tpp_istaft);
                                    hashtable.Add("@tpp_istaft", new StructureSQLParameter(tpp_istaft, SqlDbType.Bit));
                                    hashtable.Add("@tpp_expiredate", new StructureSQLParameter(dataRow["Expire_Date"].ToString(), SqlDbType.NVarChar));

                                    hashtable.Add("@tpp_taftstate", new StructureSQLParameter("0", SqlDbType.NVarChar));
                                    hashtable.Add("@tpp_taftdate", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                    hashtable.Add("@crt_no", new StructureSQLParameter(no, SqlDbType.NVarChar));
                                    hashtable.Add("@crt_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                    hashtable.Add("@crt_ip", new StructureSQLParameter(string.IsNullOrEmpty(ip) ? "" : ip.ToString()!, SqlDbType.NVarChar));
                                    int upResult = dBController.DbExecuteNonQuery(upSql, hashtable, sqlConnection, sqlTransaction);

                                    if (upResult > 0)
                                        sqlTransaction.Commit();
                                }
                            }
                            catch (Exception ex)
                            {
                                sqlTransaction.Rollback();
                                resultMsg.Add("status", "error");
                                resultMsg.Add("message", ex.ToString());
                                return resultMsg;
                            }
                        }
                    }
                    resultData.ImportRow(dataRow);
                }
            }
            else /*xmlResult.Result == "0"*/
            {
                resultMsg.Add("status", "error");
                //resultMsg = "呼叫介接資料失敗，錯誤訊息：" + xmlResult.ErrorMsg;
            }
            #endregion
            return resultMsg;
        }
        #endregion

        #region 病蟲害防治對象(TARI_TAFT_PATHOGEN)
        public static Dictionary<string, string> GetPathogen(int Class_SerNo, bool IsIncludeStandard, string no, string ip)
        {
            Dictionary<string, string> resultMsg = new Dictionary<string, string>();
            //string resultMsg = "";
            ResumeRecordServicePortTypeClient service = new ResumeRecordServicePortTypeClient(ResumeRecordServicePortTypeClient.EndpointConfiguration.ResumeRecordServiceHttpsSoap11Endpoint);
            //EaftWebService.ResumeRecordService service = new EaftWebService.ResumeRecordService();
            //ServicePointManager.ServerCertificateValidationCallback = delegate { return true; };
            //ServicePointManager.SecurityProtocol = SecurityProtocolType.Tls12;
            string xmlString = "";
            xmlString = service.GetPestPathogenAsync(Class_SerNo, IsIncludeStandard).Result.@return;
            EaftModel.PestPathogen xmlResult = EaftFunction.Deserialize<EaftModel.PestPathogen>(xmlString);
            xmlResult.TableName = "TARI_TAFT_PATHOGEN";
            //刪除此次更新同Class_SerNo的資料
            xmlResult.UpdataSql = " and Class_SerNo = '" + Class_SerNo + "'";
            //Key
            EaftModel.PestPathogenRow classBreedRow = new EaftModel.PestPathogenRow();
            PropertyInfo[] properties = classBreedRow.GetType().GetProperties();
            foreach (PropertyInfo property in properties)
            {
                var attribute = Attribute.GetCustomAttribute(property, typeof(KeyAttribute)) as KeyAttribute;
                if (attribute != null)
                    xmlResult.KeyList.Add(property.Name);
            }
            #region 介接固定(轉類型、新增資料庫)
            //判斷介接資料是否成功，成功則新增至資料庫
            if (xmlResult.Result == "1")
            {
                if (xmlResult.Rows == null)
                {
                    resultMsg.Add("status", "error");
                    //resultMsg = "介接查無資料";
                    return resultMsg;
                }
                DBController dBController = new DBController();
                Hashtable hashtable = new Hashtable();
                DataTable dataTable = EaftFunction.ToDataTable(xmlResult.Rows.ListRows);
                DataTable resultData = dataTable.Clone();

                string _sql = @" 
                    UPDATE [agttaftpathogen]
                    SET [tp_taftstate] = @tp_taftstate
                        ,[tp_taftdate] = @tp_taftdate
                        ,[upd_no] = @upd_no
                        ,[upd_date] = @upd_date
                        ,[upd_ip] = @upd_ip
                                            ,[crt_no] = @crt_no
                                            ,[crt_date] = @crt_date
                                            ,[crt_ip] = @crt_ip
                    WHERE 1=1
                    AND tp_classserno  = @tp_classserno;
                ";
                hashtable.Clear();
                hashtable.Add("@tp_classserno", new StructureSQLParameter(Class_SerNo, SqlDbType.Int));

                hashtable.Add("@tp_taftstate", new StructureSQLParameter("1", SqlDbType.NVarChar));
                hashtable.Add("@tp_taftdate", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                hashtable.Add("@upd_no", new StructureSQLParameter(no, SqlDbType.NVarChar));
                hashtable.Add("@upd_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                hashtable.Add("@upd_ip", new StructureSQLParameter(string.IsNullOrEmpty(ip) ? "" : ip.ToString()!, SqlDbType.NVarChar));
                hashtable.Add("@crt_no", new StructureSQLParameter(no, SqlDbType.NVarChar));
                hashtable.Add("@crt_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                hashtable.Add("@crt_ip", new StructureSQLParameter(string.IsNullOrEmpty(ip) ? "" : ip.ToString()!, SqlDbType.NVarChar));
                int _result = dBController.DbExecuteNonQuery(_sql, hashtable);

                foreach (DataRow dataRow in dataTable.Rows)
                {
                    string connectionString = dBController.ConnStr;
                    using (SqlConnection sqlConnection = new SqlConnection(connectionString))
                    {
                        sqlConnection.Open();
                        using (var sqlTransaction = sqlConnection.BeginTransaction(IsolationLevel.ReadCommitted))
                        {
                            try
                            {
                                string sql = @" SELECT COUNT(1) AS COUNT
                                    FROM agttaftpathogen
                                    WHERE 1=1
                                    AND tp_pathogenno  = @tp_pathogenno
                                    AND tp_classserno  = @tp_classserno;";

                                hashtable.Clear();
                                int.TryParse(dataRow["Pathogen_No"].ToString(), out int tp_pathogenno);
                                hashtable.Add("@tp_pathogenno", new StructureSQLParameter(tp_pathogenno, SqlDbType.Int));
                                hashtable.Add("@tp_classserno", new StructureSQLParameter(Class_SerNo, SqlDbType.Int));
                                DataTable dt = dBController.FillDataTable(sql, hashtable);

                                if (dt.Rows.Count > 0 && dt.Rows[0]["COUNT"].ToString() != "0")
                                {
                                    string upSql = @" 
                                        UPDATE [agttaftpathogen]
                                           SET [tp_cropid] = @tp_cropid
                                              ,[tp_pathogenname] = @tp_pathogenname
                                              ,[tp_istaft] = @tp_istaft
                                              ,[tp_taftstate] = @tp_taftstate
                                              ,[tp_taftdate] = @tp_taftdate
                                              ,[upd_no] = @upd_no
                                              ,[upd_date] = @upd_date
                                              ,[upd_ip] = @upd_ip
                                            ,[crt_no] = @crt_no
                                            ,[crt_date] = @crt_date
                                            ,[crt_ip] = @crt_ip
                                         WHERE 1=1
                                            AND tp_pathogenno  = @tp_pathogenno
                                            AND tp_classserno  = @tp_classserno;
                                            ";
                                    hashtable.Clear();
                                    hashtable.Add("@tp_pathogenno", new StructureSQLParameter(tp_pathogenno, SqlDbType.Int));
                                    hashtable.Add("@tp_classserno", new StructureSQLParameter(Class_SerNo, SqlDbType.Int));

                                    hashtable.Add("@tp_cropid", new StructureSQLParameter(dataRow["Crop_ID"].ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@tp_pathogenname", new StructureSQLParameter(dataRow["Pathogen_Name"].ToString(), SqlDbType.NVarChar));
                                    int.TryParse(dataRow["IsTAFT"].ToString(), out int tp_istaft);
                                    hashtable.Add("@tp_istaft", new StructureSQLParameter(tp_istaft, SqlDbType.Bit));

                                    hashtable.Add("@tp_taftstate", new StructureSQLParameter("0", SqlDbType.NVarChar));
                                    hashtable.Add("@tp_taftdate", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                    hashtable.Add("@upd_no", new StructureSQLParameter(no, SqlDbType.NVarChar));
                                    hashtable.Add("@upd_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                    hashtable.Add("@upd_ip", new StructureSQLParameter(string.IsNullOrEmpty(ip) ? "" : ip.ToString()!, SqlDbType.NVarChar));
                                    hashtable.Add("@crt_no", new StructureSQLParameter(no, SqlDbType.NVarChar));
                                    hashtable.Add("@crt_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                    hashtable.Add("@crt_ip", new StructureSQLParameter(string.IsNullOrEmpty(ip) ? "" : ip.ToString()!, SqlDbType.NVarChar));
                                    int upResult = dBController.DbExecuteNonQuery(upSql, hashtable, sqlConnection, sqlTransaction);

                                    if (upResult > 0)
                                        sqlTransaction.Commit();
                                }
                                else
                                {
                                    string upSql = @" 
                                      INSERT INTO [agttaftpathogen]
                                           ([tp_pathogenno]
                                            ,[tp_cropid]
                                            ,[tp_classserno]
                                            ,[tp_pathogenname]
                                            ,[tp_istaft]
                                            ,[tp_taftstate]
                                            ,[tp_taftdate]
                                                    ,[crt_no]
                                                    ,[crt_date]
                                                    ,[crt_ip])
                                     VALUES
                                           (@tp_pathogenno
                                           ,@tp_cropid
                                           ,@tp_classserno
                                           ,@tp_pathogenname
                                           ,@tp_istaft
                                           ,@tp_taftstate
                                           ,@tp_taftdate
                                               ,@crt_no
                                               ,@crt_date
                                               ,@crt_ip)
                                        ";
                                    hashtable.Clear();
                                    hashtable.Add("@tp_pathogenno", new StructureSQLParameter(tp_pathogenno, SqlDbType.Int));
                                    hashtable.Add("@tp_classserno", new StructureSQLParameter(Class_SerNo, SqlDbType.Int));

                                    hashtable.Add("@tp_cropid", new StructureSQLParameter(dataRow["Crop_ID"].ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@tp_pathogenname", new StructureSQLParameter(dataRow["Pathogen_Name"].ToString(), SqlDbType.NVarChar));
                                    int.TryParse(dataRow["IsTAFT"].ToString(), out int tp_istaft);
                                    hashtable.Add("@tp_istaft", new StructureSQLParameter(tp_istaft, SqlDbType.Bit));

                                    hashtable.Add("@tp_taftstate", new StructureSQLParameter("0", SqlDbType.NVarChar));
                                    hashtable.Add("@tp_taftdate", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                    hashtable.Add("@crt_no", new StructureSQLParameter(no, SqlDbType.NVarChar));
                                    hashtable.Add("@crt_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                    hashtable.Add("@crt_ip", new StructureSQLParameter(string.IsNullOrEmpty(ip) ? "" : ip.ToString()!, SqlDbType.NVarChar));
                                    int upResult = dBController.DbExecuteNonQuery(upSql, hashtable, sqlConnection, sqlTransaction);

                                    if (upResult > 0)
                                        sqlTransaction.Commit();
                                }
                            }
                            catch (Exception ex)
                            {
                                sqlTransaction.Rollback();
                                resultMsg.Add("status", "error");
                                resultMsg.Add("message", ex.ToString());
                                return resultMsg;
                            }
                        }
                    }
                    resultData.ImportRow(dataRow);
                }
            }
            else /*xmlResult.Result == "0"*/
            {
                resultMsg.Add("status", "error");
                //resultMsg = "呼叫介接資料失敗，錯誤訊息：" + xmlResult.ErrorMsg;
            }
            #endregion
            return resultMsg;
        }
        #endregion

        #region 其他資材資料(TARI_TAFT_OTHER_PRODUCT)
        public static Dictionary<string, string> GetOtherProduct(int Class_SerNo, string no, string ip)
        {
            Dictionary<string, string> resultMsg = new Dictionary<string, string>();
            //string resultMsg = "";
            ResumeRecordServicePortTypeClient service = new ResumeRecordServicePortTypeClient(ResumeRecordServicePortTypeClient.EndpointConfiguration.ResumeRecordServiceHttpsSoap11Endpoint);
            //EaftWebService.ResumeRecordService service = new EaftWebService.ResumeRecordService();
            //ServicePointManager.ServerCertificateValidationCallback = delegate { return true; };
            //ServicePointManager.SecurityProtocol = SecurityProtocolType.Tls12;
            string xmlString = "";
            xmlString = service.GetOtherProductAsync(Class_SerNo).Result.@return;
            EaftModel.OtherProduct xmlResult = EaftFunction.Deserialize<EaftModel.OtherProduct>(xmlString);
            xmlResult.TableName = "TARI_TAFT_OTHER_PRODUCT";
            //刪除此次更新同Class_SerNo的資料
            xmlResult.UpdataSql = " and Class_SerNo = '" + Class_SerNo + "'";
            //Key
            EaftModel.OtherProductRow classBreedRow = new EaftModel.OtherProductRow();
            PropertyInfo[] properties = classBreedRow.GetType().GetProperties();
            foreach (PropertyInfo property in properties)
            {
                var attribute = Attribute.GetCustomAttribute(property, typeof(KeyAttribute)) as KeyAttribute;
                if (attribute != null)
                    xmlResult.KeyList.Add(property.Name);
            }
            #region 介接固定(轉類型、新增資料庫)
            //判斷介接資料是否成功，成功則新增至資料庫
            if (xmlResult.Result == "1")
            {
                if (xmlResult.Rows == null)
                {
                    resultMsg.Add("status", "error");
                    //resultMsg = "介接查無資料";
                    return resultMsg;
                }
                DBController dBController = new DBController();
                Hashtable hashtable = new Hashtable();
                DataTable dataTable = EaftFunction.ToDataTable(xmlResult.Rows.ListRows);
                DataTable resultData = dataTable.Clone();

                string _sql = @" 
                    UPDATE [agttaftotherproduct]
                    SET [top_taftstate] = @top_taftstate
                        ,[top_taftdate] = @top_taftdate
                        ,[upd_no] = @upd_no
                        ,[upd_date] = @upd_date
                        ,[upd_ip] = @upd_ip
                                            ,[crt_no] = @crt_no
                                            ,[crt_date] = @crt_date
                                            ,[crt_ip] = @crt_ip
                    WHERE 1=1
                    AND top_classserno  = @top_classserno;
                ";
                hashtable.Clear();
                hashtable.Add("@top_classserno", new StructureSQLParameter(Class_SerNo, SqlDbType.Int));

                hashtable.Add("@top_taftstate", new StructureSQLParameter("1", SqlDbType.NVarChar));
                hashtable.Add("@top_taftdate", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                hashtable.Add("@upd_no", new StructureSQLParameter(no, SqlDbType.NVarChar));
                hashtable.Add("@upd_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                hashtable.Add("@upd_ip", new StructureSQLParameter(string.IsNullOrEmpty(ip) ? "" : ip.ToString()!, SqlDbType.NVarChar));
                hashtable.Add("@crt_no", new StructureSQLParameter(no, SqlDbType.NVarChar));
                hashtable.Add("@crt_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                hashtable.Add("@crt_ip", new StructureSQLParameter(string.IsNullOrEmpty(ip) ? "" : ip.ToString()!, SqlDbType.NVarChar));
                int _result = dBController.DbExecuteNonQuery(_sql, hashtable);

                foreach (DataRow dataRow in dataTable.Rows)
                {
                    string connectionString = dBController.ConnStr;
                    using (SqlConnection sqlConnection = new SqlConnection(connectionString))
                    {
                        sqlConnection.Open();
                        using (var sqlTransaction = sqlConnection.BeginTransaction(IsolationLevel.ReadCommitted))
                        {
                            try
                            {
                                string sql = @" SELECT COUNT(1) AS COUNT
                                    FROM agttaftotherproduct
                                    WHERE 1=1
                                    AND top_otherno  = @top_otherno
                                    AND top_classserno  = @top_classserno;";

                                hashtable.Clear();
                                int.TryParse(dataRow["Other_No"].ToString(), out int top_otherno);
                                hashtable.Add("@top_otherno", new StructureSQLParameter(top_otherno, SqlDbType.Int));
                                hashtable.Add("@top_classserno", new StructureSQLParameter(Class_SerNo, SqlDbType.Int));
                                DataTable dt = dBController.FillDataTable(sql, hashtable);

                                if (dt.Rows.Count > 0 && dt.Rows[0]["COUNT"].ToString() != "0")
                                {
                                    string upSql = @" 
                                        UPDATE [agttaftotherproduct]
                                           SET [top_othername] = @top_othername
                                              ,[top_otherpurpose] = @top_otherpurpose
                                              ,[top_factoryname] = @top_factoryname
                                              ,[top_companyname] = @top_companyname
                                              ,[top_componentname] = @top_componentname
                                              ,[top_componentquality] = @top_componentquality
                                              ,[top_objectname] = @top_objectname
                                              ,[top_taftstate] = @top_taftstate
                                              ,[top_taftdate] = @top_taftdate
                                              ,[upd_no] = @upd_no
                                              ,[upd_date] = @upd_date
                                              ,[upd_ip] = @upd_ip
                                            ,[crt_no] = @crt_no
                                            ,[crt_date] = @crt_date
                                            ,[crt_ip] = @crt_ip
                                         WHERE 1=1
                                        AND top_otherno  = @top_otherno
                                        AND top_classserno  = @top_classserno;
                                            ";
                                    hashtable.Clear();
                                    hashtable.Add("@top_otherno", new StructureSQLParameter(top_otherno, SqlDbType.Int));
                                    hashtable.Add("@top_classserno", new StructureSQLParameter(Class_SerNo, SqlDbType.Int));

                                    hashtable.Add("@top_othername", new StructureSQLParameter(dataRow["Other_Name"].ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@top_otherpurpose", new StructureSQLParameter(dataRow["Other_Purpose"].ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@top_factoryname", new StructureSQLParameter(dataRow["Factory_Name"].ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@top_companyname", new StructureSQLParameter(dataRow["Company_Name"].ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@top_componentname", new StructureSQLParameter(dataRow["Component_Name"].ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@top_componentquality", new StructureSQLParameter(dataRow["Component_Quality"].ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@top_objectname", new StructureSQLParameter(dataRow["Object_Name"].ToString(), SqlDbType.NVarChar));

                                    hashtable.Add("@top_taftstate", new StructureSQLParameter("0", SqlDbType.NVarChar));
                                    hashtable.Add("@top_taftdate", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                    hashtable.Add("@upd_no", new StructureSQLParameter(no, SqlDbType.NVarChar));
                                    hashtable.Add("@upd_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                    hashtable.Add("@upd_ip", new StructureSQLParameter(string.IsNullOrEmpty(ip) ? "" : ip.ToString()!, SqlDbType.NVarChar));
                                    hashtable.Add("@crt_no", new StructureSQLParameter(no, SqlDbType.NVarChar));
                                    hashtable.Add("@crt_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                    hashtable.Add("@crt_ip", new StructureSQLParameter(string.IsNullOrEmpty(ip) ? "" : ip.ToString()!, SqlDbType.NVarChar));
                                    int upResult = dBController.DbExecuteNonQuery(upSql, hashtable, sqlConnection, sqlTransaction);

                                    if (upResult > 0)
                                        sqlTransaction.Commit();
                                }
                                else
                                {
                                    string upSql = @" 
                                      INSERT INTO [agttaftotherproduct]
                                           ([top_otherno]
                                            ,[top_classserno]
                                            ,[top_othername]
                                            ,[top_otherpurpose]
                                            ,[top_factoryname]
                                            ,[top_companyname]
                                            ,[top_componentname]
                                            ,[top_componentquality]
                                            ,[top_objectname]
                                            ,[top_taftstate]
                                            ,[top_taftdate]
                                                    ,[crt_no]
                                                    ,[crt_date]
                                                    ,[crt_ip])
                                     VALUES
                                           (@top_otherno
                                           ,@top_classserno
                                           ,@top_othername
                                           ,@top_otherpurpose
                                           ,@top_factoryname
                                           ,@top_companyname
                                           ,@top_componentname
                                           ,@top_componentquality
                                           ,@top_objectname
                                           ,@top_taftstate
                                           ,@top_taftdate
                                               ,@crt_no
                                               ,@crt_date
                                               ,@crt_ip)
                                        ";
                                    hashtable.Clear();
                                    hashtable.Add("@top_otherno", new StructureSQLParameter(top_otherno, SqlDbType.Int));
                                    hashtable.Add("@top_classserno", new StructureSQLParameter(Class_SerNo, SqlDbType.Int));

                                    hashtable.Add("@top_othername", new StructureSQLParameter(dataRow["Other_Name"].ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@top_otherpurpose", new StructureSQLParameter(dataRow["Other_Purpose"].ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@top_factoryname", new StructureSQLParameter(dataRow["Factory_Name"].ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@top_companyname", new StructureSQLParameter(dataRow["Company_Name"].ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@top_componentname", new StructureSQLParameter(dataRow["Component_Name"].ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@top_componentquality", new StructureSQLParameter(dataRow["Component_Quality"].ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@top_objectname", new StructureSQLParameter(dataRow["Object_Name"].ToString(), SqlDbType.NVarChar));

                                    hashtable.Add("@top_taftstate", new StructureSQLParameter("0", SqlDbType.NVarChar));
                                    hashtable.Add("@top_taftdate", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                    hashtable.Add("@crt_no", new StructureSQLParameter(no, SqlDbType.NVarChar));
                                    hashtable.Add("@crt_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                    hashtable.Add("@crt_ip", new StructureSQLParameter(string.IsNullOrEmpty(ip) ? "" : ip.ToString()!, SqlDbType.NVarChar));
                                    int upResult = dBController.DbExecuteNonQuery(upSql, hashtable, sqlConnection, sqlTransaction);

                                    if (upResult > 0)
                                        sqlTransaction.Commit();
                                }
                            }
                            catch (Exception ex)
                            {
                                sqlTransaction.Rollback();
                                resultMsg.Add("status", "error");
                                resultMsg.Add("message", ex.ToString());
                                return resultMsg;
                            }
                        }
                    }
                    resultData.ImportRow(dataRow);
                }
            }
            else /*xmlResult.Result == "0"*/
            {
                resultMsg.Add("status", "error");
                //resultMsg = "呼叫介接資料失敗，錯誤訊息：" + xmlResult.ErrorMsg;
            }
            #endregion
            return resultMsg;
        }
        #endregion

        #region 作業內容(TARI_TAFT_TASK)
        public static Dictionary<string, string> GetWork(string Crop_ID, string no, string ip)
        {
            Dictionary<string, string> resultMsg = new Dictionary<string, string>();
            //string resultMsg = "";
            ResumeRecordServicePortTypeClient service = new ResumeRecordServicePortTypeClient(ResumeRecordServicePortTypeClient.EndpointConfiguration.ResumeRecordServiceHttpsSoap11Endpoint);
            //EaftWebService.ResumeRecordService service = new EaftWebService.ResumeRecordService();
            //ServicePointManager.ServerCertificateValidationCallback = delegate { return true; };
            //ServicePointManager.SecurityProtocol = SecurityProtocolType.Tls12;
            string xmlString = "";
            xmlString = service.GetCropOperationAsync(Crop_ID).Result.@return;
            EaftModel.CropOperation xmlResult = EaftFunction.Deserialize<EaftModel.CropOperation>(xmlString);
            xmlResult.TableName = "TARI_TAFT_TASK";
            //刪除此次更新同Crop_ID的資料
            xmlResult.UpdataSql = " and Crop_ID = '" + Crop_ID + "'";
            //Key
            EaftModel.CropOperationRow classBreedRow = new EaftModel.CropOperationRow();
            PropertyInfo[] properties = classBreedRow.GetType().GetProperties();
            foreach (PropertyInfo property in properties)
            {
                var attribute = Attribute.GetCustomAttribute(property, typeof(KeyAttribute)) as KeyAttribute;
                if (attribute != null)
                    xmlResult.KeyList.Add(property.Name);
            }
            #region 介接固定(轉類型、新增資料庫)
            //判斷介接資料是否成功，成功則新增至資料庫
            if (xmlResult.Result == "1")
            {
                if (xmlResult.Rows == null)
                {
                    resultMsg.Add("status", "error");
                    //resultMsg = "介接查無資料";
                    return resultMsg;
                }
                DBController dBController = new DBController();
                Hashtable hashtable = new Hashtable();
                //DataTable dataTable = EaftFunction.ToDataTable(xmlResult.Rows.ListRows);
                //DataTable resultData = dataTable.Clone();

                string _sql = @" 
                    UPDATE [agttaftopoperation]
                    SET [tt_taftstate] = @tt_taftstate
                        ,[tt_taftdate] = @tt_taftdate
                        ,[upd_no] = @upd_no
                        ,[upd_date] = @upd_date
                        ,[upd_ip] = @upd_ip
                                            ,[crt_no] = @crt_no
                                            ,[crt_date] = @crt_date
                                            ,[crt_ip] = @crt_ip
                    WHERE 1=1
                    AND tt_cropid  = @tt_cropid;
                ";
                hashtable.Clear();
                hashtable.Add("@tt_cropid", new StructureSQLParameter(Crop_ID, SqlDbType.NVarChar));

                hashtable.Add("@tt_taftstate", new StructureSQLParameter("1", SqlDbType.NVarChar));
                hashtable.Add("@tt_taftdate", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                hashtable.Add("@upd_no", new StructureSQLParameter(no, SqlDbType.NVarChar));
                hashtable.Add("@upd_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                hashtable.Add("@upd_ip", new StructureSQLParameter(string.IsNullOrEmpty(ip) ? "" : ip.ToString()!, SqlDbType.NVarChar));
                hashtable.Add("@crt_no", new StructureSQLParameter(no, SqlDbType.NVarChar));
                hashtable.Add("@crt_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                hashtable.Add("@crt_ip", new StructureSQLParameter(string.IsNullOrEmpty(ip) ? "" : ip.ToString()!, SqlDbType.NVarChar));
                int _result = dBController.DbExecuteNonQuery(_sql, hashtable);

                foreach (var dataRow in xmlResult.Rows.ListRows)
                {
                    string connectionString = dBController.ConnStr;
                    using (SqlConnection sqlConnection = new SqlConnection(connectionString))
                    {
                        sqlConnection.Open();
                        using (var sqlTransaction = sqlConnection.BeginTransaction(IsolationLevel.ReadCommitted))
                        {
                            try
                            {
                                string sql = @" SELECT COUNT(1) AS COUNT
                                    FROM agttaftopoperation
                                    WHERE 1=1
                                    AND tt_operationid  = @tt_operationid
                                    AND tt_cropid  = @tt_cropid;";

                                hashtable.Clear();
                                hashtable.Add("@tt_operationid", new StructureSQLParameter(dataRow.Operation_ID.ToString(), SqlDbType.NVarChar));
                                hashtable.Add("@tt_cropid", new StructureSQLParameter(Crop_ID, SqlDbType.NVarChar));
                                DataTable dt = dBController.FillDataTable(sql, hashtable);

                                if (dt.Rows.Count > 0 && dt.Rows[0]["COUNT"].ToString() != "0")
                                {
                                    string upSql = @" 
                                        UPDATE [agttaftopoperation]
                                           SET [tt_operationname] = @tt_operationname
                                              ,[tt_operationtypeid] = @tt_operationtypeid
                                              ,[tt_operationtypename] = @tt_operationtypename
                                              ,[tt_pest] = @tt_pest
                                              ,[tt_fert] = @tt_fert
                                              ,[tt_other] = @tt_other
                                              ,[tt_organic] = @tt_organic
                                              ,[tt_taftstate] = @tt_taftstate
                                              ,[tt_taftdate] = @tt_taftdate
                                              ,[upd_no] = @upd_no
                                              ,[upd_date] = @upd_date
                                              ,[upd_ip] = @upd_ip
                                            ,[crt_no] = @crt_no
                                            ,[crt_date] = @crt_date
                                            ,[crt_ip] = @crt_ip
                                         WHERE 1=1
                                            AND tt_operationid  = @tt_operationid
                                            AND tt_cropid  = @tt_cropid;";
                                    hashtable.Clear();
                                    hashtable.Add("@tt_operationid", new StructureSQLParameter(dataRow.Operation_ID.ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@tt_cropid", new StructureSQLParameter(Crop_ID, SqlDbType.NVarChar));

                                    hashtable.Add("@tt_operationname", new StructureSQLParameter(dataRow.Operation_Name.ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@tt_operationtypeid", new StructureSQLParameter(dataRow.OperationType_ID.ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@tt_operationtypename", new StructureSQLParameter(dataRow.OperationType_Name.ToString(), SqlDbType.NVarChar));

                                    int.TryParse(dataRow.Pest.ToString(), out int tt_pest);
                                    hashtable.Add("@tt_pest", new StructureSQLParameter(tt_pest, SqlDbType.Bit));
                                    int.TryParse(dataRow.Fert.ToString(), out int tt_fert);
                                    hashtable.Add("@tt_fert", new StructureSQLParameter(tt_fert, SqlDbType.Bit));
                                    int.TryParse(dataRow.Other.ToString(), out int tt_other);
                                    hashtable.Add("@tt_other", new StructureSQLParameter(tt_other, SqlDbType.Bit));
                                    int.TryParse(dataRow.Organic.ToString(), out int tt_organic);
                                    hashtable.Add("@tt_organic", new StructureSQLParameter(tt_organic, SqlDbType.Bit));

                                    hashtable.Add("@tt_taftstate", new StructureSQLParameter("0", SqlDbType.NVarChar));
                                    hashtable.Add("@tt_taftdate", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                    hashtable.Add("@upd_no", new StructureSQLParameter(no, SqlDbType.NVarChar));
                                    hashtable.Add("@upd_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                    hashtable.Add("@upd_ip", new StructureSQLParameter(string.IsNullOrEmpty(ip) ? "" : ip.ToString()!, SqlDbType.NVarChar));
                                    hashtable.Add("@crt_no", new StructureSQLParameter(no, SqlDbType.NVarChar));
                                    hashtable.Add("@crt_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                    hashtable.Add("@crt_ip", new StructureSQLParameter(string.IsNullOrEmpty(ip) ? "" : ip.ToString()!, SqlDbType.NVarChar));
                                    int upResult = dBController.DbExecuteNonQuery(upSql, hashtable, sqlConnection, sqlTransaction);

                                    if (upResult > 0)
                                        sqlTransaction.Commit();
                                }
                                else
                                {
                                    string upSql = @" 
                                      INSERT INTO [agttaftopoperation]
                                           ([tt_cropid]
                                           ,[tt_operationid]
                                           ,[tt_operationname]
                                           ,[tt_operationtypeid]
                                           ,[tt_operationtypename]
                                           ,[tt_pest]
                                           ,[tt_fert]
                                           ,[tt_other]
                                           ,[tt_organic]
                                           ,[tt_taftstate]
                                           ,[tt_taftdate]
                                                    ,[crt_no]
                                                    ,[crt_date]
                                                    ,[crt_ip])
                                     VALUES
                                           (@top_otherno
                                           ,@top_classserno
                                           ,@top_othername
                                           ,@top_otherpurpose
                                           ,@top_factoryname
                                           ,@top_companyname
                                           ,@top_componentname
                                           ,@top_componentquality
                                           ,@top_objectname
                                           ,@top_taftstate
                                           ,@top_taftdate
                                               ,@crt_no
                                               ,@crt_date
                                               ,@crt_ip)
                                        ";
                                    hashtable.Clear();
                                    hashtable.Add("@tt_operationid", new StructureSQLParameter(dataRow.Operation_ID.ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@tt_cropid", new StructureSQLParameter(Crop_ID, SqlDbType.NVarChar));

                                    hashtable.Add("@tt_operationname", new StructureSQLParameter(dataRow.Operation_Name.ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@tt_operationtypeid", new StructureSQLParameter(dataRow.OperationType_ID.ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@tt_operationtypename", new StructureSQLParameter(dataRow.OperationType_Name.ToString(), SqlDbType.NVarChar));

                                    int.TryParse(dataRow.Pest.ToString(), out int tt_pest);
                                    hashtable.Add("@tt_pest", new StructureSQLParameter(tt_pest, SqlDbType.Bit));
                                    int.TryParse(dataRow.Fert.ToString(), out int tt_fert);
                                    hashtable.Add("@tt_fert", new StructureSQLParameter(tt_fert, SqlDbType.Bit));
                                    int.TryParse(dataRow.Other.ToString(), out int tt_other);
                                    hashtable.Add("@tt_other", new StructureSQLParameter(tt_other, SqlDbType.Bit));
                                    int.TryParse(dataRow.Organic.ToString(), out int tt_organic);
                                    hashtable.Add("@tt_organic", new StructureSQLParameter(tt_organic, SqlDbType.Bit));

                                    hashtable.Add("@tt_taftstate", new StructureSQLParameter("0", SqlDbType.NVarChar));
                                    hashtable.Add("@tt_taftdate", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                    hashtable.Add("@crt_no", new StructureSQLParameter(no, SqlDbType.NVarChar));
                                    hashtable.Add("@crt_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                    hashtable.Add("@crt_ip", new StructureSQLParameter(string.IsNullOrEmpty(ip) ? "" : ip.ToString()!, SqlDbType.NVarChar));
                                    int upResult = dBController.DbExecuteNonQuery(upSql, hashtable, sqlConnection, sqlTransaction);

                                    if (upResult > 0)
                                        sqlTransaction.Commit();
                                }
                            }
                            catch (Exception ex)
                            {
                                sqlTransaction.Rollback();
                                resultMsg.Add("status", "error");
                                resultMsg.Add("message", ex.ToString());
                                return resultMsg;
                            }
                        }
                    }
                }
            }
            else /*xmlResult.Result == "0"*/
            {
                resultMsg.Add("status", "error");
                //resultMsg = "呼叫介接資料失敗，錯誤訊息：" + xmlResult.ErrorMsg;
            }
            #endregion
            return resultMsg;
        }
        #endregion

        #region 栽培批次(TARI_TAFT_RESUME)
        public static Dictionary<string, string> GetResume(string token, int year, int Farmer_No, int ResumeState, string no, string ip, string cmp)
        {
            Hashtable l_ht = new Hashtable();
            DBController l_dbc = new DBController("UseDB");
            DbConnection l_con = l_dbc.NewConnection();
            DbTransaction l_tran = l_con.BeginTransaction();
            Dictionary<string, string> resultMsg = new Dictionary<string, string>();
            //string resultMsg = "";
            ResumeRecordServicePortTypeClient service = new ResumeRecordServicePortTypeClient(ResumeRecordServicePortTypeClient.EndpointConfiguration.ResumeRecordServiceHttpsSoap11Endpoint);
            //EaftWebService.ResumeRecordService service = new EaftWebService.ResumeRecordService();
            string xmlString = @"<?xml version=""1.0"" encoding=""UTF - 8""?><ROOT><RESULT>1</RESULT><ROWS><ROW><Resume_No><![CDATA[484112]]></Resume_No><Record_State><![CDATA[2]]></Record_State><Trace_Code><![CDATA[131584220036]]></Trace_Code><Class_SerNo><![CDATA[2757]]></Class_SerNo><Farmer_No><![CDATA[29825]]></Farmer_No><Batch_No><![CDATA[0]]></Batch_No><Batch_Year><![CDATA[111]]></Batch_Year><Batch_Period><![CDATA[0]]></Batch_Period><Crop_ID><![CDATA[11101]]></Crop_ID><Breed_No><![CDATA[22633]]></Breed_No><SubProductCode><![CDATA[1110101]]></SubProductCode><SeedSource><![CDATA[]]></SeedSource><Other_State><![CDATA[0]]></Other_State><Other_No><![CDATA[]]></Other_No><VersionNo><![CDATA[2022-08-11 22:45:09]]></VersionNo><Resume_Lands><Resume_Land><FLand_No><![CDATA[121027]]></FLand_No><Use_Area><![CDATA[0.329100]]></Use_Area><Land_Regions><Land_Region><LandRegionNo><![CDATA[24306]]></LandRegionNo><RegionName><![CDATA[a]]></RegionName></Land_Region></Land_Regions></Resume_Land><Resume_Land><FLand_No><![CDATA[124745]]></FLand_No><Use_Area><![CDATA[0.124600]]></Use_Area><Land_Regions><Land_Region><LandRegionNo><![CDATA[24312]]></LandRegionNo><RegionName><![CDATA[a]]></RegionName></Land_Region></Land_Regions></Resume_Land><Resume_Land><FLand_No><![CDATA[124746]]></FLand_No><Use_Area><![CDATA[0.075000]]></Use_Area><Land_Regions><Land_Region><LandRegionNo><![CDATA[24313]]></LandRegionNo><RegionName><![CDATA[a]]></RegionName></Land_Region></Land_Regions></Resume_Land><Resume_Land><FLand_No><![CDATA[124757]]></FLand_No><Use_Area><![CDATA[0.229900]]></Use_Area><Land_Regions><Land_Region><LandRegionNo><![CDATA[24307]]></LandRegionNo><RegionName><![CDATA[a]]></RegionName></Land_Region></Land_Regions></Resume_Land><Resume_Land><FLand_No><![CDATA[142676]]></FLand_No><Use_Area><![CDATA[0.137700]]></Use_Area><Land_Regions><Land_Region><LandRegionNo><![CDATA[24317]]></LandRegionNo><RegionName><![CDATA[a]]></RegionName></Land_Region></Land_Regions></Resume_Land><Resume_Land><FLand_No><![CDATA[142677]]></FLand_No><Use_Area><![CDATA[0.216100]]></Use_Area><Land_Regions><Land_Region><LandRegionNo><![CDATA[24318]]></LandRegionNo><RegionName><![CDATA[a]]></RegionName></Land_Region></Land_Regions></Resume_Land><Resume_Land><FLand_No><![CDATA[142678]]></FLand_No><Use_Area><![CDATA[0.114800]]></Use_Area><Land_Regions><Land_Region><LandRegionNo><![CDATA[24319]]></LandRegionNo><RegionName><![CDATA[a]]></RegionName></Land_Region></Land_Regions></Resume_Land><Resume_Land><FLand_No><![CDATA[142679]]></FLand_No><Use_Area><![CDATA[0.141900]]></Use_Area><Land_Regions><Land_Region><LandRegionNo><![CDATA[24320]]></LandRegionNo><RegionName><![CDATA[a]]></RegionName></Land_Region></Land_Regions></Resume_Land><Resume_Land><FLand_No><![CDATA[142680]]></FLand_No><Use_Area><![CDATA[0.123600]]></Use_Area><Land_Regions><Land_Region><LandRegionNo><![CDATA[24321]]></LandRegionNo><RegionName><![CDATA[a]]></RegionName></Land_Region></Land_Regions></Resume_Land><Resume_Land><FLand_No><![CDATA[142681]]></FLand_No><Use_Area><![CDATA[0.437500]]></Use_Area><Land_Regions><Land_Region><LandRegionNo><![CDATA[24322]]></LandRegionNo><RegionName><![CDATA[a]]></RegionName></Land_Region></Land_Regions></Resume_Land><Resume_Land><FLand_No><![CDATA[147733]]></FLand_No><Use_Area><![CDATA[0.081600]]></Use_Area><Land_Regions><Land_Region><LandRegionNo><![CDATA[24324]]></LandRegionNo><RegionName><![CDATA[a]]></RegionName></Land_Region></Land_Regions></Resume_Land><Resume_Land><FLand_No><![CDATA[153674]]></FLand_No><Use_Area><![CDATA[0.179100]]></Use_Area><Land_Regions><Land_Region><LandRegionNo><![CDATA[24323]]></LandRegionNo><RegionName><![CDATA[a]]></RegionName></Land_Region></Land_Regions></Resume_Land><Resume_Land><FLand_No><![CDATA[153702]]></FLand_No><Use_Area><![CDATA[0.409000]]></Use_Area><Land_Regions><Land_Region><LandRegionNo><![CDATA[24311]]></LandRegionNo><RegionName><![CDATA[a]]></RegionName></Land_Region></Land_Regions></Resume_Land><Resume_Land><FLand_No><![CDATA[170393]]></FLand_No><Use_Area><![CDATA[0.131800]]></Use_Area><Land_Regions><Land_Region><LandRegionNo><![CDATA[24314]]></LandRegionNo><RegionName><![CDATA[a]]></RegionName></Land_Region></Land_Regions></Resume_Land><Resume_Land><FLand_No><![CDATA[170394]]></FLand_No><Use_Area><![CDATA[0.307700]]></Use_Area><Land_Regions><Land_Region><LandRegionNo><![CDATA[24316]]></LandRegionNo><RegionName><![CDATA[a]]></RegionName></Land_Region></Land_Regions></Resume_Land><Resume_Land><FLand_No><![CDATA[196560]]></FLand_No><Use_Area><![CDATA[0.136300]]></Use_Area><Land_Regions><Land_Region><LandRegionNo><![CDATA[24309]]></LandRegionNo><RegionName><![CDATA[a]]></RegionName></Land_Region></Land_Regions></Resume_Land><Resume_Land><FLand_No><![CDATA[196561]]></FLand_No><Use_Area><![CDATA[0.075300]]></Use_Area><Land_Regions><Land_Region><LandRegionNo><![CDATA[24310]]></LandRegionNo><RegionName><![CDATA[a]]></RegionName></Land_Region></Land_Regions></Resume_Land><Resume_Land><FLand_No><![CDATA[196562]]></FLand_No><Use_Area><![CDATA[0.131800]]></Use_Area><Land_Regions><Land_Region><LandRegionNo><![CDATA[24315]]></LandRegionNo><RegionName><![CDATA[a]]></RegionName></Land_Region></Land_Regions></Resume_Land><Resume_Land><FLand_No><![CDATA[226131]]></FLand_No><Use_Area><![CDATA[0.214500]]></Use_Area><Land_Regions><Land_Region><LandRegionNo><![CDATA[24357]]></LandRegionNo><RegionName><![CDATA[a]]></RegionName></Land_Region></Land_Regions></Resume_Land><Resume_Land><FLand_No><![CDATA[226143]]></FLand_No><Use_Area><![CDATA[0.368400]]></Use_Area><Land_Regions><Land_Region><LandRegionNo><![CDATA[33993]]></LandRegionNo><RegionName><![CDATA[a]]></RegionName></Land_Region></Land_Regions></Resume_Land><Resume_Land><FLand_No><![CDATA[411062]]></FLand_No><Use_Area><![CDATA[0.005200]]></Use_Area><Land_Regions><Land_Region><LandRegionNo><![CDATA[48264]]></LandRegionNo><RegionName><![CDATA[a]]></RegionName></Land_Region></Land_Regions></Resume_Land><Resume_Land><FLand_No><![CDATA[411063]]></FLand_No><Use_Area><![CDATA[0.031300]]></Use_Area><Land_Regions><Land_Region><LandRegionNo><![CDATA[48265]]></LandRegionNo><RegionName><![CDATA[a]]></RegionName></Land_Region></Land_Regions></Resume_Land></Resume_Lands><HarvestSumQty><![CDATA[12000.00]]></HarvestSumQty></ROW><ROW><Resume_No><![CDATA[530354]]></Resume_No><Record_State><![CDATA[2]]></Record_State><Trace_Code><![CDATA[131584220043]]></Trace_Code><Class_SerNo><![CDATA[2757]]></Class_SerNo><Farmer_No><![CDATA[29825]]></Farmer_No><Batch_No><![CDATA[0]]></Batch_No><Batch_Year><![CDATA[111]]></Batch_Year><Batch_Period><![CDATA[0]]></Batch_Period><Crop_ID><![CDATA[11101]]></Crop_ID><Breed_No><![CDATA[22633]]></Breed_No><SubProductCode><![CDATA[1110102]]></SubProductCode><SeedSource><![CDATA[]]></SeedSource><Other_State><![CDATA[0]]></Other_State><Other_No><![CDATA[]]></Other_No><VersionNo><![CDATA[2023-02-17 09:37:57]]></VersionNo><Resume_Lands><Resume_Land><FLand_No><![CDATA[121027]]></FLand_No><Use_Area><![CDATA[0.329100]]></Use_Area><Land_Regions><Land_Region><LandRegionNo><![CDATA[24306]]></LandRegionNo><RegionName><![CDATA[a]]></RegionName></Land_Region></Land_Regions></Resume_Land><Resume_Land><FLand_No><![CDATA[124745]]></FLand_No><Use_Area><![CDATA[0.124600]]></Use_Area><Land_Regions><Land_Region><LandRegionNo><![CDATA[24312]]></LandRegionNo><RegionName><![CDATA[a]]></RegionName></Land_Region></Land_Regions></Resume_Land><Resume_Land><FLand_No><![CDATA[124746]]></FLand_No><Use_Area><![CDATA[0.075000]]></Use_Area><Land_Regions><Land_Region><LandRegionNo><![CDATA[24313]]></LandRegionNo><RegionName><![CDATA[a]]></RegionName></Land_Region></Land_Regions></Resume_Land><Resume_Land><FLand_No><![CDATA[124757]]></FLand_No><Use_Area><![CDATA[0.229900]]></Use_Area><Land_Regions><Land_Region><LandRegionNo><![CDATA[24307]]></LandRegionNo><RegionName><![CDATA[a]]></RegionName></Land_Region></Land_Regions></Resume_Land><Resume_Land><FLand_No><![CDATA[142676]]></FLand_No><Use_Area><![CDATA[0.137700]]></Use_Area><Land_Regions><Land_Region><LandRegionNo><![CDATA[24317]]></LandRegionNo><RegionName><![CDATA[a]]></RegionName></Land_Region></Land_Regions></Resume_Land><Resume_Land><FLand_No><![CDATA[142677]]></FLand_No><Use_Area><![CDATA[0.216100]]></Use_Area><Land_Regions><Land_Region><LandRegionNo><![CDATA[24318]]></LandRegionNo><RegionName><![CDATA[a]]></RegionName></Land_Region></Land_Regions></Resume_Land><Resume_Land><FLand_No><![CDATA[142678]]></FLand_No><Use_Area><![CDATA[0.114800]]></Use_Area><Land_Regions><Land_Region><LandRegionNo><![CDATA[24319]]></LandRegionNo><RegionName><![CDATA[a]]></RegionName></Land_Region></Land_Regions></Resume_Land><Resume_Land><FLand_No><![CDATA[142679]]></FLand_No><Use_Area><![CDATA[0.141900]]></Use_Area><Land_Regions><Land_Region><LandRegionNo><![CDATA[24320]]></LandRegionNo><RegionName><![CDATA[a]]></RegionName></Land_Region></Land_Regions></Resume_Land><Resume_Land><FLand_No><![CDATA[142680]]></FLand_No><Use_Area><![CDATA[0.123600]]></Use_Area><Land_Regions><Land_Region><LandRegionNo><![CDATA[24321]]></LandRegionNo><RegionName><![CDATA[a]]></RegionName></Land_Region></Land_Regions></Resume_Land><Resume_Land><FLand_No><![CDATA[142681]]></FLand_No><Use_Area><![CDATA[0.437500]]></Use_Area><Land_Regions><Land_Region><LandRegionNo><![CDATA[24322]]></LandRegionNo><RegionName><![CDATA[a]]></RegionName></Land_Region></Land_Regions></Resume_Land><Resume_Land><FLand_No><![CDATA[147733]]></FLand_No><Use_Area><![CDATA[0.081600]]></Use_Area><Land_Regions><Land_Region><LandRegionNo><![CDATA[24324]]></LandRegionNo><RegionName><![CDATA[a]]></RegionName></Land_Region></Land_Regions></Resume_Land><Resume_Land><FLand_No><![CDATA[153674]]></FLand_No><Use_Area><![CDATA[0.179100]]></Use_Area><Land_Regions><Land_Region><LandRegionNo><![CDATA[24323]]></LandRegionNo><RegionName><![CDATA[a]]></RegionName></Land_Region></Land_Regions></Resume_Land><Resume_Land><FLand_No><![CDATA[153702]]></FLand_No><Use_Area><![CDATA[0.409000]]></Use_Area><Land_Regions><Land_Region><LandRegionNo><![CDATA[24311]]></LandRegionNo><RegionName><![CDATA[a]]></RegionName></Land_Region></Land_Regions></Resume_Land><Resume_Land><FLand_No><![CDATA[170393]]></FLand_No><Use_Area><![CDATA[0.131800]]></Use_Area><Land_Regions><Land_Region><LandRegionNo><![CDATA[24314]]></LandRegionNo><RegionName><![CDATA[a]]></RegionName></Land_Region></Land_Regions></Resume_Land><Resume_Land><FLand_No><![CDATA[170394]]></FLand_No><Use_Area><![CDATA[0.307700]]></Use_Area><Land_Regions><Land_Region><LandRegionNo><![CDATA[24316]]></LandRegionNo><RegionName><![CDATA[a]]></RegionName></Land_Region></Land_Regions></Resume_Land><Resume_Land><FLand_No><![CDATA[196560]]></FLand_No><Use_Area><![CDATA[0.136300]]></Use_Area><Land_Regions><Land_Region><LandRegionNo><![CDATA[24309]]></LandRegionNo><RegionName><![CDATA[a]]></RegionName></Land_Region></Land_Regions></Resume_Land><Resume_Land><FLand_No><![CDATA[196561]]></FLand_No><Use_Area><![CDATA[0.075300]]></Use_Area><Land_Regions><Land_Region><LandRegionNo><![CDATA[24310]]></LandRegionNo><RegionName><![CDATA[a]]></RegionName></Land_Region></Land_Regions></Resume_Land><Resume_Land><FLand_No><![CDATA[196562]]></FLand_No><Use_Area><![CDATA[0.131800]]></Use_Area><Land_Regions><Land_Region><LandRegionNo><![CDATA[24315]]></LandRegionNo><RegionName><![CDATA[a]]></RegionName></Land_Region></Land_Regions></Resume_Land><Resume_Land><FLand_No><![CDATA[226131]]></FLand_No><Use_Area><![CDATA[0.214500]]></Use_Area><Land_Regions><Land_Region><LandRegionNo><![CDATA[24357]]></LandRegionNo><RegionName><![CDATA[a]]></RegionName></Land_Region></Land_Regions></Resume_Land><Resume_Land><FLand_No><![CDATA[226143]]></FLand_No><Use_Area><![CDATA[0.368400]]></Use_Area><Land_Regions><Land_Region><LandRegionNo><![CDATA[33993]]></LandRegionNo><RegionName><![CDATA[a]]></RegionName></Land_Region></Land_Regions></Resume_Land><Resume_Land><FLand_No><![CDATA[411062]]></FLand_No><Use_Area><![CDATA[0.005200]]></Use_Area><Land_Regions><Land_Region><LandRegionNo><![CDATA[48264]]></LandRegionNo><RegionName><![CDATA[a]]></RegionName></Land_Region></Land_Regions></Resume_Land><Resume_Land><FLand_No><![CDATA[411063]]></FLand_No><Use_Area><![CDATA[0.031300]]></Use_Area><Land_Regions><Land_Region><LandRegionNo><![CDATA[48265]]></LandRegionNo><RegionName><![CDATA[a]]></RegionName></Land_Region></Land_Regions></Resume_Land></Resume_Lands><HarvestSumQty><![CDATA[10800.00]]></HarvestSumQty></ROW></ROWS></ROOT>";
            xmlString = service.GetResumeAsync(token, year, Farmer_No, ResumeState).Result.@return;
            EaftModel.Resume xmlResult = EaftFunction.Deserialize<EaftModel.Resume>(xmlString);


            xmlResult.TableName = "TARI_TAFT_RESUME";
            //刪除此次更新同Farmer_No的資料
            xmlResult.UpdataSql = " and Farmer_No = '" + Farmer_No + "'";
            //Key
            EaftModel.ResumeRow classBreedRow = new EaftModel.ResumeRow();
            PropertyInfo[] properties = classBreedRow.GetType().GetProperties();
            foreach (PropertyInfo property in properties)
            {
                var attribute = Attribute.GetCustomAttribute(property, typeof(KeyAttribute)) as KeyAttribute;
                if (attribute != null)
                    xmlResult.KeyList.Add(property.Name);
            }
            #region 介接固定(轉類型、新增資料庫)
            //判斷介接資料是否成功，成功則新增至資料庫
            if (xmlResult.Result == "1")
            {
                if (xmlResult.Rows == null)
                {
                    resultMsg.Add("status", "error");
                    resultMsg.Add("message", "呼叫介接成功，但無資料。");
                    //resultMsg = "error介接查無資料";
                    return resultMsg;
                }

                DBController dBController = new DBController();
                Hashtable hashtable = new Hashtable();

                string _sql = @" 
                    UPDATE [agttaftresumem]
                    SET [trm_taftstate] = @trm_taftstate
                        ,[trm_taftdate] = @trm_taftdate
                        ,[upd_no] = @upd_no
                        ,[upd_date] = @upd_date
                        ,[upd_ip] = @upd_ip
                                            ,[crt_no] = @crt_no
                                            ,[crt_date] = @crt_date
                                            ,[crt_ip] = @crt_ip
                    WHERE 1=1
                    AND trm_farmerno  = @trm_farmerno;
                ";
                hashtable.Clear();
                hashtable.Add("@trm_farmerno", new StructureSQLParameter(Farmer_No, SqlDbType.Int));

                hashtable.Add("@trm_taftstate", new StructureSQLParameter("1", SqlDbType.NVarChar));
                hashtable.Add("@trm_taftdate", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                hashtable.Add("@upd_no", new StructureSQLParameter(no, SqlDbType.NVarChar));
                hashtable.Add("@upd_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                hashtable.Add("@upd_ip", new StructureSQLParameter(string.IsNullOrEmpty(ip) ? "" : ip.ToString()!, SqlDbType.NVarChar));
                hashtable.Add("@crt_no", new StructureSQLParameter(no, SqlDbType.NVarChar));
                hashtable.Add("@crt_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                hashtable.Add("@crt_ip", new StructureSQLParameter(string.IsNullOrEmpty(ip) ? "" : ip.ToString()!, SqlDbType.NVarChar));
                int _result = dBController.DbExecuteNonQuery(_sql, hashtable);

                foreach (var ListRow in xmlResult.Rows.ListRows)
                {
                    string connectionString = dBController.ConnStr;
                    using (SqlConnection sqlConnection = new SqlConnection(connectionString))
                    {
                        sqlConnection.Open();
                        using (var sqlTransaction = sqlConnection.BeginTransaction(IsolationLevel.ReadCommitted))
                        {
                            try
                            {
                                string sql = @" SELECT COUNT(1) AS COUNT
                                    FROM agttaftresumem
                                    WHERE 1=1
                                    AND trm_resumeno  = @trm_resumeno
                                    AND trm_farmerno  = @trm_farmerno; ";

                                hashtable.Clear();
                                int.TryParse(ListRow.Resume_No.ToString(), out int trm_resumeno);
                                hashtable.Add("@trm_resumeno", new StructureSQLParameter(trm_resumeno, SqlDbType.Int));
                                hashtable.Add("@trm_farmerno", new StructureSQLParameter(Farmer_No, SqlDbType.Int));
                                DataTable dt = dBController.FillDataTable(sql, hashtable);

                                if (dt.Rows.Count > 0 && dt.Rows[0]["COUNT"].ToString() != "0")
                                {
                                    string upSql = @" 
                                        UPDATE [agttaftresumem]
                                        SET [trm_resumename] = @trm_resumename
                                            ,[trm_recordstate] = @trm_recordstate
                                            ,[trm_tracecode] = @trm_tracecode
                                            ,[trm_classserno] = @trm_classserno
                                            ,[trm_batchyear] = @trm_batchyear
                                            ,[trm_cropid] = @trm_cropid
                                            ,[trm_breedno] = @trm_breedno
                                            ,[trm_flandno] = @trm_flandno
                                            ,[trm_usearea] = @trm_usearea
                                            ,[trm_taftstate] = @trm_taftstate
                                            ,[trm_taftdate] = @trm_taftdate
                                            ,[trm_subproductcode] = @trm_subproductcode
                                            ,[trm_versionno] = @trm_versionno
                                            ,[trm_harvestsumqty] = @trm_harvestsumqty
                                            ,[upd_no] = @upd_no
                                            ,[upd_date] = @upd_date
                                            ,[upd_ip] = @upd_ip
                                            ,[crt_no] = @crt_no
                                            ,[crt_date] = @crt_date
                                            ,[crt_ip] = @crt_ip
                                        WHERE 1=1
                                        AND trm_resumeno  = @trm_resumeno
                                        AND trm_farmerno  = @trm_farmerno;
                                    ";
                                    hashtable.Clear();
                                    hashtable.Add("@trm_resumeno", new StructureSQLParameter(trm_resumeno, SqlDbType.Int));
                                    hashtable.Add("@trm_farmerno", new StructureSQLParameter(Farmer_No, SqlDbType.Int));

                                    hashtable.Add("@trm_resumename", new StructureSQLParameter(ListRow.Resume_Name ?? "", SqlDbType.NVarChar));
                                    hashtable.Add("@trm_recordstate", new StructureSQLParameter(ListRow.Record_State, SqlDbType.Int));
                                    hashtable.Add("@trm_tracecode", new StructureSQLParameter(ListRow.Trace_Code.ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@trm_classserno", new StructureSQLParameter(ListRow.Class_SerNo, SqlDbType.Int));
                                    hashtable.Add("@trm_batchyear", new StructureSQLParameter(ListRow.Batch_Year, SqlDbType.Int));
                                    hashtable.Add("@trm_cropid", new StructureSQLParameter(ListRow.Crop_ID, SqlDbType.NVarChar));
                                    hashtable.Add("@trm_breedno", new StructureSQLParameter(ListRow.Breed_No, SqlDbType.Int));
                                    hashtable.Add("@trm_flandno", new StructureSQLParameter(ListRow.FLand_No, SqlDbType.NVarChar));
                                    hashtable.Add("@trm_usearea", new StructureSQLParameter(ListRow.Use_Area, SqlDbType.NVarChar));
                                    hashtable.Add("@trm_subproductcode", new StructureSQLParameter(ListRow.Sub_Product_Code, SqlDbType.NVarChar));
                                    hashtable.Add("@trm_versionno", new StructureSQLParameter(ListRow.VersionNo, SqlDbType.NVarChar));
                                    hashtable.Add("@trm_harvestsumqty", new StructureSQLParameter(ListRow.HarvestSumQty, SqlDbType.NVarChar));
                                    hashtable.Add("@trm_taftstate", new StructureSQLParameter("0", SqlDbType.NVarChar));
                                    hashtable.Add("@trm_taftdate", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                    hashtable.Add("@upd_no", new StructureSQLParameter(no, SqlDbType.NVarChar));
                                    hashtable.Add("@upd_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                    hashtable.Add("@upd_ip", new StructureSQLParameter(string.IsNullOrEmpty(ip) ? "" : ip.ToString()!, SqlDbType.NVarChar));
                                    hashtable.Add("@crt_no", new StructureSQLParameter(no, SqlDbType.NVarChar));
                                    hashtable.Add("@crt_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                    hashtable.Add("@crt_ip", new StructureSQLParameter(string.IsNullOrEmpty(ip) ? "" : ip.ToString()!, SqlDbType.NVarChar));

                                    if (ListRow.Resume_Lands != null)
                                    {
                                        upSql += @"DELETE FROM [agttaftresumed] WHERE 1=1  AND trd_resumeno  = @trd_resumeno;";
                                        hashtable.Add($"@trd_resumeno", new StructureSQLParameter(trm_resumeno, SqlDbType.Int));
                                        int index = 0;
                                        foreach (var Resume_Land in ListRow.Resume_Lands.Resume_LandList)
                                        {
                                            upSql += @" 
                                        INSERT INTO [agttaftresumed]
                                                   ([trd_resumelandid]
                                                   ,[trd_resumeno]
                                                   ,[trd_flandno]
                                                   ,[trd_usearea]
                                                    ,[crt_no]
                                                    ,[crt_date]
                                                    ,[crt_ip])
                                             VALUES
                                        ";
                                            upSql += $"((SELECT COALESCE(MAX(trd_resumelandid), 0) + 1 FROM agttaftresumed) ";
                                            upSql += $",@trd_resumeno{index} ";
                                            upSql += $",@trd_flandno{index} ";
                                            upSql += $",@trd_usearea{index} ";
                                            upSql += $",@crt_no{index} ";
                                            upSql += $",@crt_date{index} ";
                                            upSql += $",@crt_ip{index}); ";
                                            hashtable.Add($"@trd_resumeno{index}", new StructureSQLParameter(trm_resumeno, SqlDbType.Int));
                                            hashtable.Add($"@trd_flandno{index}", new StructureSQLParameter(Resume_Land.FLand_No, SqlDbType.Int));
                                            hashtable.Add($"@trd_usearea{index}", new StructureSQLParameter(Resume_Land.Use_Area, SqlDbType.NVarChar));
                                            hashtable.Add($"@crt_no{index}", new StructureSQLParameter(no, SqlDbType.NVarChar));
                                            hashtable.Add($"@crt_date{index}", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                            hashtable.Add($"@crt_ip{index}", new StructureSQLParameter(string.IsNullOrEmpty(ip) ? "" : ip.ToString()!, SqlDbType.NVarChar));
                                            index++;
                                        }
                                    }

                                    int upResult = dBController.DbExecuteNonQuery(upSql, hashtable, sqlConnection, sqlTransaction);
                                }
                                else
                                {
                                    string upSql = @" 
                                        INSERT INTO [agttaftresumem]
                                               ([trm_resumeno]
                                               ,[trm_resumename]
                                               ,[trm_recordstate]
                                               ,[trm_tracecode]
                                               ,[trm_classserno]
                                               ,[trm_farmerno]
                                               ,[trm_batchyear]
                                               ,[trm_cropid]
                                               ,[trm_breedno]
                                               ,[trm_flandno]
                                               ,[trm_usearea]
                                               ,[trm_taftstate]
                                               ,[trm_taftdate]
                                               ,[trm_subproductcode]
                                               ,[trm_versionno]
                                               ,[trm_harvestsumqty]
                                                    ,[crt_no]
                                                    ,[crt_date]
                                                    ,[crt_ip])
                                         VALUES
                                               (@trm_resumeno
                                               ,@trm_resumename
                                               ,@trm_recordstate
                                               ,@trm_tracecode
                                               ,@trm_classserno
                                               ,@trm_farmerno
                                               ,@trm_batchyear
                                               ,@trm_cropid
                                               ,@trm_breedno
                                               ,@trm_flandno
                                               ,@trm_usearea
                                               ,@trm_taftstate
                                               ,@trm_taftdate
                                               ,@trm_subproductcode
                                               ,@trm_versionno
                                               ,@trm_harvestsumqty
                                               ,@crt_no
                                               ,@crt_date
                                               ,@crt_ip)
                                        ";
                                    hashtable.Clear();
                                    hashtable.Add("@trm_resumeno", new StructureSQLParameter(trm_resumeno, SqlDbType.Int));
                                    hashtable.Add("@trm_farmerno", new StructureSQLParameter(Farmer_No, SqlDbType.Int));

                                    hashtable.Add("@trm_resumename", new StructureSQLParameter(ListRow.Resume_Name??"", SqlDbType.NVarChar));
                                    hashtable.Add("@trm_recordstate", new StructureSQLParameter(ListRow.Record_State, SqlDbType.Int));
                                    hashtable.Add("@trm_tracecode", new StructureSQLParameter(ListRow.Trace_Code.ToString(), SqlDbType.NVarChar));
                                    hashtable.Add("@trm_classserno", new StructureSQLParameter(ListRow.Class_SerNo, SqlDbType.Int));
                                    hashtable.Add("@trm_batchyear", new StructureSQLParameter(ListRow.Batch_Year, SqlDbType.Int));
                                    hashtable.Add("@trm_cropid", new StructureSQLParameter(ListRow.Crop_ID, SqlDbType.NVarChar));
                                    hashtable.Add("@trm_breedno", new StructureSQLParameter(ListRow.Breed_No, SqlDbType.Int));
                                    hashtable.Add("@trm_flandno", new StructureSQLParameter(ListRow.FLand_No, SqlDbType.NVarChar));
                                    hashtable.Add("@trm_usearea", new StructureSQLParameter(ListRow.Use_Area, SqlDbType.NVarChar));
                                    hashtable.Add("@trm_subproductcode", new StructureSQLParameter(ListRow.Sub_Product_Code, SqlDbType.NVarChar));
                                    hashtable.Add("@trm_versionno", new StructureSQLParameter(ListRow.VersionNo, SqlDbType.NVarChar));
                                    hashtable.Add("@trm_harvestsumqty", new StructureSQLParameter(ListRow.HarvestSumQty, SqlDbType.NVarChar));
                                    hashtable.Add("@trm_taftstate", new StructureSQLParameter("0", SqlDbType.NVarChar));
                                    hashtable.Add("@trm_taftdate", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                    hashtable.Add("@crt_no", new StructureSQLParameter(no, SqlDbType.NVarChar));
                                    hashtable.Add("@crt_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                    hashtable.Add("@crt_ip", new StructureSQLParameter(string.IsNullOrEmpty(ip) ? "" : ip.ToString()!, SqlDbType.NVarChar));

                                    if (ListRow.Resume_Lands != null)
                                    {
                                        upSql += @"DELETE FROM [agttaftresumed] WHERE 1=1  AND trd_resumeno  = @trd_resumeno;";
                                        hashtable.Add($"@trd_resumeno", new StructureSQLParameter(trm_resumeno, SqlDbType.Int));
                                        int index = 0;
                                        foreach (var Resume_Land in ListRow.Resume_Lands.Resume_LandList)
                                        {
                                            upSql += @" 
                                        INSERT INTO [agttaftresumed]
                                                   ([trd_resumelandid]
                                                   ,[trd_resumeno]
                                                   ,[trd_flandno]
                                                   ,[trd_usearea]
                                                    ,[crt_no]
                                                    ,[crt_date]
                                                    ,[crt_ip])
                                             VALUES
                                        ";
                                            upSql += $"((SELECT COALESCE(MAX(trd_resumelandid), 0) + 1 FROM agttaftresumed) ";
                                            upSql += $",@trd_resumeno{index} ";
                                            upSql += $",@trd_flandno{index} ";
                                            upSql += $",@trd_usearea{index} ";
                                            upSql += $",@crt_no{index} ";
                                            upSql += $",@crt_date{index} ";
                                            upSql += $",@crt_ip{index}); ";
                                            hashtable.Add($"@trd_resumeno{index}", new StructureSQLParameter(trm_resumeno, SqlDbType.Int));
                                            hashtable.Add($"@trd_flandno{index}", new StructureSQLParameter(Resume_Land.FLand_No, SqlDbType.Int));
                                            hashtable.Add($"@trd_usearea{index}", new StructureSQLParameter(Resume_Land.Use_Area, SqlDbType.NVarChar));
                                            hashtable.Add($"@crt_no{index}", new StructureSQLParameter(no, SqlDbType.NVarChar));
                                            hashtable.Add($"@crt_date{index}", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                            hashtable.Add($"@crt_ip{index}", new StructureSQLParameter(string.IsNullOrEmpty(ip) ? "" : ip.ToString()!, SqlDbType.NVarChar));
                                            index++;
                                        }
                                    }

                                    int upResult = dBController.DbExecuteNonQuery(upSql, hashtable, sqlConnection, sqlTransaction);
                                }
                                
                                sql = @" SELECT COUNT(1) AS COUNT
                                    FROM agccropbatchm
                                    WHERE 1=1
                                    AND cbm_taftresumeno = @trm_resumeno; ";

                                hashtable.Clear();
                                hashtable.Add("@trm_resumeno", new StructureSQLParameter(trm_resumeno, SqlDbType.Int));
                                dt = dBController.FillDataTable(sql, hashtable);

                                int FARMID = agbModel.GET_FARMID(cmp, ListRow.Class_SerNo);
                                int BREEDID = agbModel.GET_BREEDID(cmp, ListRow.Breed_No);
                                string FARMERNO = agbModel.GET_FARMERNO(cmp, FARMID, Farmer_No);

                                if (dt.Rows.Count > 0 && dt.Rows[0]["COUNT"].ToString() != "0")
                                {
                                    string upSql = @" 
                                        UPDATE [agccropbatchm]
                                        SET [cbm_farmid] = @trm_classserno
                                              ,[cbm_cropid] = @trm_cropid
                                              ,[cbm_breedid] = @trm_breedno
                                              ,[cbm_batchyear] = @trm_batchyear
                                              ,[cbm_farmerno] = @trm_farmerno
                                            ,[upd_no] = @upd_no
                                            ,[upd_date] = @upd_date
                                            ,[upd_ip] = @upd_ip
                                            ,[crt_no] = @crt_no
                                            ,[crt_date] = @crt_date
                                            ,[crt_ip] = @crt_ip
                                        WHERE 1=1
                                        AND cbm_taftresumeno = @trm_resumeno;
                                    ";
                                    hashtable.Clear();
                                    hashtable.Add("@trm_resumeno", new StructureSQLParameter(trm_resumeno, SqlDbType.Int));
                                    hashtable.Add("@trm_classserno", new StructureSQLParameter(FARMID, SqlDbType.Int));
                                    hashtable.Add("@trm_cropid", new StructureSQLParameter(ListRow.Crop_ID, SqlDbType.NVarChar));
                                    hashtable.Add("@trm_breedno", new StructureSQLParameter(BREEDID, SqlDbType.Int));
                                    hashtable.Add("@trm_batchyear", new StructureSQLParameter(ListRow.Batch_Year, SqlDbType.Int));
                                    hashtable.Add("@trm_farmerno", new StructureSQLParameter(FARMERNO, SqlDbType.Int));
                                    hashtable.Add("@upd_no", new StructureSQLParameter(no, SqlDbType.NVarChar));
                                    hashtable.Add("@upd_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                    hashtable.Add("@upd_ip", new StructureSQLParameter(string.IsNullOrEmpty(ip) ? "" : ip.ToString()!, SqlDbType.NVarChar));
                                    hashtable.Add("@crt_no", new StructureSQLParameter(no, SqlDbType.NVarChar));
                                    hashtable.Add("@crt_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                    hashtable.Add("@crt_ip", new StructureSQLParameter(string.IsNullOrEmpty(ip) ? "" : ip.ToString()!, SqlDbType.NVarChar));

                                    int upResult = dBController.DbExecuteNonQuery(upSql, hashtable, sqlConnection, sqlTransaction);
                                }
                                else
                                {
                                    string upSql = @" 
                                        INSERT INTO [agccropbatchm]
                                               (
                                                    [cbm_cmp]
                                                    ,[cbm_taftresumeno]
                                                    ,[cbm_farmid]
                                                    ,[cbm_cropid]
                                                    ,[cbm_cropbatchno]
                                                    ,[cbm_cropbatchname]
                                                    ,[cbm_breedid]
                                                    ,[cbm_batchyear]
                                                    ,[cbm_farmerno]
                                                    ,[cbm_taftyn]
                                                    ,[cbm_batchkind]
                                                    ,[cbm_expectharvestweight]
                                                    ,[crt_no]
                                                    ,[crt_date]
                                                    ,[crt_ip])
                                         VALUES
                                               (@cmp
                                                ,@trm_resumeno
                                               ,@trm_classserno
                                               ,@trm_cropid
                                               ,(SELECT COALESCE(MAX(cbm_cropbatchno), 0) + 1 FROM agccropbatchm)
                                               ,@cbm_cropbatchname
                                               ,@trm_breedno
                                               ,@trm_batchyear
                                               ,@trm_farmerno
                                               ,'Y'
                                               ,'1'
                                               ,0
                                               ,@crt_no
                                               ,@crt_date
                                               ,@crt_ip)
                                        ";
                                    hashtable.Clear();
                                    hashtable.Add("@cmp", new StructureSQLParameter(cmp, SqlDbType.NVarChar));
                                    hashtable.Add("@trm_resumeno", new StructureSQLParameter(trm_resumeno, SqlDbType.Int));
                                    hashtable.Add("@trm_classserno", new StructureSQLParameter(FARMID, SqlDbType.Int));
                                    hashtable.Add("@trm_cropid", new StructureSQLParameter(ListRow.Crop_ID, SqlDbType.NVarChar));
                                    hashtable.Add("@cbm_cropbatchname", new StructureSQLParameter(ListRow.Resume_Name ?? "", SqlDbType.NVarChar));
                                    hashtable.Add("@trm_breedno", new StructureSQLParameter(BREEDID, SqlDbType.Int));
                                    hashtable.Add("@trm_batchyear", new StructureSQLParameter(ListRow.Batch_Year, SqlDbType.Int));
                                    hashtable.Add("@trm_farmerno", new StructureSQLParameter(FARMERNO, SqlDbType.Int));

                                    hashtable.Add("@crt_no", new StructureSQLParameter(no, SqlDbType.NVarChar));
                                    hashtable.Add("@crt_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                    hashtable.Add("@crt_ip", new StructureSQLParameter(string.IsNullOrEmpty(ip) ? "" : ip.ToString()!, SqlDbType.NVarChar));

                                    int upResult = dBController.DbExecuteNonQuery(upSql, hashtable, sqlConnection, sqlTransaction);
                                }

                                sqlTransaction.Commit();
                            }
                            catch (Exception ex)
                            {
                                sqlTransaction.Rollback();
                                resultMsg.Add("status", "error");
                                resultMsg.Add("message", ex.ToString());
                                return resultMsg;
                            }
                        }
                    }
                }
            }
            else /*xmlResult.Result == "0"*/
            {
                resultMsg.Add("status", "error");
                //resultMsg = "error呼叫介接資料失敗，錯誤訊息：" + xmlResult.ErrorMsg;
            }
            #endregion
            return resultMsg;
        }
        #endregion

        #region 上傳生產紀錄維護
        public static string UploadTGAPSave(string token, string url, string UpdateUser, DeltaMD a_deltaMD)
        {
            string result = "";
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @" 
                SELECT *
                FROM agccropbatchm 
                WHERE CBM_CROPBATCHNO=@CBM_CROPBATCHNO; ";
            l_ht.Clear();
            l_ht.Add("@CBM_CROPBATCHNO", new StructureSQLParameter(a_deltaMD.masterRow.newRow["CBM_CROPBATCHNO"], SqlDbType.NVarChar));
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);

            foreach (DataRow dr in l_dt.Rows)
            {
                if (dr["CBM_TAFTRESUMENO"] != null && dr["CBM_TAFTRESUMENO"].ToString() != "")
                {
                    sql = @" 
                    SELECT *
                    FROM agfcropbatchoperationm 
                    WHERE CBO_CROPBATCHNO=@CBO_CROPBATCHNO; ";
                    l_ht.Clear();
                    l_ht.Add("@CBO_CROPBATCHNO", new StructureSQLParameter(a_deltaMD.masterRow.newRow["CBM_CROPBATCHNO"], SqlDbType.NVarChar));
                    DataTable l_dt2 = l_dbc.FillDataTable(sql, l_ht);
                    foreach (DataRow dr2 in l_dt2.Rows)
                    {
                        if (dr2["CBO_OPERATIONSTATUS"] != null && dr2["CBO_OPERATIONSTATUS"].ToString() == "90")
                        {
                            Params _params = new Params();
                            _params.Token = token;
                            _params.Resume_No = dr["CBM_TAFTRESUMENO"].ToString();
                            _params.OperationDate = dr2["CBO_OPOPERATIONDATE"].ToString();
                            _params.OperationID = dr2["CBO_TAFTRESUMERECORDNO"].ToString();
                            FertDs fertDs = new FertDs();
                            PestPathogenDs pestPathogenDs = new PestPathogenDs();
                            PestProductDs pestProductDs = new PestProductDs();
                            fertDs.Items = new List<FertD>();
                            pestPathogenDs.Items = new List<PestPathogenD>();
                            pestProductDs.Items = new List<PestProductD>();

                            sql = @" 
                                SELECT *
                                FROM agfcropbatchoperationmateriald 
                                WHERE CBOM_BATCHOPOPERATIONDNO=@CBOM_BATCHOPOPERATIONDNO; ";
                            l_ht.Clear();
                            l_ht.Add("@CBOM_BATCHOPOPERATIONDNO", new StructureSQLParameter(dr2["CBO_BATCHOPERATIONNO"], SqlDbType.NVarChar));
                            DataTable l_dt_D = l_dbc.FillDataTable(sql, l_ht);
                            foreach (DataRow dr_D in l_dt_D.Rows)
                            {
                                if (dr_D["CBOM_BRANDNO"] != null && dr_D["CBOM_BRANDNO"].ToString() != "")
                                {
                                    FertD fertD = new FertD();
                                    fertD.Brand_No = dr_D["CBOM_BRANDNO"].ToString();
                                    int.TryParse(dr_D["CBOM_MATERIALSQTY"].ToString(), out int Dosage);
                                    fertD.Dosage = Dosage;
                                    fertD.Unit = dr_D["CBOM_MATERIALSUNIT"].ToString();
                                    int.TryParse(dr_D["CBOM_WATERQTY"].ToString(), out int WaterAmount);
                                    fertD.WaterAmount = WaterAmount;
                                    fertDs.Items.Add(fertD);
                                }
                                if (dr_D["CBOM_PESTNO"] != null && dr_D["CBOM_PESTNO"].ToString() != "")
                                {
                                    PestProductD pestProductD = new PestProductD();
                                    pestProductD.Pest_No = dr_D["CBOM_PESTNO"].ToString();
                                    int.TryParse(dr_D["CBOM_MATERIALSQTY"].ToString(), out int Dosage);
                                    pestProductD.Dosage = Dosage;
                                    pestProductD.Unit = dr_D["CBOM_MATERIALSUNIT"].ToString();
                                    int.TryParse(dr_D["CBOM_DILUTION"].ToString(), out int Dilution);
                                    pestProductD.Dilution = Dilution;
                                    pestProductDs.Items.Add(pestProductD);
                                }
                            }

                            sql = @" 
                                SELECT *
                                FROM agfcropbatchoperationimgd3 
                                WHERE CBOI_BATCHOPERATIONNO=@CBOI_BATCHOPERATIONNO AND CBOI_PICTUREPATH IS NOT NULL; ";
                            l_ht.Clear();
                            l_ht.Add("@CBOI_BATCHOPERATIONNO", new StructureSQLParameter(dr2["CBO_BATCHOPERATIONNO"], SqlDbType.NVarChar));
                            DataTable l_dt_I = l_dbc.FillDataTable(sql, l_ht);

                            _params.Ferts = fertDs;
                            _params.PestPathogens = pestPathogenDs;
                            _params.PestProducts = pestProductDs;
                            _params.Memo = dr2["CBO_MEMO"].ToString();
                            _params.ImageUrl = l_dt_I.Rows.Count > 0 && l_dt_I.Rows[0]["CBOI_PICTUREPATH"] != null ? (url + "zTmpUp/" + l_dt_I.Rows[0]["CBOI_PICTUREPATH"].ToString()) : "";
                            _params.UpdateUser = UpdateUser;
                            _params.ResumeRecord_No = 0;

                            string xmlData = SerializeToXml(_params);
                            result = result + UploadTGAPSave(xmlData);
                        }
                    }
                }
            }
            return result;
        }
        public static string UploadTGAPSaveForOperation(string token, string url, string UpdateUser, DeltaMD a_deltaMD)
        {
            string result = "";
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @" 
                SELECT *
                FROM agccropbatchm 
                WHERE CBM_CROPBATCHNO=@CBM_CROPBATCHNO; ";
            l_ht.Clear();
            l_ht.Add("@CBM_CROPBATCHNO", new StructureSQLParameter(a_deltaMD.masterRow.newRow["CBO_CROPBATCHNO"], SqlDbType.NVarChar));
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);

            foreach (DataRow dr in l_dt.Rows)
            {
                if (dr["CBM_TAFTRESUMENO"] != null && dr["CBM_TAFTRESUMENO"].ToString() != "")
                {
                    sql = @" 
                    SELECT *
                    FROM agfcropbatchoperationm 
                    WHERE CBO_CROPBATCHNO=@CBO_CROPBATCHNO
                    AND CBO_BATCHOPERATIONNO=@CBO_BATCHOPERATIONNO; ";
                    l_ht.Clear();
                    l_ht.Add("@CBO_CROPBATCHNO", new StructureSQLParameter(a_deltaMD.masterRow.newRow["CBO_CROPBATCHNO"], SqlDbType.NVarChar));
                    l_ht.Add("@CBO_BATCHOPERATIONNO", new StructureSQLParameter(a_deltaMD.masterRow.newRow["CBO_BATCHOPERATIONNO"], SqlDbType.NVarChar));
                    DataTable l_dt2 = l_dbc.FillDataTable(sql, l_ht);
                    foreach (DataRow dr2 in l_dt2.Rows)
                    {
                        if (dr2["CBO_OPERATIONSTATUS"] != null && dr2["CBO_OPERATIONSTATUS"].ToString() == "90")
                        {
                            Params _params = new Params();
                            _params.Token = token;
                            _params.Resume_No = dr["CBM_TAFTRESUMENO"].ToString();
                            _params.OperationDate = dr2["CBO_OPOPERATIONDATE"].ToString();
                            _params.OperationID = dr2["CBO_TAFTRESUMERECORDNO"].ToString();
                            FertDs fertDs = new FertDs();
                            PestPathogenDs pestPathogenDs = new PestPathogenDs();
                            PestProductDs pestProductDs = new PestProductDs();
                            fertDs.Items = new List<FertD>();
                            pestPathogenDs.Items = new List<PestPathogenD>();
                            pestProductDs.Items = new List<PestProductD>();

                            sql = @" 
                                SELECT *
                                FROM agfcropbatchoperationmateriald 
                                WHERE CBOM_BATCHOPOPERATIONDNO=@CBOM_BATCHOPOPERATIONDNO; ";
                            l_ht.Clear();
                            l_ht.Add("@CBOM_BATCHOPOPERATIONDNO", new StructureSQLParameter(dr2["CBO_BATCHOPERATIONNO"], SqlDbType.NVarChar));
                            DataTable l_dt_D = l_dbc.FillDataTable(sql, l_ht);
                            foreach (DataRow dr_D in l_dt_D.Rows)
                            {
                                if (dr_D["CBOM_BRANDNO"] != null && dr_D["CBOM_BRANDNO"].ToString() != "")
                                {
                                    FertD fertD = new FertD();
                                    fertD.Brand_No = dr_D["CBOM_BRANDNO"].ToString();
                                    int.TryParse(dr_D["CBOM_MATERIALSQTY"].ToString(), out int Dosage);
                                    fertD.Dosage = Dosage;
                                    fertD.Unit = dr_D["CBOM_MATERIALSUNIT"].ToString();
                                    int.TryParse(dr_D["CBOM_WATERQTY"].ToString(), out int WaterAmount);
                                    fertD.WaterAmount = WaterAmount;
                                    fertDs.Items.Add(fertD);
                                }
                                if (dr_D["CBOM_PESTNO"] != null && dr_D["CBOM_PESTNO"].ToString() != "")
                                {
                                    PestProductD pestProductD = new PestProductD();
                                    pestProductD.Pest_No = dr_D["CBOM_PESTNO"].ToString();
                                    int.TryParse(dr_D["CBOM_MATERIALSQTY"].ToString(), out int Dosage);
                                    pestProductD.Dosage = Dosage;
                                    pestProductD.Unit = dr_D["CBOM_MATERIALSUNIT"].ToString();
                                    int.TryParse(dr_D["CBOM_DILUTION"].ToString(), out int Dilution);
                                    pestProductD.Dilution = Dilution;
                                    pestProductDs.Items.Add(pestProductD);
                                }
                            }

                            sql = @" 
                                SELECT *
                                FROM agfcropbatchoperationimgd3 
                                WHERE CBOI_BATCHOPERATIONNO=@CBOI_BATCHOPERATIONNO AND CBOI_PICTUREPATH IS NOT NULL; ";
                            l_ht.Clear();
                            l_ht.Add("@CBOI_BATCHOPERATIONNO", new StructureSQLParameter(dr2["CBO_BATCHOPERATIONNO"], SqlDbType.NVarChar));
                            DataTable l_dt_I = l_dbc.FillDataTable(sql, l_ht);

                            _params.Ferts = fertDs;
                            _params.PestPathogens = pestPathogenDs;
                            _params.PestProducts = pestProductDs;
                            _params.Memo = dr2["CBO_MEMO"].ToString();
                            _params.ImageUrl = l_dt_I.Rows.Count > 0 && l_dt_I.Rows[0]["CBOI_PICTUREPATH"] != null ? (url + "zTmpUp/" + l_dt_I.Rows[0]["CBOI_PICTUREPATH"].ToString()) : "";
                            _params.UpdateUser = UpdateUser;
                            _params.ResumeRecord_No = 0;

                            string xmlData = SerializeToXml(_params);
                            result = result + UploadTGAPSave(xmlData);
                        }
                    }
                }
            }
            return result;
        }

        public static string SerializeToXml<T>(T obj)
        {
            XmlSerializer serializer = new XmlSerializer(typeof(T));
            using (StringWriter writer = new StringWriter())
            {
                serializer.Serialize(writer, obj);
                return writer.ToString();
            }
        }

        public static string UploadTGAPSave(string xmlData)
        {
            string result = "";
            /*針對webService 使用Tls12驗證*/
            ServicePointManager.ServerCertificateValidationCallback = delegate { return true; };
            ServicePointManager.SecurityProtocol = SecurityProtocolType.Tls12;
            ResumeRecordServicePortTypeClient service = new ResumeRecordServicePortTypeClient(ResumeRecordServicePortTypeClient.EndpointConfiguration.ResumeRecordServiceHttpsSoap11Endpoint);
            //EaftWebService.ResumeRecordService service = new EaftWebService.ResumeRecordService();
            string xmlString = "";
            xmlString = service.SaveResumeRecordAsync(xmlData).Result.@return;
            EaftModel.UploadTGAPSave xmlResult = EaftFunction.Deserialize<EaftModel.UploadTGAPSave>(xmlString);
            //成功(1)return ResumeRecord_No ； 失敗(0)return ErrorMsg
            if (xmlResult.Result == "0")
            {
                result = "上傳失敗，錯誤訊息：" + xmlResult.ErrorMsg + "。";

            }
            else if (xmlResult.Result == "1")
            {
                result = "上傳成功，生產紀錄序號：" + xmlResult.ResumeRecord_No + "，訊息：" + xmlResult.ErrorMsg + "。";
            }
            else
            {
                result = "上傳失敗。";
            }
            return result;
        }
        #endregion

        #region 下載栽培紀錄(TARI_TAFT_RESUME_RECORD)
        public static Dictionary<string, string> GetResumeRecord(int ResumeNo, int CLASS_SERNO, string no, string ip, string cmp)
        {
            Hashtable l_ht = new Hashtable();
            DBController l_dbc = new DBController("UseDB"); 
            DbConnection l_con = l_dbc.NewConnection();
            DbTransaction l_tran = l_con.BeginTransaction();
            Dictionary<string, string> resultMsg = new Dictionary<string, string>();
            //string resultMsg = "";
            ResumeRecordServicePortTypeClient service = new ResumeRecordServicePortTypeClient(ResumeRecordServicePortTypeClient.EndpointConfiguration.ResumeRecordServiceHttpsSoap11Endpoint);
            //EaftWebService.ResumeRecordService service = new EaftWebService.ResumeRecordService();
            //ServicePointManager.ServerCertificateValidationCallback = delegate { return true; };
            //ServicePointManager.SecurityProtocol = SecurityProtocolType.Tls12;
            string xmlString = @"<?xml version=""1.0"" encoding=""UTF-8""?><ROOT><RESULT>1</RESULT><ResumeRecords><ResumeRecord><Resume_No><![CDATA[484108]]></Resume_No><ResumeRecord_No><![CDATA[8397531]]></ResumeRecord_No><OperationDate><![CDATA[2022/02/08]]></OperationDate><OperationID><![CDATA[001002]]></OperationID><HarvestAmount><![CDATA[0]]></HarvestAmount><Description><![CDATA[整地]]></Description><Memo><![CDATA[]]></Memo><Ferts></Ferts><PestPathogens></PestPathogens><PestProducts></PestProducts><OtherProducts></OtherProducts><ImageUrl><![CDATA[]]></ImageUrl><IsTaftUpload><![CDATA[1]]></IsTaftUpload><VersionNo><![CDATA[2022-03-22 13:56:57]]></VersionNo></ResumeRecord><ResumeRecord><Resume_No><![CDATA[484108]]></Resume_No><ResumeRecord_No><![CDATA[8397529]]></ResumeRecord_No><OperationDate><![CDATA[2022/02/10]]></OperationDate><OperationID><![CDATA[004002]]></OperationID><HarvestAmount><![CDATA[0]]></HarvestAmount><Description><![CDATA[插秧]]></Description><Memo><![CDATA[]]></Memo><Ferts></Ferts><PestPathogens></PestPathogens><PestProducts></PestProducts><OtherProducts></OtherProducts><ImageUrl><![CDATA[]]></ImageUrl><IsTaftUpload><![CDATA[1]]></IsTaftUpload><VersionNo><![CDATA[2022-03-22 13:56:38]]></VersionNo></ResumeRecord><ResumeRecord><Resume_No><![CDATA[484108]]></Resume_No><ResumeRecord_No><![CDATA[8921801]]></ResumeRecord_No><OperationDate><![CDATA[2022/02/15]]></OperationDate><OperationID><![CDATA[006007]]></OperationID><HarvestAmount><![CDATA[66]]></HarvestAmount><Description><![CDATA[施用肥料]]></Description><Memo><![CDATA[與草藥共用]]></Memo><Ferts><Fert><Brand_No><![CDATA[10294]]></Brand_No><Brand_Name><![CDATA[農友牌硫酸銨-(1)]]></Brand_Name><Dosage><![CDATA[66]]></Dosage><Unit><![CDATA[公斤]]></Unit><WaterAmount><![CDATA[]]></WaterAmount></Fert></Ferts><PestPathogens></PestPathogens><PestProducts></PestProducts><OtherProducts></OtherProducts><ImageUrl><![CDATA[]]></ImageUrl><IsTaftUpload><![CDATA[1]]></IsTaftUpload><VersionNo><![CDATA[2022-07-19 10:13:57]]></VersionNo></ResumeRecord><ResumeRecord><Resume_No><![CDATA[484108]]></Resume_No><ResumeRecord_No><![CDATA[8922097]]></ResumeRecord_No><OperationDate><![CDATA[2022/02/15]]></OperationDate><OperationID><![CDATA[007002]]></OperationID><HarvestAmount><![CDATA[19.8]]></HarvestAmount><Description><![CDATA[栽培防治 防治對象：雜草 使用防治資材：許可證:04916-丁拉百速隆(廠牌:省草繁-丁)/稀釋倍數： /農藥用量：19.8公斤,許可證:03477-丁基拉草(廠牌:馬上除)/稀釋倍數： /農藥用量：19.8公斤]]></Description><Memo><![CDATA[]]></Memo><Ferts></Ferts><PestPathogens><PestPathogen><Pathogen_No><![CDATA[373591]]></Pathogen_No></PestPathogen></PestPathogens><PestProducts><PestProduct><Pest_No><![CDATA[73412]]></Pest_No><Pest_Name><![CDATA[丁拉百速隆 - 省草繁-丁]]></Pest_Name><Dosage><![CDATA[19.8]]></Dosage><Unit><![CDATA[公斤]]></Unit><Dilution><![CDATA[]]></Dilution></PestProduct><PestProduct><Pest_No><![CDATA[129104]]></Pest_No><Pest_Name><![CDATA[丁基拉草 - 馬上除]]></Pest_Name><Dosage><![CDATA[19.8]]></Dosage><Unit><![CDATA[公斤]]></Unit><Dilution><![CDATA[]]></Dilution></PestProduct></PestProducts><OtherProducts></OtherProducts><ImageUrl><![CDATA[]]></ImageUrl><IsTaftUpload><![CDATA[1]]></IsTaftUpload><VersionNo><![CDATA[2022-07-19 10:46:29]]></VersionNo></ResumeRecord><ResumeRecord><Resume_No><![CDATA[484108]]></Resume_No><ResumeRecord_No><![CDATA[8921544]]></ResumeRecord_No><OperationDate><![CDATA[2022/02/22]]></OperationDate><OperationID><![CDATA[006007]]></OperationID><HarvestAmount><![CDATA[185]]></HarvestAmount><Description><![CDATA[施用肥料]]></Description><Memo><![CDATA[一追]]></Memo><Ferts><Fert><Brand_No><![CDATA[10299]]></Brand_No><Brand_Name><![CDATA[穀豐牌黑粒王特1號有機質複合肥料]]></Brand_Name><Dosage><![CDATA[185]]></Dosage><Unit><![CDATA[公斤]]></Unit><WaterAmount><![CDATA[]]></WaterAmount></Fert></Ferts><PestPathogens></PestPathogens><PestProducts></PestProducts><OtherProducts></OtherProducts><ImageUrl><![CDATA[]]></ImageUrl><IsTaftUpload><![CDATA[1]]></IsTaftUpload><VersionNo><![CDATA[2022-07-19 09:35:12]]></VersionNo></ResumeRecord><ResumeRecord><Resume_No><![CDATA[484108]]></Resume_No><ResumeRecord_No><![CDATA[8921546]]></ResumeRecord_No><OperationDate><![CDATA[2022/03/01]]></OperationDate><OperationID><![CDATA[006007]]></OperationID><HarvestAmount><![CDATA[198]]></HarvestAmount><Description><![CDATA[施用肥料]]></Description><Memo><![CDATA[二追]]></Memo><Ferts><Fert><Brand_No><![CDATA[10280]]></Brand_No><Brand_Name><![CDATA[農友牌台肥硝磷基黑旺特5號有機質複合肥料]]></Brand_Name><Dosage><![CDATA[198]]></Dosage><Unit><![CDATA[公斤]]></Unit><WaterAmount><![CDATA[]]></WaterAmount></Fert></Ferts><PestPathogens></PestPathogens><PestProducts></PestProducts><OtherProducts></OtherProducts><ImageUrl><![CDATA[]]></ImageUrl><IsTaftUpload><![CDATA[1]]></IsTaftUpload><VersionNo><![CDATA[2022-07-19 09:35:18]]></VersionNo></ResumeRecord><ResumeRecord><Resume_No><![CDATA[484108]]></Resume_No><ResumeRecord_No><![CDATA[8921806]]></ResumeRecord_No><OperationDate><![CDATA[2022/03/12]]></OperationDate><OperationID><![CDATA[007002]]></OperationID><HarvestAmount><![CDATA[0.65]]></HarvestAmount><Description><![CDATA[栽培防治 防治對象：細菌性穀枯病,二化螟蟲,紋枯病,葉稻熱病,斑飛蝨 使用防治資材：許可證:05809-嘉賜黴素(廠牌:斯米隆)/稀釋倍數： 108/農藥用量：0.65公升,許可證:00380-撲滅松(廠牌:速美吉隆)/稀釋倍數： 143/農藥用量：0.49公升,許可證:04207-賓克隆(廠牌:紋煞寧)/稀釋倍數： 219/農藥用量：0.32公升,許可證:06309-三賽唑(廠牌:安打)/稀釋倍數： 270/農藥用量：0.26公斤,許可證:04408-益達胺(廠牌:鐵布衫)/稀釋倍數： 143/農藥用量：492.82C.C.]]></Description><Memo><![CDATA[第一次病蟲害防治]]></Memo><Ferts></Ferts><PestPathogens><PestPathogen><Pathogen_No><![CDATA[373586]]></Pathogen_No></PestPathogen><PestPathogen><Pathogen_No><![CDATA[373587]]></Pathogen_No></PestPathogen><PestPathogen><Pathogen_No><![CDATA[373590]]></Pathogen_No></PestPathogen><PestPathogen><Pathogen_No><![CDATA[373636]]></Pathogen_No></PestPathogen><PestPathogen><Pathogen_No><![CDATA[374421]]></Pathogen_No></PestPathogen></PestPathogens><PestProducts><PestProduct><Pest_No><![CDATA[68014]]></Pest_No><Pest_Name><![CDATA[嘉賜黴素 - 斯米隆]]></Pest_Name><Dosage><![CDATA[0.65]]></Dosage><Unit><![CDATA[公升]]></Unit><Dilution><![CDATA[108]]></Dilution></PestProduct><PestProduct><Pest_No><![CDATA[131381]]></Pest_No><Pest_Name><![CDATA[撲滅松 - 速美吉隆]]></Pest_Name><Dosage><![CDATA[0.49]]></Dosage><Unit><![CDATA[公升]]></Unit><Dilution><![CDATA[143]]></Dilution></PestProduct><PestProduct><Pest_No><![CDATA[122564]]></Pest_No><Pest_Name><![CDATA[賓克隆 - 紋煞寧]]></Pest_Name><Dosage><![CDATA[0.32]]></Dosage><Unit><![CDATA[公升]]></Unit><Dilution><![CDATA[219]]></Dilution></PestProduct><PestProduct><Pest_No><![CDATA[39421]]></Pest_No><Pest_Name><![CDATA[三賽唑 - 安打]]></Pest_Name><Dosage><![CDATA[0.26]]></Dosage><Unit><![CDATA[公斤]]></Unit><Dilution><![CDATA[270]]></Dilution></PestProduct><PestProduct><Pest_No><![CDATA[119478]]></Pest_No><Pest_Name><![CDATA[益達胺 - 鐵布衫]]></Pest_Name><Dosage><![CDATA[492.82]]></Dosage><Unit><![CDATA[C.C.]]></Unit><Dilution><![CDATA[143]]></Dilution></PestProduct></PestProducts><OtherProducts></OtherProducts><ImageUrl><![CDATA[]]></ImageUrl><IsTaftUpload><![CDATA[1]]></IsTaftUpload><VersionNo><![CDATA[2022-07-19 10:14:12]]></VersionNo></ResumeRecord><ResumeRecord><Resume_No><![CDATA[484108]]></Resume_No><ResumeRecord_No><![CDATA[8921547]]></ResumeRecord_No><OperationDate><![CDATA[2022/04/06]]></OperationDate><OperationID><![CDATA[006007]]></OperationID><HarvestAmount><![CDATA[264]]></HarvestAmount><Description><![CDATA[施用肥料]]></Description><Memo><![CDATA[穗肥]]></Memo><Ferts><Fert><Brand_No><![CDATA[10302]]></Brand_No><Brand_Name><![CDATA[穀豐牌恆誼黑粒43號有機質複合肥料]]></Brand_Name><Dosage><![CDATA[264]]></Dosage><Unit><![CDATA[公斤]]></Unit><WaterAmount><![CDATA[]]></WaterAmount></Fert></Ferts><PestPathogens></PestPathogens><PestProducts></PestProducts><OtherProducts></OtherProducts><ImageUrl><![CDATA[]]></ImageUrl><IsTaftUpload><![CDATA[1]]></IsTaftUpload><VersionNo><![CDATA[2022-07-19 09:35:28]]></VersionNo></ResumeRecord><ResumeRecord><Resume_No><![CDATA[484108]]></Resume_No><ResumeRecord_No><![CDATA[8921809]]></ResumeRecord_No><OperationDate><![CDATA[2022/05/19]]></OperationDate><OperationID><![CDATA[007002]]></OperationID><HarvestAmount><![CDATA[0.65]]></HarvestAmount><Description><![CDATA[栽培防治 防治對象：細菌性穀枯病,二化螟蟲,紋枯病,穗稻熱病,斑飛蝨 使用防治資材：許可證:05809-嘉賜黴素(廠牌:斯米隆)/稀釋倍數： 108/農藥用量：0.65公升,許可證:00380-撲滅松(廠牌:速美吉隆)/稀釋倍數： 143/農藥用量：0.49公升,許可證:04207-賓克隆(廠牌:紋煞寧)/稀釋倍數： 219/農藥用量：0.32公升,許可證:06309-三賽唑(廠牌:安打)/稀釋倍數： 270/農藥用量：0.26公斤,許可證:04408-益達胺(廠牌:鐵布衫)/稀釋倍數： 143/農藥用量：492.82C.C.]]></Description><Memo><![CDATA[第二次病蟲害防治]]></Memo><Ferts></Ferts><PestPathogens><PestPathogen><Pathogen_No><![CDATA[373586]]></Pathogen_No></PestPathogen><PestPathogen><Pathogen_No><![CDATA[373587]]></Pathogen_No></PestPathogen><PestPathogen><Pathogen_No><![CDATA[373588]]></Pathogen_No></PestPathogen><PestPathogen><Pathogen_No><![CDATA[373636]]></Pathogen_No></PestPathogen><PestPathogen><Pathogen_No><![CDATA[374421]]></Pathogen_No></PestPathogen></PestPathogens><PestProducts><PestProduct><Pest_No><![CDATA[68014]]></Pest_No><Pest_Name><![CDATA[嘉賜黴素 - 斯米隆]]></Pest_Name><Dosage><![CDATA[0.65]]></Dosage><Unit><![CDATA[公升]]></Unit><Dilution><![CDATA[108]]></Dilution></PestProduct><PestProduct><Pest_No><![CDATA[131381]]></Pest_No><Pest_Name><![CDATA[撲滅松 - 速美吉隆]]></Pest_Name><Dosage><![CDATA[0.49]]></Dosage><Unit><![CDATA[公升]]></Unit><Dilution><![CDATA[143]]></Dilution></PestProduct><PestProduct><Pest_No><![CDATA[122564]]></Pest_No><Pest_Name><![CDATA[賓克隆 - 紋煞寧]]></Pest_Name><Dosage><![CDATA[0.32]]></Dosage><Unit><![CDATA[公升]]></Unit><Dilution><![CDATA[219]]></Dilution></PestProduct><PestProduct><Pest_No><![CDATA[39421]]></Pest_No><Pest_Name><![CDATA[三賽唑 - 安打]]></Pest_Name><Dosage><![CDATA[0.26]]></Dosage><Unit><![CDATA[公斤]]></Unit><Dilution><![CDATA[270]]></Dilution></PestProduct><PestProduct><Pest_No><![CDATA[119478]]></Pest_No><Pest_Name><![CDATA[益達胺 - 鐵布衫]]></Pest_Name><Dosage><![CDATA[492.82]]></Dosage><Unit><![CDATA[C.C.]]></Unit><Dilution><![CDATA[143]]></Dilution></PestProduct></PestProducts><OtherProducts></OtherProducts><ImageUrl><![CDATA[]]></ImageUrl><IsTaftUpload><![CDATA[1]]></IsTaftUpload><VersionNo><![CDATA[2022-07-19 10:14:22]]></VersionNo></ResumeRecord><ResumeRecord><Resume_No><![CDATA[484108]]></Resume_No><ResumeRecord_No><![CDATA[8929245]]></ResumeRecord_No><OperationDate><![CDATA[2022/06/18]]></OperationDate><OperationID><![CDATA[009005]]></OperationID><HarvestAmount><![CDATA[5465]]></HarvestAmount><Description><![CDATA[收割]]></Description><Memo><![CDATA[]]></Memo><Ferts></Ferts><PestPathogens></PestPathogens><PestProducts></PestProducts><OtherProducts></OtherProducts><ImageUrl><![CDATA[]]></ImageUrl><IsTaftUpload><![CDATA[1]]></IsTaftUpload><VersionNo><![CDATA[2022-07-20 14:00:48]]></VersionNo></ResumeRecord></ResumeRecords></ROOT>";
            xmlString = service.GetResumeRecordAsync(ResumeNo).Result.@return;
            //string xmlDataSanitized = xmlString.Replace("\\\"", "\"");

            EaftModel.ResumeRecord xmlResult = EaftFunction.Deserialize<EaftModel.ResumeRecord>(xmlString);

            xmlResult.TableName = "TARI_TAFT_RESUME_RECORD_M";
            //刪除此次更新同Class_SerNo的資料
            xmlResult.UpdataSql = " and ResumeRecord_No = '" + ResumeNo + "'";
            //Key
            EaftModel.ResumeRecordRow classBreedRow = new EaftModel.ResumeRecordRow();
            PropertyInfo[] properties = classBreedRow.GetType().GetProperties();
            foreach (PropertyInfo property in properties)
            {
                var attribute = Attribute.GetCustomAttribute(property, typeof(KeyAttribute)) as KeyAttribute;
                if (attribute != null)
                    xmlResult.KeyList.Add(property.Name);
            }
            #region 介接固定(轉類型、新增資料庫)
            //判斷介接資料是否成功，成功則新增至資料庫
            if (xmlResult.Result == "1")//
            {
                if (xmlResult.Rows == null)
                {
                    resultMsg.Add("status", "error");
                    //resultMsg = "介接查無資料";
                    return resultMsg;
                }

                DBController dBController = new DBController();
                Hashtable hashtable = new Hashtable();

                string _sql = @" 
                    UPDATE [agttaftresumedrecordm]
                    SET [trr_taftstate] = @trr_taftstate
                        ,[trr_taftdate] = @trr_taftdate
                        ,[upd_no] = @upd_no
                        ,[upd_date] = @upd_date
                        ,[upd_ip] = @upd_ip
                                            ,[crt_no] = @crt_no
                                            ,[crt_date] = @crt_date
                                            ,[crt_ip] = @crt_ip
                    WHERE 1=1
                    AND trr_resumeno  = @trr_resumeno;
                ";
                hashtable.Clear();
                hashtable.Add("@trr_resumeno", new StructureSQLParameter(ResumeNo, SqlDbType.Int));

                hashtable.Add("@trr_taftstate", new StructureSQLParameter("1", SqlDbType.NVarChar));
                hashtable.Add("@trr_taftdate", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                hashtable.Add("@upd_no", new StructureSQLParameter(no, SqlDbType.NVarChar));
                hashtable.Add("@upd_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                hashtable.Add("@upd_ip", new StructureSQLParameter(string.IsNullOrEmpty(ip) ? "" : ip.ToString()!, SqlDbType.NVarChar));
                hashtable.Add("@crt_no", new StructureSQLParameter(no, SqlDbType.NVarChar));
                hashtable.Add("@crt_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                hashtable.Add("@crt_ip", new StructureSQLParameter(string.IsNullOrEmpty(ip) ? "" : ip.ToString()!, SqlDbType.NVarChar));
                int _result = dBController.DbExecuteNonQuery(_sql, hashtable);

                foreach (var ListRow in xmlResult.Rows.ListRows)
                {
                    string connectionString = dBController.ConnStr;
                    using (SqlConnection sqlConnection = new SqlConnection(connectionString))
                    {
                        sqlConnection.Open();
                        using (var sqlTransaction = sqlConnection.BeginTransaction(IsolationLevel.ReadCommitted))
                        {
                            try
                            {
                                string sql = @" SELECT COUNT(1) AS COUNT
                                    FROM agttaftresumedrecordm
                                    WHERE 1=1
                                    AND trr_resumeno  = @trr_resumeno
                                    AND trr_resumerecordno  = @trr_resumerecordno; ";

                                hashtable.Clear();
                                hashtable.Add("@trr_resumeno", new StructureSQLParameter(ResumeNo, SqlDbType.Int));
                                int.TryParse(ListRow.ResumeRecord_No, out int trr_resumerecordno);
                                hashtable.Add("@trr_resumerecordno", new StructureSQLParameter(trr_resumerecordno, SqlDbType.Int));
                                DataTable dt = dBController.FillDataTable(sql, hashtable);

                                if (dt.Rows.Count > 0 && dt.Rows[0]["COUNT"].ToString() != "0")
                                {
                                    string upSql = @" 
                                        UPDATE [agttaftresumedrecordm]
                                        SET [trr_resumerecordno] = @trr_resumerecordno
                                            ,[trr_classserno] = @trr_classserno
                                            ,[trr_resumeno] = @trr_resumeno
                                            ,[trr_operationdate] = @trr_operationdate
                                            ,[trr_operationid] = @trr_operationid
                                            ,[trr_harvestamount] = @trr_harvestamount
                                            ,[trr_description] = @trr_description
                                            ,[trr_memo] = @trr_memo
                                            ,[trr_istaft] = @trr_istaft
                                            --,[trr_imageurl] = @trr_imageurl
                                            ,[trr_taftstate] = @trr_taftstate
                                            ,[trr_taftdate] = @trr_taftdate
                                            ,[trr_versionno] = @trr_versionno
                                            --,[trr_batchtaskno] = @trr_batchtaskno
                                            ,[upd_no] = @upd_no
                                            ,[upd_date] = @upd_date
                                            ,[upd_ip] = @upd_ip
                                            ,[crt_no] = @crt_no
                                            ,[crt_date] = @crt_date
                                            ,[crt_ip] = @crt_ip
                                        WHERE 1=1
                                            AND trr_resumeno  = @trr_resumeno
                                            AND trr_resumerecordno  = @trr_resumerecordno;
                                    ";
                                    hashtable.Clear();
                                    hashtable.Add("@trr_resumeno", new StructureSQLParameter(ResumeNo, SqlDbType.Int));
                                    hashtable.Add("@trr_resumerecordno", new StructureSQLParameter(trr_resumerecordno, SqlDbType.Int));

                                    hashtable.Add("@trr_classserno", new StructureSQLParameter(CLASS_SERNO, SqlDbType.Int));
                                    hashtable.Add("@trr_operationdate", new StructureSQLParameter(ListRow.OperationDate, SqlDbType.NVarChar));
                                    hashtable.Add("@trr_operationid", new StructureSQLParameter(ListRow.OperationID, SqlDbType.NVarChar));
                                    hashtable.Add("@trr_harvestamount", new StructureSQLParameter(ListRow.HarvestAmount, SqlDbType.NVarChar));
                                    hashtable.Add("@trr_description", new StructureSQLParameter(ListRow.Description, SqlDbType.NVarChar));
                                    hashtable.Add("@trr_memo", new StructureSQLParameter(ListRow.Memo, SqlDbType.NVarChar));
                                    int.TryParse(ListRow.IsTAFT, out int trr_istaft);
                                    hashtable.Add("@trr_istaft", new StructureSQLParameter(trr_istaft, SqlDbType.Bit));
                                    hashtable.Add("@trr_versionno", new StructureSQLParameter(ListRow.VersionNo, SqlDbType.NVarChar));

                                    hashtable.Add("@trr_taftstate", new StructureSQLParameter("0", SqlDbType.NVarChar));
                                    hashtable.Add("@trr_taftdate", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                    hashtable.Add("@upd_no", new StructureSQLParameter(no, SqlDbType.NVarChar));
                                    hashtable.Add("@upd_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                    hashtable.Add("@upd_ip", new StructureSQLParameter(string.IsNullOrEmpty(ip) ? "" : ip.ToString()!, SqlDbType.NVarChar));
                                    hashtable.Add("@crt_no", new StructureSQLParameter(no, SqlDbType.NVarChar));
                                    hashtable.Add("@crt_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                    hashtable.Add("@crt_ip", new StructureSQLParameter(string.IsNullOrEmpty(ip) ? "" : ip.ToString()!, SqlDbType.NVarChar));

                                    int upResult = dBController.DbExecuteNonQuery(upSql, hashtable, sqlConnection, sqlTransaction);
                                }
                                else
                                {
                                    string upSql = @" 
                                        INSERT INTO [agttaftresumedrecordm]
                                               ([trr_resumerecordno]
                                               ,[trr_classserno]
                                               ,[trr_resumeno]
                                               ,[trr_operationdate]
                                               ,[trr_operationid]
                                               ,[trr_harvestamount]
                                               ,[trr_description]
                                               ,[trr_memo]
                                               ,[trr_istaft]
                                               --,[trr_imageurl]
                                               ,[trr_taftstate]
                                               ,[trr_taftdate]
                                               ,[trr_versionno]
                                               --,[trr_batchtaskno]
                                                ,[crt_no]
                                                ,[crt_date]
                                                ,[crt_ip]
                                            )
                                         VALUES
                                               (@trr_resumerecordno
                                               ,@trr_classserno
                                               ,@trr_resumeno
                                               ,@trr_operationdate
                                               ,@trr_operationid
                                               ,@trr_harvestamount
                                               ,@trr_description
                                               ,@trr_memo
                                               ,@trr_istaft
                                               --,@trr_imageurl
                                               ,@trr_taftstate
                                               ,@trr_taftdate
                                               ,@trr_versionno
                                               --,@trr_batchtaskno
                                               ,@crt_no
                                               ,@crt_date
                                               ,@crt_ip
                                            )
                                        ";
                                    hashtable.Clear();
                                    hashtable.Add("@trr_resumeno", new StructureSQLParameter(ResumeNo, SqlDbType.Int));
                                    hashtable.Add("@trr_resumerecordno", new StructureSQLParameter(trr_resumerecordno, SqlDbType.Int));

                                    hashtable.Add("@trr_classserno", new StructureSQLParameter(CLASS_SERNO, SqlDbType.Int));
                                    hashtable.Add("@trr_operationdate", new StructureSQLParameter(ListRow.OperationDate, SqlDbType.NVarChar));
                                    hashtable.Add("@trr_operationid", new StructureSQLParameter(ListRow.OperationID, SqlDbType.NVarChar));
                                    hashtable.Add("@trr_harvestamount", new StructureSQLParameter(ListRow.HarvestAmount, SqlDbType.NVarChar));
                                    hashtable.Add("@trr_description", new StructureSQLParameter(ListRow.Description, SqlDbType.NVarChar));
                                    hashtable.Add("@trr_memo", new StructureSQLParameter(ListRow.Memo, SqlDbType.NVarChar));
                                    int.TryParse(ListRow.IsTAFT, out int trr_istaft);
                                    hashtable.Add("@trr_istaft", new StructureSQLParameter(trr_istaft, SqlDbType.Bit));
                                    hashtable.Add("@trr_versionno", new StructureSQLParameter(ListRow.VersionNo, SqlDbType.NVarChar));

                                    hashtable.Add("@trr_taftstate", new StructureSQLParameter("0", SqlDbType.NVarChar));
                                    hashtable.Add("@trr_taftdate", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                    hashtable.Add("@crt_no", new StructureSQLParameter(no, SqlDbType.NVarChar));
                                    hashtable.Add("@crt_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                    hashtable.Add("@crt_ip", new StructureSQLParameter(string.IsNullOrEmpty(ip) ? "" : ip.ToString()!, SqlDbType.NVarChar));

                                    int upResult = dBController.DbExecuteNonQuery(upSql, hashtable, sqlConnection, sqlTransaction);
                                }



                                sql = @" SELECT COUNT(1) AS COUNT
                                    FROM agfcropbatchoperationm
                                    WHERE 1=1
                                    AND cbo_taftresumerecordno = @cbo_taftresumerecordno; ";

                                hashtable.Clear();
                                hashtable.Add("@cbo_taftresumerecordno", new StructureSQLParameter(trr_resumerecordno, SqlDbType.Int));
                                dt = dBController.FillDataTable(sql, hashtable);

                                int.TryParse(ListRow.CLASS_SERNO, out int _CLASS_SERNO);
                                int FARMID = agbModel.GET_FARMID(cmp, _CLASS_SERNO);
                                int CROPBATCHNO = agbModel.GET_CROPBATCHNO(cmp, ResumeNo);

                                if (dt.Rows.Count > 0 && dt.Rows[0]["COUNT"].ToString() != "0")
                                {
                                    string upSql = @" 
                                        UPDATE [agfcropbatchoperationm]
                                        SET [cbo_cropbatchno] = @cbo_cropbatchno
                                            ,[cbo_estimateddate] = @trr_operationdate
                                            ,[cbo_opoperationdate] = @trr_operationdate
                                            ,[cbo_harvestqty] = @trr_harvestamount
                                            ,[cbo_memo] = @trr_memo
                                            ,[cbo_fromtaftyn] = 'Y'
                                            ,[upd_no] = @upd_no
                                            ,[upd_date] = @upd_date
                                            ,[upd_ip] = @upd_ip
                                            ,[crt_no] = @crt_no
                                            ,[crt_date] = @crt_date
                                            ,[crt_ip] = @crt_ip
                                        WHERE 1=1
                                        AND cbo_taftresumerecordno = @trr_resumerecordno;
                                    ";
                                    hashtable.Clear();
                                    hashtable.Add("@trr_resumerecordno", new StructureSQLParameter(trr_resumerecordno, SqlDbType.Int));

                                    hashtable.Add("@trr_operationdate", new StructureSQLParameter(ListRow.OperationDate, SqlDbType.NVarChar));
                                    hashtable.Add("@trr_harvestamount", new StructureSQLParameter(ListRow.HarvestAmount, SqlDbType.NVarChar));
                                    hashtable.Add("@trr_memo", new StructureSQLParameter(ListRow.Memo, SqlDbType.NVarChar));
                                    hashtable.Add("@cbo_cropbatchno", new StructureSQLParameter(CROPBATCHNO, SqlDbType.Int));
                                    hashtable.Add("@upd_no", new StructureSQLParameter(no, SqlDbType.NVarChar));
                                    hashtable.Add("@upd_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                    hashtable.Add("@upd_ip", new StructureSQLParameter(string.IsNullOrEmpty(ip) ? "" : ip.ToString()!, SqlDbType.NVarChar));
                                    hashtable.Add("@crt_no", new StructureSQLParameter(no, SqlDbType.NVarChar));
                                    hashtable.Add("@crt_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                    hashtable.Add("@crt_ip", new StructureSQLParameter(string.IsNullOrEmpty(ip) ? "" : ip.ToString()!, SqlDbType.NVarChar));

                                    int upResult = dBController.DbExecuteNonQuery(upSql, hashtable, sqlConnection, sqlTransaction);
                                }
                                else
                                {
                                    string upSql = @" 
                                        INSERT INTO [agfcropbatchoperationm]
                                               (
                                                    [cbo_cmp]
                                                    ,[cbo_farmid]
                                                   ,[cbo_cropbatchno]
                                                   ,[cbo_batchoperationno]
                                                   ,[cbo_estimateddate]
                                                   ,[cbo_opoperationdate]
                                                   ,[cbo_operationid]
                                                   ,[cbo_operationtypeid]
                                                   ,[cbo_harvestqty]
                                                   ,[cbo_memo]
                                                   ,[cbo_fromtaftyn]
                                                    ,[crt_no]
                                                    ,[crt_date]
                                                    ,[crt_ip])
                                         VALUES
                                               (@cmp
                                                @cbo_cropbatchno
                                                @cbo_farmid
                                               ,( select isNull(Max(cbo_batchoperationno),0)+1 from agfcropbatchoperationm)
                                               ,@trr_operationdate
                                               ,@trr_operationdate
                                               ,@cbo_operationid
                                               ,@cbo_operationtypeid
                                               ,@trr_harvestamount
                                               ,@trr_memo
                                               ,'Y'
                                               ,@crt_no
                                               ,@crt_date
                                               ,@crt_ip)
                                        ";
                                    hashtable.Clear();
                                    hashtable.Add("@trr_resumerecordno", new StructureSQLParameter(trr_resumerecordno, SqlDbType.Int));
                                    hashtable.Add("@cbo_farmid", new StructureSQLParameter(FARMID, SqlDbType.Int));

                                    hashtable.Add("@trr_operationdate", new StructureSQLParameter(ListRow.OperationDate, SqlDbType.NVarChar));
                                    hashtable.Add("@trr_harvestamount", new StructureSQLParameter(ListRow.HarvestAmount, SqlDbType.NVarChar));
                                    hashtable.Add("@cbo_operationid", new StructureSQLParameter(ListRow.OperationID, SqlDbType.NVarChar));
                                    hashtable.Add("@cbo_operationtypeid", new StructureSQLParameter(ListRow.OperationID.Substring(0, 3), SqlDbType.NVarChar));
                                    hashtable.Add("@trr_memo", new StructureSQLParameter(ListRow.Memo, SqlDbType.NVarChar));
                                    hashtable.Add("@cbo_cropbatchno", new StructureSQLParameter(CROPBATCHNO, SqlDbType.Int));
                                    
                                    hashtable.Add("@crt_no", new StructureSQLParameter(no, SqlDbType.NVarChar));
                                    hashtable.Add("@crt_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                    hashtable.Add("@crt_ip", new StructureSQLParameter(string.IsNullOrEmpty(ip) ? "" : ip.ToString()!, SqlDbType.NVarChar));

                                    int upResult = dBController.DbExecuteNonQuery(upSql, hashtable, sqlConnection, sqlTransaction);
                                }

                                sqlTransaction.Commit();
                            }
                            catch (Exception ex)
                            {
                                sqlTransaction.Rollback();
                                resultMsg.Add("status", "error");
                                resultMsg.Add("message", ex.ToString());
                                return resultMsg;
                            }
                        }
                    }
                }
            }
            else /*xmlResult.Result == "0"*/
            {
                resultMsg.Add("status", "error");
                //resultMsg = "呼叫介接資料失敗，錯誤訊息：" + xmlResult.ErrorMsg;
            }
            #endregion
            return resultMsg;
        }
        #endregion
    }

    public class EaftFunction
    {
        #region 將XML格式字串反序列化成物件
        /// <summary>
        /// 將XML格式字串反序列化成物件
        /// </summary>
        /// <typeparam name="T">物件型別</typeparam>
        /// <param name="xmlString">XML格式字串</param>
        /// <returns>反序列化後的物件</returns>
        public static T Deserialize<T>(string xmlString) where T : class
        {
            XmlSerializer deserializer = new XmlSerializer(typeof(T), new XmlRootAttribute("ROOT"));
            using (TextReader reader = new StringReader(xmlString))
            {
                object deserializationObj = deserializer.Deserialize(reader);
                return deserializationObj as T;
            };
        }
        #endregion
        #region 將物件轉型為DataTable
        /// <summary>
        /// 將物件轉型為DataTable
        /// </summary>
        /// <typeparam name="T"></typeparam>
        /// <param name="items"></param>
        /// <returns></returns>
        public static DataTable ToDataTable<T>(List<T> items)
        {
            var tb = new DataTable(typeof(T).Name);
            PropertyInfo[] props = typeof(T).GetProperties(BindingFlags.Public | BindingFlags.Instance);
            foreach (PropertyInfo prop in props)
            {
                Type t = GetCoreType(prop.PropertyType);
                tb.Columns.Add(prop.Name, t);
            }
            foreach (T item in items)
            {
                var values = new object[props.Length];
                for (int i = 0; i < props.Length; i++)
                {
                    values[i] = props[i].GetValue(item, null);
                }
                tb.Rows.Add(values);
            }
            return tb;
        }
        /// <summary>
        /// 如果類型為Nullable 則回傳底層類型
        /// </summary>
        public static Type GetCoreType(Type t)
        {
            if (t != null && IsNullable(t))
            {
                if (!t.IsValueType)
                {
                    return t;
                }
                else
                {
                    return Nullable.GetUnderlyingType(t);
                }
            }
            else
            {
                return t;
            }
        }
        /// <summary>
        /// 指定類型可為空
        /// </summary>
        public static bool IsNullable(Type t)
        {
            return !t.IsValueType || (t.IsGenericType && t.GetGenericTypeDefinition() == typeof(Nullable<>));
        }
        #endregion
    }
}