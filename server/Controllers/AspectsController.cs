using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using server.DAL;
using server.Models;
using System.Security.Claims;

namespace server.Controllers;

/// <summary>
/// Controller for managing custom aspect types.
/// All operations are available to authenticated users.
/// Each user can only see and manage their own custom aspects.
/// </summary>
[ApiController]
[Route("api/[controller]")]
[Authorize]
public class AspectsController(DB db, ILogger<AspectsController> logger) : Controller
{
    private readonly DB _db = db;
    private readonly ILogger<AspectsController> _logger = logger;

    /// <summary>
    /// Get all custom aspects for the current user.
    /// </summary>
    [HttpGet]
    public async Task<ActionResult<IEnumerable<CustomAspectDto>>> GetAspects()
    {
        try
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "";
            
            var aspects = await _db.CustomAspects
                .AsNoTracking()
                .Where(a => a.CreatedBy == userId)
                .Select(a => new CustomAspectDto
                {
                    Id = a.Id,
                    Name = a.Name,
                    ColorLight = a.ColorLight,
                    ColorDark = a.ColorDark,
                    ForegroundLight = a.ForegroundLight,
                    ForegroundDark = a.ForegroundDark
                })
                .ToListAsync();

            return Ok(aspects);
        }
        catch (Exception e)
        {
            _logger.LogError("[AspectsController]: Failed to fetch aspects: {Error}", e.Message);
            return StatusCode(500, "An unexpected error occurred.");
        }
    }

    /// <summary>
    /// Get a single custom aspect by ID. Available to all authenticated users.
    /// </summary>
    [HttpGet("{id}")]
    public async Task<ActionResult<CustomAspectDto>> GetAspect(string id)
    {
        try
        {
            var aspect = await _db.CustomAspects.FindAsync(id);

            if (aspect == null)
            {
                return NotFound($"Aspect with id {id} does not exist.");
            }

            return Ok(new CustomAspectDto
            {
                Id = aspect.Id,
                Name = aspect.Name,
                ColorLight = aspect.ColorLight,
                ColorDark = aspect.ColorDark,
                ForegroundLight = aspect.ForegroundLight,
                ForegroundDark = aspect.ForegroundDark
            });
        }
        catch (Exception e)
        {
            _logger.LogError("[AspectsController]: Failed to fetch aspect {Id}: {Error}", id, e.Message);
            return StatusCode(500, "An unexpected error occurred.");
        }
    }

    /// <summary>
    /// Create a new custom aspect for the current user.
    /// </summary>
    [HttpPost]
    public async Task<IActionResult> CreateAspect([FromBody] CreateAspectRequest request)
    {

        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        try
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "";
            
            // Check for duplicate name within user's own aspects
            var existingAspect = await _db.CustomAspects
                .FirstOrDefaultAsync(a => a.Name.ToLower() == request.Name.ToLower() && a.CreatedBy == userId);
            
            if (existingAspect != null)
            {
                return BadRequest($"An aspect with the name '{request.Name}' already exists.");
            }

            var aspect = new CustomAspect
            {
                Name = request.Name,
                ColorLight = request.ColorLight,
                ColorDark = request.ColorDark,
                ForegroundLight = request.ForegroundLight ?? CalculateForegroundColor(request.ColorLight),
                ForegroundDark = request.ForegroundDark ?? CalculateForegroundColor(request.ColorDark),
                CreatedBy = userId
            };

            await _db.CustomAspects.AddAsync(aspect);
            await _db.SaveChangesAsync();

            _logger.LogInformation("[AspectsController]: Created custom aspect '{Name}' by user {UserId}", 
                aspect.Name, userId);

            return CreatedAtAction(nameof(GetAspect), new { id = aspect.Id }, new CustomAspectDto
            {
                Id = aspect.Id,
                Name = aspect.Name,
                ColorLight = aspect.ColorLight,
                ColorDark = aspect.ColorDark,
                ForegroundLight = aspect.ForegroundLight,
                ForegroundDark = aspect.ForegroundDark
            });
        }
        catch (DbUpdateException dbEx)
        {
            _logger.LogError("[AspectsController]: Database error creating aspect: {Error}", dbEx.Message);
            return StatusCode(500, "Failed to create aspect due to database error.");
        }
        catch (Exception e)
        {
            _logger.LogError("[AspectsController]: Failed to create aspect: {Error}", e.Message);
            return StatusCode(500, "An unexpected error occurred.");
        }
    }

    /// <summary>
    /// Update an existing custom aspect. User can only update their own aspects.
    /// </summary>
    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateAspect(string id, [FromBody] UpdateAspectRequest request)
    {

        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        try
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "";
            var aspect = await _db.CustomAspects.FindAsync(id);

            if (aspect == null)
            {
                return NotFound($"Aspect with id {id} does not exist.");
            }
            
            // Ensure user can only update their own aspects
            if (aspect.CreatedBy != userId)
            {
                return StatusCode(403, "You can only update your own aspects.");
            }

            // Check for duplicate name within user's own aspects if name is being changed
            if (!string.IsNullOrEmpty(request.Name) && request.Name != aspect.Name)
            {
                var existingAspect = await _db.CustomAspects
                    .FirstOrDefaultAsync(a => a.Name.ToLower() == request.Name.ToLower() && a.Id != id && a.CreatedBy == userId);
                
                if (existingAspect != null)
                {
                    return BadRequest($"An aspect with the name '{request.Name}' already exists.");
                }
                aspect.Name = request.Name;
            }

            if (!string.IsNullOrEmpty(request.ColorLight))
                aspect.ColorLight = request.ColorLight;
            
            if (!string.IsNullOrEmpty(request.ColorDark))
                aspect.ColorDark = request.ColorDark;
            
            if (!string.IsNullOrEmpty(request.ForegroundLight))
                aspect.ForegroundLight = request.ForegroundLight;
            
            if (!string.IsNullOrEmpty(request.ForegroundDark))
                aspect.ForegroundDark = request.ForegroundDark;

            _db.CustomAspects.Update(aspect);
            await _db.SaveChangesAsync();

            _logger.LogInformation("[AspectsController]: Updated custom aspect '{Name}'", aspect.Name);

            return Ok(new CustomAspectDto
            {
                Id = aspect.Id,
                Name = aspect.Name,
                ColorLight = aspect.ColorLight,
                ColorDark = aspect.ColorDark,
                ForegroundLight = aspect.ForegroundLight,
                ForegroundDark = aspect.ForegroundDark
            });
        }
        catch (DbUpdateException dbEx)
        {
            _logger.LogError("[AspectsController]: Database error updating aspect: {Error}", dbEx.Message);
            return StatusCode(500, "Failed to update aspect due to database error.");
        }
        catch (Exception e)
        {
            _logger.LogError("[AspectsController]: Failed to update aspect {Id}: {Error}", id, e.Message);
            return StatusCode(500, "An unexpected error occurred.");
        }
    }

    /// <summary>
    /// Delete a custom aspect. User can only delete their own aspects.
    /// Will fail if any nodes are using this aspect.
    /// </summary>
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteAspect(string id)
    {

        try
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "";
            var aspect = await _db.CustomAspects.FindAsync(id);

            if (aspect == null)
            {
                return NotFound($"Aspect with id {id} does not exist.");
            }
            
            // Ensure user can only delete their own aspects
            if (aspect.CreatedBy != userId)
            {
                return StatusCode(403, "You can only delete your own aspects.");
            }

            // Check if any nodes are using this aspect
            // Note: This checks the Aspect field which stores aspect ID as string
            var nodesUsingAspect = await _db.Nodes
                .OfType<Block>()
                .Where(b => b.Data.Aspect.ToLower() == id.ToLower())
                .CountAsync();

            if (nodesUsingAspect > 0)
            {
                return BadRequest($"Cannot delete aspect '{aspect.Name}' because {nodesUsingAspect} node(s) are using it. Please reassign those nodes first.");
            }

            _db.CustomAspects.Remove(aspect);
            await _db.SaveChangesAsync();

            _logger.LogInformation("[AspectsController]: Deleted custom aspect '{Name}'", aspect.Name);

            return Ok($"Aspect '{aspect.Name}' has been deleted.");
        }
        catch (DbUpdateException dbEx)
        {
            _logger.LogError("[AspectsController]: Database error deleting aspect: {Error}", dbEx.Message);
            return StatusCode(500, "Failed to delete aspect due to database error.");
        }
        catch (Exception e)
        {
            _logger.LogError("[AspectsController]: Failed to delete aspect {Id}: {Error}", id, e.Message);
            return StatusCode(500, "An unexpected error occurred.");
        }
    }

    /// <summary>
    /// Calculate appropriate foreground (text) color based on background luminance.
    /// Returns black for light backgrounds, white for dark backgrounds.
    /// </summary>
    private static string CalculateForegroundColor(string hexColor)
    {
        // Remove # prefix
        var hex = hexColor.TrimStart('#');
        
        // Parse RGB values
        var r = Convert.ToInt32(hex.Substring(0, 2), 16);
        var g = Convert.ToInt32(hex.Substring(2, 2), 16);
        var b = Convert.ToInt32(hex.Substring(4, 2), 16);
        
        // Calculate relative luminance (per WCAG guidelines)
        var luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
        
        // Return black for light colors, white for dark colors
        return luminance > 0.5 ? "#000000" : "#ffffff";
    }
}
