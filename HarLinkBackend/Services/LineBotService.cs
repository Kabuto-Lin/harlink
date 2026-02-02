using isRock.LineBot;
using HarLink.Models;
using System.Collections.Specialized;

namespace HarLink.Services
{
    public class LineBotService
    {
        private Bot _rockBot;
        private BotInfo _botInfo;
        private string _adminId = null;
        private string _channelAccessToken = null;
        protected readonly IConfiguration _configuration;

        /// <summary>
        /// LineBotService
        /// </summary>
        /// <param name="token">Line Bot 的 Channel Access Token</param>
        /// <param name="adminId">Line Bot 的 開發者 User Id</param>
        public LineBotService()
        {
            _configuration = new ConfigurationBuilder().SetBasePath(Directory.GetCurrentDirectory()).AddJsonFile("appsettings.json").Build();
        }

        /// <summary>
        /// LineBotService 建構子 (若 Line Bot 持有者非系統開發者)
        /// </summary>
        /// <param name="token">Line Bot 的 Channel Access Token</param>
        /// <param name="adminId">Line Bot 的 開發者 User Id</param>
        public LineBotService(string token, string adminId) : this()
        {
            _channelAccessToken = token;
            _rockBot = new Bot(_channelAccessToken);
            _botInfo = Utility.GetBotInfo(_channelAccessToken);
            _adminId = adminId;
        }

        /// <summary>
        /// LineBotService 建構子
        /// </summary>
        /// <param name="token">Line Bot 的 Channel Access Token</param>
        public LineBotService(string token) : this()
        {
            _channelAccessToken = token;
            _rockBot = new Bot(_channelAccessToken);
            _botInfo = Utility.GetBotInfo(_channelAccessToken);
            _adminId = _botInfo.userId; 
        }

        /// <summary>
        /// 執行 Line WebHook 事件
        /// </summary>
        /// <param name="eventItem">Line WebHook 事件</param>
        public async Task Event(Event eventItem)
        {
            switch (eventItem.type.ToLower())
            {
                // 被用戶加為好友
                case "follow":
                    FollowEvent(eventItem);
                    break;

                // 被用戶封鎖
                case "unfollow":
                    UnfollowEvent(eventItem);
                    break;

                // 收到Postback訊息
                case "postback":
                    PostbackEvent(eventItem);
                    break;

                // 收到信標消息
                case "beacon":
                    BeaconEvent(eventItem);
                    break;

                // 被加入群組聊天
                case "join":
                    JoinEvent(eventItem);
                    break;

                // 被踢除群組聊天
                case "leave":
                    LeaveEvent(eventItem);
                    break;

                // 已加入群組有人加入
                case "memberjoined":
                    MemberJoinEvent(eventItem);
                    break;

                // 已加入群組有人離開
                case "memberleft":
                    MemberLeaveEvent(eventItem);
                    break;

                // 收到留言消息
                case "message":
                    MessageEvent(eventItem);
                    break;

                default:
                    break;
            }
        }

        /// <summary>
        /// 執行關注事件
        /// </summary>
        /// <param name="eventItem">Line WebHook 事件</param>
        public async Task FollowEvent(Event eventItem)
        {
            if (eventItem.type.ToLower().Equals("follow"))
            {
                //string replyMessage = "歡迎追蹤【" + _botInfo.displayName + "】官方帳號！";
                //_rockBot.ReplyMessage(eventItem.replyToken, replyMessage);
            }
            else 
            {
                throw new Exception("該事件非關注事件，目前事件 type 為：" + eventItem.type.ToLower());
            }
        }

        /// <summary>
        /// 執行取消關注事件
        /// </summary>
        /// <param name="eventItem">Line WebHook 事件</param>
        public async Task UnfollowEvent(Event eventItem)
        {
            if (eventItem.type.ToLower().Equals("unfollow"))
            {

            }
            else
            {
                throw new Exception("該事件非取消關注事件，目前事件 type 為：" + eventItem.type.ToLower());
            }
        }

        /// <summary>
        /// 執行 Postback 事件
        /// </summary>
        /// <param name="eventItem">Line WebHook 事件</param>
        public async Task PostbackEvent(Event eventItem)
        {
            if (eventItem.type.ToLower().Equals("postback"))
            {
                NameValueCollection data = System.Web.HttpUtility.ParseQueryString(eventItem.postback.data);
                // 確認是否有action參數(自訂)
                if (!string.IsNullOrEmpty(data["action"]))
                {

                }
            }
            else
            {
                throw new Exception("該事件非 Postback 事件，目前事件 type 為：" + eventItem.type.ToLower());
            }
        }

        /// <summary>
        /// 執行信標事件
        /// </summary>
        /// <param name="eventItem">Line WebHook 事件</param>
        public async Task BeaconEvent(Event eventItem)
        {
            if (eventItem.type.ToLower().Equals("beacon"))
            {

            }
            else
            {
                throw new Exception("該事件非信標事件，目前事件 type 為：" + eventItem.type.ToLower());
            }
        }

        /// <summary>
        /// 執行加入群組事件
        /// </summary>
        /// <param name="eventItem">Line WebHook 事件</param>
        public async Task JoinEvent(Event eventItem)
        {
            if (eventItem.type.ToLower().Equals("join"))
            {
                if (!string.IsNullOrEmpty(eventItem.source.groupId))
                {
                    GroupSummary groupSummary = _rockBot.GetGroupSummary(eventItem.source.groupId);
                }
            }
            else
            {
                throw new Exception("該事件非加入群組事件，目前事件 type 為：" + eventItem.type.ToLower());
            }
        }

        /// <summary>
        /// 執行離開群組事件
        /// </summary>
        /// <param name="eventItem">Line WebHook 事件</param>
        public async Task LeaveEvent(Event eventItem)
        {
            if (eventItem.type.ToLower().Equals("leave"))
            {
                if (!string.IsNullOrEmpty(eventItem.source.groupId))
                {
                    GroupSummary groupSummary = _rockBot.GetGroupSummary(eventItem.source.groupId);
                }
            }
            else
            {
                throw new Exception("該事件非離開群組事件，目前事件 type 為：" + eventItem.type.ToLower());
            }
        }

        /// <summary>
        /// 執行群組有成員加入事件
        /// </summary>
        /// <param name="eventItem">Line WebHook 事件</param>
        public async Task MemberJoinEvent(Event eventItem)
        {
            if (eventItem.type.ToLower().Equals("memberjoined"))
            {
                if (!string.IsNullOrEmpty(eventItem.source.groupId))
                {
                    GroupSummary groupSummary = _rockBot.GetGroupSummary(eventItem.source.groupId);
                }
            }
            else
            {
                throw new Exception("該事件非群組有成員加入事件，目前事件 type 為：" + eventItem.type.ToLower());
            }
        }

        /// <summary>
        /// 執行群組有成員離開事件
        /// </summary>
        /// <param name="eventItem">Line WebHook 事件</param>
        public async Task MemberLeaveEvent(Event eventItem)
        {
            if (eventItem.type.ToLower().Equals("memberleft"))
            {
                if (!string.IsNullOrEmpty(eventItem.source.groupId))
                {
                    GroupSummary groupSummary = _rockBot.GetGroupSummary(eventItem.source.groupId);
                }
            }
            else
            {
                throw new Exception("該事件非群組有成員離開事件，目前事件 type 為：" + eventItem.type.ToLower());
            }
        }

        /// <summary>
        /// 執行留言事件
        /// </summary>
        /// <param name="eventItem">Line WebHook 事件</param>
        public async Task MessageEvent(Event eventItem)
        {
            if (eventItem.type.ToLower().Equals("message"))
            {
                switch (eventItem.message.type.ToLower())
                {
                    // 文字
                    case "text":
                        MessageTextEvent(eventItem);
                        break;
                    // 貼圖
                    case "sticker":
                        MessageStickerEvent(eventItem);
                        break;
                    // 圖片
                    case "image":
                        MessageImageEvent(eventItem);
                        break;
                    // 影片
                    case "video":
                        MessageVideoEvent(eventItem);
                        break;
                    // 聲音
                    case "audio":
                        MessageAudioEvent(eventItem);
                        break;
                    // 檔案
                    case "file":
                        MessageFileEvent(eventItem);
                        break;
                    // 位置
                    case "location":
                        MessageLocationEvent(eventItem);
                        break;
                    default:
                        break;
                }
            }
            else
            {
                throw new Exception("該事件非留言事件，目前事件 type 為：" + eventItem.type.ToLower());
            }
        }

        #region 留言事件

        /// <summary>
        /// 執行留言文字事件
        /// </summary>
        /// <param name="eventItem">Line WebHook 事件</param>
        public async Task MessageTextEvent(Event eventItem)
        {
            if (eventItem.message.type.ToLower().Equals("text"))
            {
                string message = eventItem.message.text.ToLower();
            }
            else
            {
                throw new Exception("該事件非留言文字事件，目前留言事件 type 為：" + eventItem.message.type.ToLower());
            }
        }

        /// <summary>
        /// 執行留言貼圖事件
        /// </summary>
        /// <param name="eventItem">Line WebHook 事件</param>
        public async Task MessageStickerEvent(Event eventItem)
        {

            if (eventItem.message.type.ToLower().Equals("sticker"))
            {
                string replyMessage = string.Empty;
            }
            else
            {
                throw new Exception("該事件非留言貼圖事件，目前留言事件 type 為：" + eventItem.message.type.ToLower());
            }
        }

        /// <summary>
        /// 執行留言圖片事件
        /// </summary>
        /// <param name="eventItem">Line WebHook 事件</param>
        public async Task MessageImageEvent(Event eventItem)
        {
            if (eventItem.message.type.ToLower().Equals("image"))
            {
                string replyMessage = string.Empty;
            }
            else
            {
                throw new Exception("該事件非留言圖片事件，目前留言事件 type 為：" + eventItem.message.type.ToLower());
            }
        }

        /// <summary>
        /// 執行留言影片事件
        /// </summary>
        /// <param name="eventItem">Line WebHook 事件</param>
        public async Task MessageVideoEvent(Event eventItem)
        {
            if (eventItem.message.type.ToLower().Equals("video"))
            {
                string replyMessage = string.Empty;
            }
            else
            {
                throw new Exception("該事件非留言影片事件，目前留言事件 type 為：" + eventItem.message.type.ToLower());
            }
        }

        /// <summary>
        /// 執行留言聲音事件
        /// </summary>
        /// <param name="eventItem">Line WebHook 事件</param>
        public async Task MessageAudioEvent(Event eventItem)
        {
            if (eventItem.message.type.ToLower().Equals("audio"))
            {
                string replyMessage = string.Empty;
            }
            else
            {
                throw new Exception("該事件非留言聲音事件，目前留言事件 type 為：" + eventItem.message.type.ToLower());
            }
        }

        /// <summary>
        /// 執行留言檔案事件
        /// </summary>
        /// <param name="eventItem">Line WebHook 事件</param>
        public async Task MessageFileEvent(Event eventItem)
        {
            if (eventItem.message.type.ToLower().Equals("file"))
            {
                string replyMessage = string.Empty;
            }
            else
            {
                throw new Exception("該事件非留言檔案事件，目前留言事件 type 為：" + eventItem.message.type.ToLower());
            }
        }

        /// <summary>
        /// 執行留言地點事件
        /// </summary>
        /// <param name="eventItem">Line WebHook 事件</param>
        public async Task MessageLocationEvent(Event eventItem)
        {
            if (eventItem.message.type.ToLower().Equals("location"))
            {
                string replyMessage = string.Empty;
            }
            else
            {
                throw new Exception("該事件非留言地點事件，目前留言事件 type 為：" + eventItem.message.type.ToLower());
            }
        }
        #endregion
        
        /// <summary>
        /// 通知開發者錯誤訊息
        /// </summary>
        /// <param name="ex">例外</param>
        /// <param name="userId">Line User ID</param>
        public async Task Notify(Exception ex, string userId = null)
        {
            if (!string.IsNullOrEmpty(userId))
                _rockBot.PushMessage(userId, "【" + _botInfo.displayName + "】，錯誤訊息：" + ex.Message);

            _rockBot.PushMessage(_adminId, "【" + _botInfo.displayName + "】，錯誤訊息：" + ex.Message);
        }
    }
}
