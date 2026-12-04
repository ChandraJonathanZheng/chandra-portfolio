using System.Text;
using Portfolio.Api.Data;

namespace Portfolio.Api.Endpoints;

public static class PortfolioEndpoints
{
    public static IEndpointRouteBuilder MapPortfolioEndpoints(this IEndpointRouteBuilder endpoints)
    {
        endpoints.MapGet("/api/portfolio", (PortfolioDatabase database, HttpResponse response) =>
        {
            response.Headers.CacheControl = "no-cache";
            return Results.Content(database.GetPortfolio(), "application/json", Encoding.UTF8);
        });

        return endpoints;
    }
}
