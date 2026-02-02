using Microsoft.AspNetCore.Mvc;
using HarLink.Services;
using isRock.LineBot;
using Microsoft.Extensions.Localization;
using System.Security.Cryptography;
using System.Text;

namespace HarLink.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public partial class LineBotController : ControllerBase
    {
        private readonly IConfiguration _configuration;
        private readonly LineBotService _botService;

        public LineBotController(IConfiguration configuration)
        {
            _configuration = configuration;
            _botService = new LineBotService(_configuration["LineBot:AccessToken"], _configuration["LineBot:AdminId"]);
        }

        [HttpPost("Run")]
        public async Task<IActionResult> Run()
        {
            try
            {
                string requestBody = "";
                using (StreamReader streamReader = new StreamReader(Request.Body))
                {
                    requestBody = await streamReader.ReadToEndAsync();
                }

                //先驗證身分是否真實 (使用channel secret來做驗證)
                if (await SignatureValidation(requestBody, _configuration["LineBot:ChannelSecret"]) == false) { return Unauthorized(); }

                ReceivedMessage ReceivedMessage = Utility.Parsing(requestBody);

                // 分批處理事件
                foreach (Event eventItem in ReceivedMessage.events)
                {
                    _botService.Event(eventItem);
                }
                // 回覆訊息
                return Ok();
            }
            catch (Exception ex)
            {
                // 向開發者發送錯誤訊息
                await _botService.Notify(ex);
                // 回覆訊息
                return Ok();
            }
        }

        private async Task<bool> SignatureValidation(string RequestBody, string LineChannelSecret)
        {
            if (Request.Headers.TryGetValue("X-Line-Signature", out var value))
            {
                string text = value.ToArray()[0];

                byte[] bytes = Encoding.UTF8.GetBytes(LineChannelSecret);
                byte[] bytes2 = Encoding.UTF8.GetBytes(RequestBody);
                if (Convert.ToBase64String(new HMACSHA256(bytes).ComputeHash(bytes2)) == text)
                {
                    return true;
                }
            }

            return false;
        }
    }
}
