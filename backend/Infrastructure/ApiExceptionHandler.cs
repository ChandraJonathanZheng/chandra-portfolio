using Microsoft.AspNetCore.Diagnostics;
using Microsoft.Data.Sqlite;

namespace Portfolio.Api.Infrastructure;

public sealed class ApiExceptionHandler(ILogger<ApiExceptionHandler> logger) : IExceptionHandler
{
    public async ValueTask<bool> TryHandleAsync(
        HttpContext context,
        Exception exception,
        CancellationToken cancellationToken)
    {
        var status = exception is BadHttpRequestException badRequest
            ? badRequest.StatusCode
            : StatusCodes.Status500InternalServerError;

        if (exception is SqliteException sqlite)
        {
            // Log the code, not SQL parameters or submitted contact information.
            logger.LogError("SQLite operation failed. Error code: {ErrorCode}", sqlite.SqliteErrorCode);
        }
        else if (status >= 500)
        {
            logger.LogError("Request failed with {ExceptionType}", exception.GetType().Name);
        }

        await Results.Problem(
            title: status >= 500 ? "Something went wrong." : "Invalid request.",
            detail: status >= 500
                ? "Please try again shortly. Your message may not have been saved."
                : "Check the request format and try again.",
            statusCode: status)
            .ExecuteAsync(context);
        return true;
    }
}
