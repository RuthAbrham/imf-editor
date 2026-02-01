using System.Text.Json;
using System.Text.Json.Serialization;
using server.Models;

namespace server.DAL;



public class EdgeTypeConverter : JsonConverter<EdgeType>
{
  public override EdgeType Read(ref Utf8JsonReader reader, Type typeToConvert, JsonSerializerOptions options)
  {
    var value = reader.GetString() ?? throw new JsonException("Null, is not a valid EdgeType.");
    return value.ToLower() switch
    {
      "connected" => EdgeType.Connected,
      "fulfilled" => EdgeType.Fulfilled,
      "part" => EdgeType.Part,
      "transfer" => EdgeType.Transfer,
      "specialization" => EdgeType.Specialization,
      "proxy" => EdgeType.Proxy,
      "projection" => EdgeType.Projection,
      "equality" => EdgeType.Equality,
      _ => throw new JsonException($"Value '{value}' is not recognized as a valid EdgeType.")
    };
  }

  public override void Write(Utf8JsonWriter writer, EdgeType value, JsonSerializerOptions options)
  {
    var stringValue = value switch
    {
      EdgeType.Connected => "connected",
      EdgeType.Fulfilled => "fulfilled",
      EdgeType.Part => "part",
      EdgeType.Transfer => "transfer",
      EdgeType.Specialization => "specialization",
      EdgeType.Proxy => "proxy",
      EdgeType.Projection => "projection",
      EdgeType.Equality => "equality",
      _ => throw new JsonException($"'{value}' is not a valid EdgeType value.")
    };
    writer.WriteStringValue(stringValue);
  }
}

public class NodeTypeConverter : JsonConverter<NodeType>
{
  public override NodeType Read(ref Utf8JsonReader reader, Type typeToConvert, JsonSerializerOptions options)
  {
    var value = reader.GetString() ?? throw new JsonException("Null, is not a valid NodeType.");
    return value.ToLower() switch
    {
      "block" => NodeType.Block,
      "terminal" => NodeType.Terminal,
      "connector" => NodeType.Connector,
      _ => throw new JsonException($"Value '{value}' is not recognized as a valid NodeType.")
    };
  }

  public override void Write(Utf8JsonWriter writer, NodeType value, JsonSerializerOptions options)
  {
    var stringValue = value switch
    {
      NodeType.Block => "block",
      NodeType.Terminal => "terminal",
      NodeType.Connector => "connector",
      _ => throw new JsonException($"'{value}' is not a valid NodeType value.")
    };
    writer.WriteStringValue(stringValue);
  }
}

public class UserRoleConverter : JsonConverter<UserRole>
{
  public override UserRole Read(ref Utf8JsonReader reader, Type typeToConvert, JsonSerializerOptions options)
  {
    var value = reader.GetString() ?? throw new JsonException("Null, is not a valid UserRole.");
    return value.ToLower() switch
    {
      "user" => UserRole.User,
      "admin" => UserRole.Admin,
      _ => throw new JsonException($"Value '{value}' is not recognized as a valid UserRole.")
    };
  }

  public override void Write(Utf8JsonWriter writer, UserRole value, JsonSerializerOptions options)
  {
    var stringValue = value switch
    {
      UserRole.Admin => "admin",
      UserRole.User => "user",
      _ => throw new JsonException($"'{value}' is not a valid UserRole value.")
    };
    writer.WriteStringValue(stringValue);
  }
}