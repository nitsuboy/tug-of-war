using System.Text.Json;

namespace TugOfWar.Server.Actions;

/// <summary>Wire codec for Tug of War actions. The framework only sees JSON.</summary>
public static class TugOfWarActions
{
    public const string HandIndexProperty = "handIndex";

    public static JsonElement Pick(int handIndex)
    {
        using var document = JsonDocument.Parse(JsonSerializer.Serialize(new { handIndex }));
        return document.RootElement.Clone();
    }

    public static bool TryReadPick(JsonElement action, out int handIndex)
    {
        if (action.ValueKind == JsonValueKind.Object
            && action.TryGetProperty(HandIndexProperty, out var value)
            && value.TryGetInt32(out handIndex))
        {
            return true;
        }

        handIndex = 0;
        return false;
    }
}
