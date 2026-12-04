using System.Globalization;
using System.Threading.RateLimiting;
using Microsoft.AspNetCore.RateLimiting;
using Portfolio.Api.Data;
using Portfolio.Api.Endpoints;
using Portfolio.Api.Infrastructure;

var builder = WebApplication.CreateBuilder(args);

builder.WebHost.ConfigureKestrel(options =>
{
    options.AddServerHeader = false;
    options.Limits.MaxRequestBodySize = 64 * 1024;
});

builder.Services.AddProblemDetails();
builder.Services.AddExceptionHandler<ApiExceptionHandler>();
builder.Services.AddSingleton<PortfolioDatabase>();
builder.Services.AddRateLimiter(options =>
{
    // This small site has one process. A single shared bucket also works safely
    // behind a proxy without trusting caller-supplied X-Forwarded-For headers.
    options.AddFixedWindowLimiter("contact", policy =>
    {
        policy.PermitLimit = 10;
        policy.Window = TimeSpan.FromMinutes(1);
        policy.QueueLimit = 0;
        policy.AutoReplenishment = true;
    });
    options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
    options.OnRejected = async (context, cancellationToken) =>
    {
        var seconds = context.Lease.TryGetMetadata(MetadataName.RetryAfter, out var retryAfter)
            ? (int)Math.Ceiling(retryAfter.TotalSeconds)
            : 60;
        context.HttpContext.Response.Headers.RetryAfter = seconds.ToString(CultureInfo.InvariantCulture);
        await Results.Problem(
            title: "Please try again shortly.",
            detail: "Too many messages were submitted. Wait a minute before trying again.",
            statusCode: StatusCodes.Status429TooManyRequests)
            .ExecuteAsync(context.HttpContext);
    };
});

var app = builder.Build();

// Import editable content on startup. Database contacts survive deployments;
// portfolio copy is deliberately refreshed from content/portfolio.json.
app.Services.GetRequiredService<PortfolioDatabase>().Initialize();

app.UseExceptionHandler();
app.Use(async (context, next) =>
{
    context.Response.Headers.XContentTypeOptions = "nosniff";
    context.Response.Headers.XFrameOptions = "DENY";
    context.Response.Headers["Referrer-Policy"] = "strict-origin-when-cross-origin";
    context.Response.Headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=()";
    await next(context);
});

app.UseStatusCodePages(async context =>
{
    await Results.Problem(statusCode: context.HttpContext.Response.StatusCode)
        .ExecuteAsync(context.HttpContext);
});

app.UseDefaultFiles();
app.UseStaticFiles(new StaticFileOptions
{
    OnPrepareResponse = context =>
    {
        // Vite assets are content-hashed; HTML must pick up each new build.
        context.Context.Response.Headers.CacheControl =
            context.Context.Request.Path.StartsWithSegments("/assets")
                ? "public, max-age=31536000, immutable"
                : "no-cache";
    }
});

app.UseRouting();
app.UseRateLimiter();
app.MapPortfolioEndpoints();
app.MapContactEndpoints();
app.MapHealthEndpoint();

// Keep missing APIs out of the SPA fallback (a JSON 404, never index.html).
app.Map("/api/{**path}", () => Results.Problem(
    title: "API endpoint not found.", statusCode: StatusCodes.Status404NotFound));
app.Map("/health/{**path}", () => Results.Problem(
    title: "Endpoint not found.", statusCode: StatusCodes.Status404NotFound));
app.MapFallbackToFile("index.html");

app.Run();
