using isRock.LineLoginV21;
using HarLink.Models;
using System.Web;

namespace HarLink.Services
{
    public interface ILineLoginService
    {
        public string GetLoginUrl(string redirectUrl, string state);
        public Task<GetTokenFromCodeResult> GetTokensByAuthToken(string authToken, string callbackUri);
        public Task<Profile> GetUserProfileByAccessToken(string accessToken);
    }

    public class LineLoginService : ILineLoginService
    {
        private readonly string _loginUrl = "https://access.line.me/oauth2/v2.1/authorize?response_type={0}&client_id={1}&redirect_uri={2}&state={3}&scope={4}";
        private readonly string _clientId;
        private readonly string _clientSecret;

        public LineLoginService(IConfiguration configuration)
        {
            _clientId = configuration["LineLogin:ClientId"].ToString();
            _clientSecret = configuration["LineLogin:ClientSecret"].ToString();
        }

        /// <summary>
        /// 回傳 line authorization url
        /// </summary>
        public string GetLoginUrl(string redirectUrl, string state)
        {
            // 根據想要得到的資訊填寫 scope
            var scope = "profile&openId";
            var uri = string.Format(_loginUrl, "code", _clientId, HttpUtility.UrlEncode(redirectUrl), state, scope);
            return uri;
        }

        // 取得 access token 等資料
        public async Task<GetTokenFromCodeResult> GetTokensByAuthToken(string authToken, string callbackUri)
        {
            return Utility.GetTokenFromCode(authToken, _clientId, _clientSecret, callbackUri);
        }

        public async Task<Profile> GetUserProfileByAccessToken(string accessToken)
        {
            return Utility.GetUserProfile(accessToken);
        }
    }
}
