using HarLink.App_Libs;
using Hangfire.Dashboard;
using Microsoft.AspNetCore.Authorization;
using System.Diagnostics.CodeAnalysis;

namespace HarLink.Filters
{
    public sealed class HangFireAuthorizationFilter : IDashboardAuthorizationFilter
    {
        public bool Authorize([NotNull] DashboardContext context)
        {
            var httpContext = context.GetHttpContext();
            bool isAuthorized = httpContext.Session.GetObject<UserInfoData>("_USERINFO") != null;
            if (!isAuthorized)
            {
                httpContext.Response.Redirect("/Home/Login");
            }
            return isAuthorized;
        }
    }
}
