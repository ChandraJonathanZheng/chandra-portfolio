using Microsoft.Data.Sqlite;
using Portfolio.Api.Data;

namespace Portfolio.Api.Endpoints;

public static class HealthEndpoint
{
    public static IEndpointRouteBuilder MapHealthEndpoint(this IEndpointRouteBuilder endpoints)
    {
        endpoints.MapGet("/health", (PortfolioDatabase database, HttpResponse response) =>
        {
            response.Headers.CacheControl = "no-store";
            try
            {
                return database.IsReady()
                    ? Results.Ok(new { status = "healthy" })
                    : Results.Problem(title: "Service unavailable.", statusCode: 503);
            }
            catch (SqliteException)
            {
                return Results.Problem(title: "Service unavailable.", statusCode: 503);
            }
        });

        return endpoints;
    }
}
