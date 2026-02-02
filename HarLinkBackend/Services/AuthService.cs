using HarLink.App_Libs;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using System;
using HarLink.Models.Jwt;
using System.Security.Cryptography;
using HarLink.Models;
using System.Collections.Generic;
using KSIKernel_Core.Database;
using System.Collections;
using HarLink.Models.Jwt;
using HarLink.Models;
using KSIKernel_Core;

namespace HarLink.Services
{
    public class AuthService
    {
        public AuthenticateResponseModel Login(AuthenticateRequestModel model)
        {
            MyLogger myUserlogger = new MyLogger(LoggerType.USER, "AuthService");
            myUserlogger.userId = model.PNO;
            AuthenticateResponseModel Result = new AuthenticateResponseModel();
            string l_Msg = "";
            UserInfo l_user = new UserInfo(model.PNO, model.PWD, ref l_Msg);

            //通過
            if (string.IsNullOrEmpty(l_Msg))
            {
                string accessToken = GenerateAccessToken(l_user.CLAIMS);
                string refreshToken = GenerateRefreshToken();
                Result.accessToken = accessToken;
                Result.refreshToken = refreshToken;
                Result.userId = model.PNO;

                DBController dbc = new DBController();
                Hashtable ht = new Hashtable();
                string upd_str = "UPDATE SYSPASMI SET REFRESH_TOKEN = @REFRESH_TOKEN, REFRESH_TOKEN_EXPIRYTIME = @REFRESH_TOKEN_EXPIRYTIME WHERE PASS_NO = @PASS_NO";
                ht.Add("@REFRESH_TOKEN", new StructureSQLParameter(refreshToken, System.Data.SqlDbType.VarChar));
                ht.Add("@REFRESH_TOKEN_EXPIRYTIME", new StructureSQLParameter(DateTime.Now.AddMinutes(120), System.Data.SqlDbType.DateTime));
                ht.Add("@PASS_NO", new StructureSQLParameter(model.PNO, System.Data.SqlDbType.NVarChar));
                dbc.DbExecuteNonQuery(upd_str, ht);

                return Result;
            }
            else
            {
                myUserlogger.WriteLog(LogType.Info, "[Login Error] " + l_Msg);
                return null;
            }
        }

        public string GenerateAccessToken(IEnumerable<Claim> claims)
        {
            var securityKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(ShareModel.GetAppsettingValue("JWTSettings", "Key")));
            var credentials = new SigningCredentials(securityKey, SecurityAlgorithms.HmacSha256);
            int timeout = Convert.ToInt32(General.nvl(ShareModel.GetAppsettingValue("JWTSettings", "ExpiryMinutes"), 10));
            var token = new JwtSecurityToken(ShareModel.GetAppsettingValue("JWTSettings", "Issuer"),
                ShareModel.GetAppsettingValue("JWTSettings", "Audience"),
                claims,
                expires: DateTime.Now.AddMinutes(timeout),
                signingCredentials: credentials);

            var accessToken = new JwtSecurityTokenHandler().WriteToken(token);
            return accessToken;
        }

        public string GenerateRefreshToken()
        {
            var randomNumber = new byte[32];
            using (var rng = RandomNumberGenerator.Create())
            {
                rng.GetBytes(randomNumber);
                return Convert.ToBase64String(randomNumber);
            }
        }

        /// <summary>
        /// 從過期的token中取得用戶主體
        /// </summary>
        /// <param name="token"></param>
        /// <returns></returns>
        public ClaimsPrincipal GetPrincipalFromExpiredToken(string token)
        {
            string issuer = ShareModel.GetAppsettingValue("JWTSettings", "Issuer");
            byte[] secret = Encoding.UTF8.GetBytes(ShareModel.GetAppsettingValue("JWTSettings", "Key"));
            var tokenValidationParameters = new TokenValidationParameters()
            {
                ValidateAudience = false,
                ValidateIssuer = true,
                ValidIssuer = issuer,
                ValidateLifetime = false,
                ValidateIssuerSigningKey = false,
                IssuerSigningKey = new SymmetricSecurityKey(secret),
                ClockSkew = TimeSpan.Zero
            };

            var tokenHandler = new JwtSecurityTokenHandler();
            SecurityToken securityToken;
            var principal = tokenHandler.ValidateToken(token, tokenValidationParameters, out securityToken);
            var jwtSecurityToken = securityToken as JwtSecurityToken;
            if (jwtSecurityToken == null
                || !jwtSecurityToken.Header.Alg.Equals(SecurityAlgorithms.HmacSha256, StringComparison.InvariantCultureIgnoreCase))
            {
                throw new SecurityTokenException("Invalid token");
            }

            return principal;
        }
    }
}
