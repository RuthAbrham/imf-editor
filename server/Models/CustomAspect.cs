using System.ComponentModel.DataAnnotations;

namespace server.Models;

/// <summary>
/// Represents a custom aspect type created by admins.
/// Custom aspects are globally available to all users.
/// </summary>
public class CustomAspect
{
    [Key]
    public string Id { get; set; } = Guid.NewGuid().ToString();
    
    [Required]
    [StringLength(30, MinimumLength = 2)]
    public string Name { get; set; } = string.Empty;
    
    [Required]
    [RegularExpression(@"^#[0-9A-Fa-f]{6}$", ErrorMessage = "Color must be a valid hex color")]
    public string ColorLight { get; set; } = "#ffffff";
    
    [Required]
    [RegularExpression(@"^#[0-9A-Fa-f]{6}$", ErrorMessage = "Color must be a valid hex color")]
    public string ColorDark { get; set; } = "#ffffff";
    
    [Required]
    [RegularExpression(@"^#[0-9A-Fa-f]{6}$", ErrorMessage = "Color must be a valid hex color")]
    public string ForegroundLight { get; set; } = "#000000";
    
    [Required]
    [RegularExpression(@"^#[0-9A-Fa-f]{6}$", ErrorMessage = "Color must be a valid hex color")]
    public string ForegroundDark { get; set; } = "#000000";
    
    public long CreatedAt { get; set; } = DateTimeOffset.UtcNow.ToUnixTimeMilliseconds();
    
    public string CreatedBy { get; set; } = string.Empty;
}

/// <summary>
/// DTO for returning custom aspect data to clients
/// </summary>
public class CustomAspectDto
{
    public required string Id { get; set; }
    public required string Name { get; set; }
    public required string ColorLight { get; set; }
    public required string ColorDark { get; set; }
    public required string ForegroundLight { get; set; }
    public required string ForegroundDark { get; set; }
}

/// <summary>
/// Request model for creating a new custom aspect
/// </summary>
public class CreateAspectRequest
{
    [Required]
    [StringLength(30, MinimumLength = 2)]
    public required string Name { get; set; }
    
    [Required]
    [RegularExpression(@"^#[0-9A-Fa-f]{6}$", ErrorMessage = "Color must be a valid hex color")]
    public required string ColorLight { get; set; }
    
    [Required]
    [RegularExpression(@"^#[0-9A-Fa-f]{6}$", ErrorMessage = "Color must be a valid hex color")]
    public required string ColorDark { get; set; }
    
    [RegularExpression(@"^#[0-9A-Fa-f]{6}$", ErrorMessage = "Color must be a valid hex color")]
    public string? ForegroundLight { get; set; }
    
    [RegularExpression(@"^#[0-9A-Fa-f]{6}$", ErrorMessage = "Color must be a valid hex color")]
    public string? ForegroundDark { get; set; }
}

/// <summary>
/// Request model for updating an existing custom aspect
/// </summary>
public class UpdateAspectRequest
{
    [StringLength(30, MinimumLength = 2)]
    public string? Name { get; set; }
    
    [RegularExpression(@"^#[0-9A-Fa-f]{6}$", ErrorMessage = "Color must be a valid hex color")]
    public string? ColorLight { get; set; }
    
    [RegularExpression(@"^#[0-9A-Fa-f]{6}$", ErrorMessage = "Color must be a valid hex color")]
    public string? ColorDark { get; set; }
    
    [RegularExpression(@"^#[0-9A-Fa-f]{6}$", ErrorMessage = "Color must be a valid hex color")]
    public string? ForegroundLight { get; set; }
    
    [RegularExpression(@"^#[0-9A-Fa-f]{6}$", ErrorMessage = "Color must be a valid hex color")]
    public string? ForegroundDark { get; set; }
}
