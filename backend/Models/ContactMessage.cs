namespace Portfolio.Api.Models;

// Nullable inputs allow one predictable set of validation messages for missing,
// null, and whitespace-only fields. The normalized record is only created after validation.
public sealed record ContactRequest(string? Name, string? Email, string? Message, string? Website);

public sealed record ContactMessage(string Name, string Email, string Message);
