using System.Net.Mail;
using Portfolio.Api.Data;
using Portfolio.Api.Models;

namespace Portfolio.Api.Endpoints;

public static class ContactEndpoints
{
    public static IEndpointRouteBuilder MapContactEndpoints(this IEndpointRouteBuilder endpoints)
    {
        endpoints.MapPost("/api/contact", (ContactRequest request, PortfolioDatabase database) =>
        {
            var name = request.Name?.Trim() ?? "";
            var email = request.Email?.Trim() ?? "";
            var message = request.Message?.Trim() ?? "";
            var errors = new Dictionary<string, string[]>();

            if (name.Length is < 2 or > 100)
            {
                errors["name"] = ["Use between 2 and 100 characters for your name."];
            }

            if (email.Length is < 3 or > 254
                || !MailAddress.TryCreate(email, out var parsedEmail)
                || !string.Equals(parsedEmail.Address, email, StringComparison.Ordinal)
                || email.Any(char.IsWhiteSpace))
            {
                errors["email"] = ["Enter a valid email address, up to 254 characters."];
            }

            if (message.Length is < 10 or > 5000)
            {
                errors["message"] = ["Write a message between 10 and 5,000 characters."];
            }

            // A hidden, empty field catches basic automated submissions.
            if (!string.IsNullOrWhiteSpace(request.Website))
            {
                errors["website"] = ["This field must be left empty."];
            }

            if (errors.Count > 0)
            {
                return Results.ValidationProblem(errors, title: "Please check your message.");
            }

            database.SaveContact(new ContactMessage(name, email, message));
            return Results.Json(
                new { message = "Thanks — your message has been saved." },
                statusCode: StatusCodes.Status201Created);
        })
        .RequireRateLimiting("contact");

        return endpoints;
    }
}
