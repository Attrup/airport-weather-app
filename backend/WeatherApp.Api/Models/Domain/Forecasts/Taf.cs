using WeatherApp.Api.Models.Domain.Conditions;

namespace WeatherApp.Api.Models.Domain.Forecasts;

/// <summary>
/// A terminal aerodrome forecast. The groups are split in two lists, both ordered by start time:
/// the periods form the timeline of prevailing conditions, and the variations are temporary or
/// probable deviations from them.
/// </summary>
public sealed record Taf(
    string? Station,
    DateTimeOffset? IssuedAt,
    DateTimeOffset? ValidFrom,
    DateTimeOffset? ValidTo,
    string? RawText,
    IReadOnlyList<TafGroup> Periods,
    IReadOnlyList<TafGroup> Variations)
{
    /// <summary>
    /// The flight category of a group of the forecast. A group states only what changes, so a visibility or
    /// cloud layers that it does not state are those of the nearest earlier period that does. A variation
    /// deviates from the prevailing conditions, so it counts from the period that it starts in.
    /// </summary>
    public FlightCategory? FlightCategoryOf(TafGroup group)
    {
        var groups = GroupAndEarlierPeriods(group).ToList();

        return FlightCategoryRules.Categorise(
            groups.Select(candidate => candidate.VisibilityMeters).FirstOrDefault(meters => meters is not null),
            groups.Select(candidate => candidate.CloudLayers).FirstOrDefault(layers => layers is not null));
    }

    // The group itself, then the periods before it, nearest first.
    private IEnumerable<TafGroup> GroupAndEarlierPeriods(TafGroup group)
    {
        yield return group;

        var own = IndexOfPeriod(group);
        for (var i = own >= 0 ? own - 1 : IndexOfPeriodStartedBy(group); i >= 0; i--)
        {
            yield return Periods[i];
        }
    }

    private int IndexOfPeriod(TafGroup group)
    {
        for (var i = 0; i < Periods.Count; i++)
        {
            if (ReferenceEquals(Periods[i], group))
            {
                return i;
            }
        }

        return -1;
    }

    // The latest period that starts at or before the group, or the first one when there is none.
    // -1 when the forecast has no periods.
    private int IndexOfPeriodStartedBy(TafGroup group)
    {
        var found = Periods.Count == 0 ? -1 : 0;
        for (var i = 0; i < Periods.Count; i++)
        {
            if (Periods[i].ValidFrom <= group.ValidFrom)
            {
                found = i;
            }
        }

        return found;
    }
}
